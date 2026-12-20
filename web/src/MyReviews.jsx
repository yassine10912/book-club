import { useState } from "react";
import "./MyReviews.css";

// Données fictives en attendant l'API Spring Boot.
const INITIAL_REVIEWS = [
  {
    id: 1,
    bookTitle: "Le Petit Prince",
    author: "Antoine de Saint-Exupéry",
    cover: "#2f6f8f",
    rating: 5,
    text: "Un livre court mais profond, que je relis à chaque période de ma vie.",
    date: "2026-11-02",
  },
  {
    id: 2,
    bookTitle: "L'Étranger",
    author: "Albert Camus",
    cover: "#b5792f",
    rating: 3,
    text: "Le style est efficace, mais je suis resté à distance du personnage.",
    date: "2026-11-18",
  },
  {
    id: 3,
    bookTitle: "Les Misérables",
    author: "Victor Hugo",
    cover: "#2f7a5b",
    rating: 4,
    text: "Long, mais la construction des personnages vaut chaque page.",
    date: "2026-12-01",
  },
];

const SHELF_COLORS = ["#1b4f9c", "#b5792f", "#2f7a5b", "#8c3b3b", "#4a3f8f", "#c9a227", "#2f6f8f"];

function Shelf() {
  return (
    <div className="shelf" aria-hidden="true">
      {Array.from({ length: 46 }).map((_, i) => (
        <span
          key={i}
          style={{
            height: 34 + ((i * 7) % 5) * 5,
            background: SHELF_COLORS[(i * 3) % SHELF_COLORS.length],
          }}
        />
      ))}
    </div>
  );
}

function StarPicker({ value, onChange }) {
  return (
    <div className="stars" role="radiogroup" aria-label="Note sur 5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} sur 5`}
          className={n <= value ? "star star--on" : "star"}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function StarDisplay({ value }) {
  return (
    <span className="stars-display" role="img" aria-label={`${value} sur 5`}>
      {"★".repeat(value)}
      <span className="stars-display__off">{"★".repeat(5 - value)}</span>
    </span>
  );
}

export default function MyReviews() {
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ rating: 0, text: "" });
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const startEdit = (review) => {
    setDeletingId(null);
    setError("");
    setEditingId(review.id);
    setDraft({ rating: review.rating, text: review.text });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setError("");
  };

  const saveEdit = (id) => {
    if (draft.rating < 1) {
      setError("Choisissez une note entre 1 et 5.");
      return;
    }
    if (draft.text.trim().length < 10) {
      setError("Votre avis doit contenir au moins 10 caractères.");
      return;
    }

    // Plus tard : appel à l'API Spring Boot
    // await fetch(`/api/reviews/${id}`, {
    //   method: "PUT",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ rating: draft.rating, text: draft.text.trim() }),
    // });

    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, rating: draft.rating, text: draft.text.trim() } : r
      )
    );
    setEditingId(null);
    setError("");
  };

  const deleteReview = (id) => {
    // Plus tard : await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    setReviews((prev) => prev.filter((r) => r.id !== id));
    setDeletingId(null);
  };

  return (
    <div className="page">
      {/* La barre de navigation Book Club est le composant commun de l'équipe : ne pas la recopier ici. */}
      <section className="banner">
        <div className="banner__inner">
          <h1>Mes avis</h1>
          <p>Retrouvez, modifiez ou supprimez les avis que vous avez publiés.</p>
        </div>
      </section>

      <main className="content">
        {reviews.length === 0 && (
          <p className="empty">
            Vous n'avez publié aucun avis. Ouvrez la fiche d'un livre pour
            donner le vôtre.
          </p>
        )}

        <ul className="list">
          {reviews.map((review) => {
            const isEditing = editingId === review.id;
            const isDeleting = deletingId === review.id;

            return (
              <li key={review.id} className="card">
                <div
                  className="card__cover"
                  style={{ background: review.cover }}
                  aria-hidden="true"
                >
                  <span>{review.bookTitle}</span>
                </div>

                <div className="card__main">
                  <div className="card__head">
                    <h2>{review.bookTitle}</h2>
                    <p>{review.author}</p>
                  </div>

                  {isEditing ? (
                    <div className="form">
                      <StarPicker
                        value={draft.rating}
                        onChange={(rating) => setDraft({ ...draft, rating })}
                      />
                      <label htmlFor={`text-${review.id}`}>Votre avis</label>
                      <textarea
                        id={`text-${review.id}`}
                        rows={4}
                        value={draft.text}
                        onChange={(e) =>
                          setDraft({ ...draft, text: e.target.value })
                        }
                      />
                      {error && (
                        <p className="error" role="alert">
                          {error}
                        </p>
                      )}
                      <div className="actions">
                        <button
                          type="button"
                          className="btn btn--primary"
                          onClick={() => saveEdit(review.id)}
                        >
                          Enregistrer
                        </button>
                        <button type="button" className="btn" onClick={cancelEdit}>
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <StarDisplay value={review.rating} />
                      <p className="card__text">{review.text}</p>
                      <p className="card__date">
                        Publié le{" "}
                        {new Date(review.date).toLocaleDateString("fr-FR")}
                      </p>

                      {isDeleting ? (
                        <div className="confirm" role="alertdialog">
                          <p>Supprimer cet avis ? Cette action est définitive.</p>
                          <div className="actions">
                            <button
                              type="button"
                              className="btn btn--danger"
                              onClick={() => deleteReview(review.id)}
                            >
                              Oui, supprimer
                            </button>
                            <button
                              type="button"
                              className="btn"
                              onClick={() => setDeletingId(null)}
                            >
                              Annuler
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="actions">
                          <button
                            type="button"
                            className="btn btn--primary"
                            onClick={() => startEdit(review)}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className="btn btn--outline-danger"
                            onClick={() => {
                              setEditingId(null);
                              setDeletingId(review.id);
                            }}
                          >
                            Supprimer
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </main>

      <Shelf />
    </div>
  );
}