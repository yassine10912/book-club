import { useEffect, useState } from "react";
import "./MyReviews.css";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

function StarPicker({ value, onChange }) {
  return (
    <div className="stars" role="radiogroup" aria-label="Note sur 5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n}
          aria-label={`${n} sur 5`} className={n <= value ? "star star--on" : "star"}
          onClick={() => onChange(n)}>
          ★
        </button>
      ))}
    </div>
  );
}

function StarDisplay({ value }) {
  return <span className="stars-display" role="img" aria-label={`${value} sur 5`}>
    {"★".repeat(value)}<span className="stars-display__off">{"★".repeat(5 - value)}</span>
  </span>;
}

function mapReview(avis) {
  return {
    id: avis.avisId,
    bookId: avis.livreId,
    bookTitle: avis.livreTitre,
    author: avis.livreAuteur,
    readerName: `${avis.lecteurPrenom} ${avis.lecteurNom}`.trim(),
    rating: avis.note,
    text: avis.commentaire,
    date: avis.dateModification ?? avis.datePublication,
  };
}

async function api(path, options = {}) {
  const token = sessionStorage.getItem("bookclub.accessToken");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  if (!response.ok) {
    let message = "La requête a échoué.";
    try { message = (await response.json()).message || message; } catch { /* réponse sans JSON */ }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ rating: 0, text: "" });
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function chargerAvis() {
    setLoading(true);
    setError("");
    try {
      const result = await api("/api/lecteurs/me/avis");
      setReviews(result.map(mapReview));
    } catch (cause) {
      setError(cause.message || "Impossible de charger vos avis.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { chargerAvis(); }, []);

  const startEdit = (review) => {
    setDeletingId(null);
    setError("");
    setEditingId(review.id);
    setDraft({ rating: review.rating, text: review.text });
  };

  async function saveEdit(id) {
    if (draft.rating < 1 || draft.rating > 5) {
      setError("Choisissez une note entre 1 et 5.");
      return;
    }
    if (draft.text.trim().length < 10 || draft.text.trim().length > 1000) {
      setError("Votre avis doit contenir entre 10 et 1000 caractères.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const saved = await api(`/api/lecteurs/me/avis/${id}`, {
        method: "PUT",
        body: JSON.stringify({ note: draft.rating, commentaire: draft.text.trim() }),
      });
      setReviews((previous) => previous.map((review) => review.id === id ? mapReview(saved) : review));
      setEditingId(null);
    } catch (cause) {
      setError(cause.message || "Impossible d'enregistrer l'avis.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteReview(id) {
    setSaving(true);
    setError("");
    try {
      await api(`/api/lecteurs/me/avis/${id}`, { method: "DELETE" });
      setReviews((previous) => previous.filter((review) => review.id !== id));
      setDeletingId(null);
    } catch (cause) {
      setError(cause.message || "Impossible de supprimer l'avis.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <section className="banner">
        <div className="banner__inner">
          <h1>Mes avis</h1>
          <p>Retrouvez, modifiez ou supprimez les avis que vous avez publiés.</p>
        </div>
      </section>
      <main className="content">
        {error && <p className="error" role="alert">{error}</p>}
        {loading ? <p className="empty" role="status">Chargement de vos avis…</p> : reviews.length === 0 ? (
          <p className="empty">Vous n'avez publié aucun avis. Ouvrez la fiche d'un livre pour donner le vôtre.</p>
        ) : (
          <ul className="list">
            {reviews.map((review) => {
              const isEditing = editingId === review.id;
              const isDeleting = deletingId === review.id;
              return (
                <li key={review.id} className="card">
                  <div className="card__cover" aria-hidden="true"><span>{review.bookTitle}</span></div>
                  <div className="card__main">
                    <div className="card__head"><h2>{review.bookTitle}</h2><p>{review.author}</p></div>
                    {isEditing ? (
                      <div className="form">
                        <StarPicker value={draft.rating} onChange={(rating) => setDraft((current) => ({ ...current, rating }))} />
                        <label htmlFor={`text-${review.id}`}>Votre avis</label>
                        <textarea id={`text-${review.id}`} rows={4} maxLength={1000} value={draft.text}
                          onChange={(event) => setDraft((current) => ({ ...current, text: event.target.value }))} />
                        <p className="counter">{draft.text.length} / 1000</p>
                        <div className="actions">
                          <button type="button" className="btn btn--primary" disabled={saving} onClick={() => saveEdit(review.id)}>
                            {saving ? "Enregistrement…" : "Enregistrer"}
                          </button>
                          <button type="button" className="btn" disabled={saving} onClick={() => { setEditingId(null); setError(""); }}>Annuler</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="review__byline"><StarDisplay value={review.rating} /><span>Par {review.readerName}</span></div>
                        <p className="card__text">{review.text}</p>
                        <p className="card__date">Modifié le {new Date(review.date).toLocaleDateString("fr-FR")}</p>
                        {isDeleting ? (
                          <div className="confirm" role="alertdialog" aria-label="Confirmer la suppression">
                            <p>Supprimer cet avis ? Cette action est définitive.</p>
                            <div className="actions">
                              <button type="button" className="btn btn--danger" disabled={saving} onClick={() => deleteReview(review.id)}>
                                {saving ? "Suppression…" : "Oui, supprimer"}
                              </button>
                              <button type="button" className="btn" disabled={saving} onClick={() => setDeletingId(null)}>Annuler</button>
                            </div>
                          </div>
                        ) : (
                          <div className="actions">
                            <button type="button" className="btn btn--primary" onClick={() => startEdit(review)}>Modifier</button>
                            <button type="button" className="btn btn--outline-danger" onClick={() => { setEditingId(null); setDeletingId(review.id); }}>Supprimer</button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
