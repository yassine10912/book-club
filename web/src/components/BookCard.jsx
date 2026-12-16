import styles from "./BookCard.module.css";

export default function BookCard({
  book,
  favoriteView = false,
  onToggleFavorite,
  onViewReaders,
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
