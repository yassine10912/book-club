import styles from "./BookCard.module.css";
import { readingStatuses } from "../readingStatus.js";

export default function BookCard({
  book,
  favoriteView = false,
  onToggleFavorite,
  onViewReaders,
  readingStatus,
  onReadingStatusChange,
}) {
  return (
    <article className={styles.card}>
      <div
        className={`${styles.cover} ${styles[book.coverTone]}`}
        aria-hidden="true"
      >
        <span>{book.cover}</span>
      </div>
      <div className={styles.info}>
        <h3>{book.title}</h3>
        <p className={styles.author}>
          {book.isMine ? "Ajouté par vous" : `Ajouté par ${book.submittedBy ?? book.author}`}
        </p>
        <p className={styles.description}>{book.description}</p>
        <p className={styles.rating}>
          <span aria-hidden="true">★</span> {book.rating} · {book.reviewCount}{" "}
          avis
        </p>
        {onReadingStatusChange && (
          <label className={styles.readingStatus}>
            État de lecture
            <select
              aria-label={`État de lecture pour ${book.title}`}
              value={readingStatus ?? "A_LIRE"}
              onChange={async (event) => {
                try {
                  await onReadingStatusChange(book.id, event.target.value);
                } catch {
                  // App displays the API error and the controlled value reverts.
                }
              }}
            >
              {readingStatuses.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className={styles.actions}>
        {favoriteView ? (
          <>
            <button
              className={styles.removeButton}
              onClick={() => onToggleFavorite(book.id)}
            >
              <span aria-hidden="true">♡</span> Retirer des favoris
            </button>
            <button
              className={styles.detailButton}
              onClick={() => onViewReaders(book)}
            >
              <span aria-hidden="true">◎</span> Voir le détail
            </button>
          </>
        ) : (
          <>
            {book.isMine && (
              <span className={styles.mineTag}>Mon livre · Favori</span>
            )}
            <button
              className={
                book.isFavorite ? styles.removeButton : styles.addButton
              }
              onClick={() => onToggleFavorite(book.id)}
            >
              <span aria-hidden="true">{book.isFavorite ? "♡" : "♡"}</span>
              {book.isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
            </button>
            <button
              className={styles.detailButton}
              onClick={() => onViewReaders(book)}
            >
              <span aria-hidden="true">◎</span> Voir le détail
            </button>
          </>
        )}
      </div>
    </article>
  );
}
