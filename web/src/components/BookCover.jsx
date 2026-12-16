import styles from "./BookCover.module.css";

export default function BookCover({ book, large = false }) {
  return (
    <div
      className={`${styles.cover} ${styles[book.coverTone]} ${large ? styles.large : ""}`}
      aria-label={`Couverture symbolique de ${book.title}`}
    >
      <span>{book.cover}</span>
    </div>
  );
}
