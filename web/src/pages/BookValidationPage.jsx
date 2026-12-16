
import "./BookValidationPage.css";

const Icon = ({ children }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const CheckIcon = () => <Icon><polyline points="20 6 9 17 4 12" /></Icon>;
const XIcon = () => <Icon><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></Icon>;



export default function BookValidationPage({ books, onApprove, onReject }) {
  const pending = books.filter((book) => (book.status ?? "VALIDE") === "EN_ATTENTE");

  return (
    <>
      <div className="bv">
        <section className="bv-hero">
          <div className="bv-hero-titles">
            <h1>Livres à valider</h1>
            <p>Examinez les livres soumis par les lecteurs avant leur publication.</p>
          </div>
          <span className="bv-count">{pending.length} en attente</span>
        </section>
        <main className="bv-list">
          {pending.length === 0 ? (
            <p className="bv-empty">Aucun livre en attente.</p>
          ) : (
            pending.map((book) => (
              <article className="bv-card" key={book.id}>
                <div
                  className="bv-cover"
                  style={{ background: `linear-gradient(180deg, ${book.coverGradient?.from ?? "#4a4f5a"}, ${book.coverGradient?.to ?? "#1c1e24"})` }}
                >
                  <span className="bv-cover-title">{book.title}</span>
                </div>
                <div className="bv-info">
                  <h2>{book.title}</h2>
                  <p className="bv-meta">
                    Par {book.author} · soumis par {book.submittedBy ?? "Lecteur"} · {book.submittedAt ?? "Date non renseignée"}
                  </p>
                  <p className="bv-desc">{book.description}</p>
                </div>
                <div className="bv-actions">
                  <span className="bv-status">En attente</span>
                  <button className="bv-btn bv-btn--reject" type="button" onClick={() => onReject(book.id)}>
                    <XIcon /> Refuser
                  </button>
                  <button className="bv-btn bv-btn--approve" type="button" onClick={() => onApprove(book.id)}>
                    <CheckIcon /> Valider
                  </button>
                </div>
              </article>
            ))
          )}
        </main>
      </div>
    </>
  );
}

