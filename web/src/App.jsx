import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header.jsx";
import BookCard from "./components/BookCard.jsx";
import BookCover from "./components/BookCover.jsx";
import EventsPages from "./pages/EventsPages.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AccountsPage from "./pages/AccountsPage.jsx";
import BookManagementPage from "./pages/BookManagementPage.jsx";
import BookValidationPage from "./pages/BookValidationPage.jsx";
import AuthPage from "./auth/AuthPage.jsx";
import GuestGate from "./auth/GuestGate.jsx";
import MyReviews from "./MyReviews.jsx";
import styles from "./App.module.css";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

const pageCopy = {
  books: {
    title: "Tous les livres",
    subtitle:
      "Découvrez les livres partagés par la communauté et ajoutez vos favoris.",
  },
  favorites: {
    title: "Mes favoris",
    subtitle: "Retrouvez tous les livres que vous avez mis de côté.",
  },
};

function App() {
  const [books, setBooks] = useState([]);
  const [pendingBooks, setPendingBooks] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [readingStatuses, setReadingStatuses] = useState({});
  const [page, setPage] = useState("books");
  const [selectedBook, setSelectedBook] = useState(null);
  const [toast, setToast] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [guestPromptOpen, setGuestPromptOpen] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("bookclub.accessToken");
    if (!token) {
      chargerCatalogue();
      return;
    }
    fetch(`${API_URL}/api/users/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        if (!response.ok) throw new Error("Session expirée");
        return response.json();
      })
      .then(async (account) => {
        const user = utilisateurVersProfil(account);
        setCurrentUser(user);
        await chargerLivresConnectes(user, token);
      })
      .catch(() => {
        sessionStorage.removeItem("bookclub.accessToken");
        chargerCatalogue();
      });
  }, []);
  const publicBooks = books.filter((book) => (book.status ?? "VALIDE") === "VALIDE");
  const favorites = useMemo(
    () => books.filter((book) => (book.status ?? "VALIDE") === "VALIDE" && favoriteIds.has(book.id)),
    [books, favoriteIds],
  );

  function navigate(destination) {
    setSelectedBook(null);
    if (!currentUser && destination !== "books" && destination !== "auth") {
      setGuestPromptOpen(true);
      return;
    }
    if (["accounts", "validate-books", "manage-events"].includes(destination) && currentUser?.role !== "ADMIN") {
      setToast("Cette page est réservée à l’administrateur.");
      return;
    }
    if (["manage-books", "favorites"].includes(destination) && currentUser?.role === "ADMIN") {
      setToast("Cette fonctionnalité est réservée aux lecteurs.");
      return;
    }
    if (destination === "my-reviews" && currentUser?.role !== "LECTEUR") {
      setToast("Les avis sont réservés aux lecteurs.");
      return;
    }
    if (["books", "manage-books", "favorites", "my-reviews", "events", "manage-events", "profile", "accounts", "validate-books", "auth"].includes(destination))
      setPage(destination);
    else setToast("Cette page sera ajoutée dans une prochaine étape.");
  }

  async function toggleFavorite(id) {
    if (!currentUser) {
      setGuestPromptOpen(true);
      return;
    }
    if (currentUser.role !== "LECTEUR") {
      setToast("Les favoris sont réservés aux lecteurs.");
      return;
    }
    const current = books.find((book) => book.id === id);
    if (!current) return;
    const nextFavoriteState = !favoriteIds.has(id);
    try {
      await appelApi(`/api/lecteurs/me/favoris/${id}`, {
        method: nextFavoriteState ? "POST" : "DELETE",
      });
      setFavoriteIds((ids) => {
        const next = new Set(ids);
        if (nextFavoriteState) next.add(id);
        else next.delete(id);
        return next;
      });
      setBooks((allBooks) => allBooks.map((book) => book.id === id
        ? { ...book, isFavorite: nextFavoriteState }
        : book));
      setToast(nextFavoriteState
        ? `« ${current.title} » a été ajouté à vos favoris.`
        : `« ${current.title} » a été retiré de vos favoris.`);
    } catch (error) {
      setToast(`Impossible de modifier ce favori : ${error.message}`);
    }
    window.setTimeout(() => setToast(""), 2800);
  }

  async function viewReaders(book) {
    if (!currentUser) {
      setGuestPromptOpen(true);
      return;
    }
    if (currentUser.role !== "LECTEUR") {
      setToast("Cette fonctionnalité est réservée aux lecteurs.");
      return;
    }
    try {
      const [readers, reviews] = await Promise.all([
        book.isMine ? appelApi(`/api/lecteurs/me/livres/${book.id}/favoris/lecteurs`) : Promise.resolve([]),
        appelApi(`/api/livres/${book.id}/avis`, {}, null),
      ]);
      setSelectedBook({
        ...book,
        reviews,
        readers: readers.map((reader) => ({
          name: `${reader.prenom} ${reader.nom}`.trim(),
          initials: `${reader.prenom?.[0] ?? ""}${reader.nom?.[0] ?? ""}`.toUpperCase(),
          date: reader.dateAjout ? new Date(reader.dateAjout).toLocaleDateString("fr-FR") : "Date inconnue",
          tone: "blue",
        })),
      });
      setPage("readers");
    } catch (error) {
      setToast(`Impossible de charger les lecteurs : ${error.message}`);
    }
  }

  async function publierAvis(livreId, note, commentaire) {
    const avis = await appelApi(`/api/lecteurs/me/livres/${livreId}/avis`, {
      method: "POST",
      body: JSON.stringify({ note, commentaire }),
    });
    setSelectedBook((book) => book?.id === livreId
      ? { ...book, reviews: [avis, ...(book.reviews ?? [])] }
      : book);
    setToast("Votre avis a été publié.");
    window.setTimeout(() => setToast(""), 2800);
  }

  async function ajouterLivre(draft) {
    await appelApi("/api/lecteurs/me/livres", {
      method: "POST",
      body: JSON.stringify({ titre: draft.title, auteur: draft.author, description: draft.description }),
    });
    await chargerLivresConnectes(currentUser);
  }

  async function modifierLivre(id, draft) {
    await appelApi(`/api/lecteurs/me/livres/${id}`, {
      method: "PUT",
      body: JSON.stringify({ titre: draft.title, auteur: draft.author, description: draft.description }),
    });
    await chargerLivresConnectes(currentUser);
  }

  async function supprimerLivre(id) {
    await appelApi(`/api/lecteurs/me/livres/${id}`, { method: "DELETE" });
    await chargerLivresConnectes(currentUser);
  }

  async function modifierStatutLecture(livreId, statut) {
    try {
      const resultat = await appelApi(`/api/lecteurs/me/livres/${livreId}/statut-lecture`, {
        method: "PUT",
        body: JSON.stringify({ statut }),
      });
      setReadingStatuses((statuts) => ({ ...statuts, [resultat.livreId]: resultat.statut }));
      setToast("État de lecture enregistré.");
    } catch (error) {
      setToast(`Impossible d’enregistrer l’état de lecture : ${error.message}`);
      throw error;
    }
    window.setTimeout(() => setToast(""), 2800);
  }

  async function deciderLivre(id, status) {
    try {
      await appelApi(`/api/admin/livres/${id}/${status === "VALIDE" ? "valider" : "refuser"}`, { method: "PATCH" });
      await chargerLivresConnectes(currentUser);
      setToast(status === "VALIDE" ? "Livre validé et publié au catalogue." : "Livre refusé.");
    } catch (error) {
      setToast(`La décision n’a pas pu être enregistrée : ${error.message}`);
    }
  }

  async function appelApi(path, options = {}, token = sessionStorage.getItem("bookclub.accessToken")) {
    const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers };
    const response = await fetch(`${API_URL}${path}`, { ...options, headers });
    if (!response.ok) {
      let message = "La requête a échoué.";
      try {
        const body = await response.json();
        message = body.message || message;
      } catch { /* Certaines réponses d'erreur n'ont pas de JSON. */ }
      throw new Error(message);
    }
    if (response.status === 204) return null;
    return response.json();
  }

  async function chargerCatalogue() {
    try {
      const data = await appelApi("/api/livres", {}, null);
      setBooks(data.map((book) => convertirLivre(book, false)));
    } catch (error) {
      setToast(`Impossible de charger le catalogue : ${error.message}`);
    }
  }

  async function chargerLivresConnectes(user, token) {
    if (!user) return chargerCatalogue();
    try {
      const catalogue = await appelApi("/api/livres", {}, token);
      const catalogueMap = new Map(catalogue.map((book) => [book.livreId, convertirLivre(book, false)]));
      if (user.role === "LECTEUR") {
        const [mesLivres, favoris, statutsLecture] = await Promise.all([
          appelApi("/api/lecteurs/me/livres", {}, token),
          appelApi("/api/lecteurs/me/favoris", {}, token),
          appelApi("/api/lecteurs/me/statuts-lecture", {}, token),
        ]);
        setReadingStatuses(Object.fromEntries(statutsLecture.map(({ livreId, statut }) => [livreId, statut])));
        const idsFavoris = new Set(favoris.map((favori) => favori.livreId));
        setFavoriteIds(idsFavoris);
        for (const [id, book] of catalogueMap) {
          catalogueMap.set(id, { ...book, isFavorite: idsFavoris.has(id) });
        }
        for (const favori of favoris) {
          if (!catalogueMap.has(favori.livreId)) {
            catalogueMap.set(favori.livreId, convertirLivre(favori, false));
          }
        }
        for (const book of mesLivres) {
          catalogueMap.set(book.id, { ...convertirLivre(book, true, user), isFavorite: idsFavoris.has(book.id) });
        }
        setPendingBooks([]);
      } else if (user.role === "ADMIN") {
        setFavoriteIds(new Set());
        setReadingStatuses({});
        const enAttente = await appelApi("/api/admin/livres/en-attente", {}, token);
        setPendingBooks(enAttente.map((book) => convertirLivre(book, false, null, "EN_ATTENTE")));
      }
      setBooks([...catalogueMap.values()]);
    } catch (error) {
      setToast(`Impossible de charger les livres : ${error.message}`);
    }
  }

  const isFavoritePage = page === "favorites";
  const isEventsPage = page === "events" || page === "manage-events";
  const isAccountPage = page === "accounts";
  const isBookManagementPage = page === "manage-books";
  const isValidationPage = page === "validate-books";
  const shownBooks = isFavoritePage ? favorites : publicBooks;
  const copy = pageCopy[page] || pageCopy.books;

  function authentifier(reponse) {
    sessionStorage.setItem("bookclub.accessToken", reponse.accessToken);
    setCurrentUser(utilisateurVersProfil(reponse.utilisateur));
    chargerLivresConnectes(utilisateurVersProfil(reponse.utilisateur), reponse.accessToken);
    setGuestPromptOpen(false);
    setPage("books");
    setToast(`Bienvenue, ${reponse.utilisateur.prenom} !`);
    window.setTimeout(() => setToast(""), 2800);
  }

  function deconnecter() {
    sessionStorage.removeItem("bookclub.accessToken");
    setCurrentUser(null);
    setPendingBooks([]);
    setFavoriteIds(new Set());
    setReadingStatuses({});
    chargerCatalogue();
    setPage("books");
    setToast("Vous êtes maintenant en mode visiteur.");
  }

  async function enregistrerProfil(form) {
    const profil = await appelApi("/api/users/me", {
      method: "PUT",
      body: JSON.stringify({
        prenom: form.firstName,
        nom: form.lastName,
        email: form.email,
        adresse: form.address,
        ville: form.city,
        etat: form.state,
      }),
    });
    const user = utilisateurVersProfil(profil);
    setCurrentUser(user);
    return user;
  }

  if (page === "auth") {
    return <AuthPage onAuthenticated={authentifier} onBackToCatalog={() => setPage("books")} />;
  }

  return (
    <div className={styles.appShell}>
      <Header
        page={page}
        onNavigate={navigate}
        user={currentUser}
        isAdmin={currentUser?.role === "ADMIN"}
        onLogout={deconnecter}
      />
      <main>
        {page === "my-reviews" ? (
          <MyReviews />
        ) : isBookManagementPage ? (
          <BookManagementPage
            books={books}
            readingStatuses={readingStatuses}
            onAdd={ajouterLivre}
            onEdit={modifierLivre}
            onDelete={supprimerLivre}
            onReadingStatusChange={modifierStatutLecture}
          />
        ) : isValidationPage ? (
          <BookValidationPage
            books={pendingBooks}
            onApprove={(id) => deciderLivre(id, "VALIDE")}
            onReject={(id) => deciderLivre(id, "REFUSE")}
          />
        ) : isEventsPage ? (
          <EventsPages
            mode={page === "manage-events" ? "admin" : "public"}
            onNavigate={navigate}
          />
        ) : page === "profile" ? (
          <ProfilePage
            user={currentUser}
            onSave={enregistrerProfil}
            onCancel={() => setToast("")}
          />
        ) : isAccountPage ? (
          <AccountsPage admin={currentUser} users={[]} />
        ) : page === "readers" && selectedBook ? (
          <ReaderPage book={selectedBook} user={currentUser} onSubmitReview={publierAvis} onBack={() => navigate("books")} />
        ) : (
          <>
            <section className={styles.hero}>
              <div>
                <p className={styles.eyebrow}>
                  LA BIBLIOTHÈQUE DE LA COMMUNAUTÉ
                </p>
                <h1>{copy.title}</h1>
                <p>{currentUser ? copy.subtitle : "Parcourez le catalogue librement. Inscrivez-vous pour utiliser les autres fonctionnalités."}</p>
              </div>
              <span className={styles.heroCount}>
                {isFavoritePage
                  ? `${favorites.length} favoris`
                  : `${publicBooks.length} livres partagés`}
              </span>
              <div className={styles.heroMark} aria-hidden="true">
                ♧
              </div>
            </section>
            {isFavoritePage ? (
              <section className={styles.content}>
                {shownBooks.length ? (
                  <div className={styles.bookList}>
                    {shownBooks.map((book) => (
                      <BookCard
                        key={book.id}
                        book={book}
                        favoriteView
                        onToggleFavorite={toggleFavorite}
                        onViewReaders={viewReaders}
                        readingStatus={readingStatuses[book.id]}
                        onReadingStatusChange={currentUser?.role === "LECTEUR" ? modifierStatutLecture : undefined}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState onBrowse={() => navigate("books")} />
                )}
              </section>
            ) : (
              <section className={`${styles.content} ${styles.catalogLayout}`}>
                <aside className={styles.catalogIntro}>
                  <span className={styles.introIcon}>✦</span>
                  <h2>Une lecture à partager ?</h2>
                  <p>
                    Vos prochains coups de cœur commencent ici. Explorez les
                    livres de la communauté et gardez ceux qui vous inspirent.
                  </p>
                  <button onClick={() => navigate("favorites")}>
                    Voir mes favoris <span>→</span>
                  </button>
                </aside>
                <div className={styles.catalog}>
                  <div className={styles.sectionHeading}>
                    <div>
                      <h2>La sélection de la communauté</h2>
                      <p>Des livres partagés par nos lecteurs</p>
                    </div>
                    <span>{publicBooks.length} livres</span>
                  </div>
                  <div className={styles.bookList}>
                    {shownBooks.map((book) => (
                      <BookCard
                        key={book.id}
                        book={book}
                        onToggleFavorite={toggleFavorite}
                        onViewReaders={viewReaders}
                        readingStatus={readingStatuses[book.id]}
                        onReadingStatusChange={currentUser?.role === "LECTEUR" ? modifierStatutLecture : undefined}
                      />
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>
      <Footer />
      {toast && (
        <div role="status" className={styles.toast}>
          <span>✓</span>
          {toast}
          <button aria-label="Fermer" onClick={() => setToast("")}>
            ×
          </button>
        </div>
      )}
      <GuestGate
        open={guestPromptOpen}
        onClose={() => setGuestPromptOpen(false)}
        onRegister={() => {
          setGuestPromptOpen(false);
          setPage("auth");
        }}
      />
    </div>
  );
}

function utilisateurVersProfil(utilisateur) {
  return {
    id: utilisateur.id,
    firstName: utilisateur.prenom,
    lastName: utilisateur.nom,
    email: utilisateur.email,
    address: utilisateur.adresse ?? "",
    city: utilisateur.ville ?? "",
    state: utilisateur.etat ?? "",
    role: utilisateur.role === "ADMIN" || utilisateur.role === "Administrateur"
      ? "ADMIN"
      : "LECTEUR",
  };
}

function convertirLivre(livre, isMine, user, statusOverride) {
  const title = livre.titre;
  const author = livre.auteur;
  const coverTone = ["blue", "gold", "sage", "teal"][Number(livre.id ?? livre.livreId) % 4];
  const status = statusOverride ?? livre.statut ?? "VALIDE";
  const submitter = livre.lecteurPrenom
    ? `${livre.lecteurPrenom} ${livre.lecteurNom ?? ""}`.trim()
    : user ? `${user.firstName} ${user.lastName}`.trim() : author;
  return {
    id: livre.id ?? livre.livreId,
    title,
    author,
    description: livre.description,
    submittedBy: submitter,
    submittedAt: livre.dateSoumission ? new Date(livre.dateSoumission).toLocaleDateString("fr-FR") : "Date non renseignée",
    status,
    isMine,
    isFavorite: false,
    cover: title?.slice(0, 2).toUpperCase() ?? "LI",
    coverTone,
    color: "#78566d",
    rating: "—",
    reviewCount: 0,
    readers: [],
    coverGradient: { from: "#78566d", to: "#3d2942" },
  };
}

function ReaderPage({ book, user, onSubmitReview, onBack }) {
  const [reviewDraft, setReviewDraft] = useState({ note: 0, commentaire: "" });
  const [reviewError, setReviewError] = useState("");
  const [reviewSaving, setReviewSaving] = useState(false);
  const ownReview = book.reviews?.find((review) => review.lecteurId === user?.id);

  async function submitReview(event) {
    event.preventDefault();
    if (reviewDraft.note < 1) {
      setReviewError("Choisissez une note entre 1 et 5.");
      return;
    }
    if (reviewDraft.commentaire.trim().length < 10) {
      setReviewError("Votre avis doit contenir au moins 10 caractères.");
      return;
    }
    setReviewSaving(true);
    setReviewError("");
    try {
      await onSubmitReview(book.id, reviewDraft.note, reviewDraft.commentaire.trim());
      setReviewDraft({ note: 0, commentaire: "" });
    } catch (error) {
      setReviewError(error.message || "Impossible de publier votre avis.");
    } finally {
      setReviewSaving(false);
    }
  }

  return (
    <>
      <section className={styles.hero}>
        <div>
          <button className={styles.backButton} onClick={onBack}>
            ← Retour aux livres
          </button>
          <p className={styles.eyebrow}>UN LIVRE DE LA COMMUNAUTÉ</p>
          <h1>{book.title}</h1>
          <p>
            {book.isMine ? "Votre livre" : `Ajouté par ${book.submittedBy ?? book.author}`} ·{" "}
            {book.description}
          </p>
        </div>
        <span className={styles.heroCount}>{book.readers.length} lecteurs</span>
        <div className={styles.heroMark} aria-hidden="true">
          ♧
        </div>
      </section>
      <section className={`${styles.content} ${styles.readerLayout}`}>
        <article className={styles.bookDetails}>
          <div className={styles.largeCover}>
            <BookCover book={book} large />
          </div>
          <span className={styles.mineTag}>
            {book.isMine ? "Ajouté par vous" : `Ajouté par ${book.author}`}
          </span>
          <h2>{book.title}</h2>
          <p>{book.description}</p>
          <p className={styles.detailRating}>
            ★ {book.reviews?.length
              ? (book.reviews.reduce((sum, review) => sum + review.note, 0) / book.reviews.length).toFixed(1).replace(".", ",")
              : "—"} · {book.reviews?.length ?? 0} avis
          </p>
        </article>
        <article className={styles.readersPanel}>
          <div className={styles.readersHeading}>
            <div>
              <h2>Lecteurs ayant ajouté ce livre à leurs favoris</h2>
              <p>Voici les membres de la communauté qui ont retenu ce livre.</p>
            </div>
            <span>{book.readers.length}</span>
          </div>
          {book.readers.length ? (
            <ul className={styles.readerList}>
              {book.readers.map((reader) => (
                <li key={reader.name}>
                  <span
                    className={`${styles.avatar} ${styles[`avatar${reader.tone}`]}`}
                  >
                    {reader.initials}
                  </span>
                  <div>
                    <strong>{reader.name}</strong>
                    <small>Ajouté le {reader.date}</small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.noReaders}>
              Aucun lecteur n’a encore ajouté ce livre à ses favoris.
            </p>
          )}
        </article>
      </section>
      <section className={`${styles.content} ${styles.reviewsPanel}`} aria-labelledby="book-reviews-title">
        <div className={styles.readersHeading}>
          <div><h2 id="book-reviews-title">Avis des lecteurs</h2><p>Les avis partagés par la communauté pour ce livre.</p></div>
          <span>{book.reviews?.length ?? 0}</span>
        </div>
        {user?.role === "LECTEUR" && !ownReview && (
          <form className={styles.reviewForm} onSubmit={submitReview}>
            <label>Votre note</label>
            <div className={styles.reviewStars} role="radiogroup" aria-label="Votre note sur 5">
              {[1, 2, 3, 4, 5].map((note) => (
                <button key={note} type="button" role="radio" aria-checked={reviewDraft.note === note}
                  aria-label={`${note} sur 5`} onClick={() => setReviewDraft((draft) => ({ ...draft, note }))}>
                  {note <= reviewDraft.note ? "★" : "☆"}
                </button>
              ))}
            </div>
            <label htmlFor="new-book-review">Votre avis</label>
            <textarea id="new-book-review" rows={4} maxLength={1000} value={reviewDraft.commentaire}
              onChange={(event) => setReviewDraft((draft) => ({ ...draft, commentaire: event.target.value }))}
              placeholder="Partagez votre opinion avec les autres lecteurs." />
            <small>{reviewDraft.commentaire.length} / 1000</small>
            {reviewError && <p className={styles.reviewError} role="alert">{reviewError}</p>}
            <button className={styles.reviewSubmit} disabled={reviewSaving} type="submit">
              {reviewSaving ? "Publication…" : "Publier mon avis"}
            </button>
          </form>
        )}
        {ownReview && <p className={styles.ownReviewHint}>Vous avez déjà publié un avis. Vous pouvez le modifier depuis « Mes avis ».</p>}
        {book.reviews?.length ? (
          <ul className={styles.reviewList}>
            {book.reviews.map((review) => (
              <li key={review.avisId}>
                <div><strong>{review.lecteurPrenom} {review.lecteurNom}</strong><span>{"★".repeat(review.note)}{"☆".repeat(5 - review.note)}</span></div>
                <p>{review.commentaire}</p>
                <small>{new Date(review.dateModification ?? review.datePublication).toLocaleDateString("fr-FR")}</small>
              </li>
            ))}
          </ul>
        ) : <p className={styles.noReaders}>Aucun avis pour le moment. Soyez le premier à partager votre lecture.</p>}
      </section>
    </>
  );
}

function EmptyState({ onBrowse }) {
  return (
    <div className={styles.emptyState}>
      <span>♡</span>
      <h2>Votre liste est encore vide</h2>
      <p>
        Parcourez les livres et ajoutez ceux que vous souhaitez retrouver ici.
      </p>
      <button onClick={onBrowse}>Découvrir les livres</button>
    </div>
  );
}

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.bookshelf} aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <i
            key={i}
            style={{
              height: `${26 + ((i * 17) % 39)}px`,
              background: [
                "#153e78",
                "#d27d37",
                "#387467",
                "#812e52",
                "#4e70c0",
                "#dda34c",
              ][i % 6],
            }}
          />
        ))}
      </div>
      <span>Book Club · Share. Discuss. Discover.</span>
    </footer>
  );
}

export default App;
