import { useState } from "react";
import { initialEvents } from "../data/events.js";
import styles from "./EventsPages.module.css";

const EMPTY_EVENT = {
  title: "",
  date: "",
  time: "",
  place: "",
  description: "",
};

function formatEventDate(date) {
  if (!date) return "Date à préciser";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function EventDate({ date }) {
  const value = date ? new Date(`${date}T00:00:00`) : null;
  return (
    <div className={styles.dateChip} aria-label={formatEventDate(date)}>
      <span>{value ? new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(value) : "—"}</span>
      <strong>{value ? value.getDate() : "?"}</strong>
    </div>
  );
}

export default function EventsPages({ mode, onNavigate }) {
  const [events, setEvents] = useState(initialEvents);
  const [form, setForm] = useState(EMPTY_EVENT);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const isAdmin = mode === "admin";
  const now = new Date();
  const upcomingEvents = events
    .filter((event) => new Date(`${event.date}T${event.time || "23:59"}:00`) >= now)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const sortedEvents = [...events].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function resetForm() {
    setForm(EMPTY_EVENT);
    setEditingId(null);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.date || !form.place.trim() || !form.description.trim()) {
      setError("Le titre, la date, le lieu et la description sont obligatoires.");
      return;
    }

    if (editingId !== null) {
      setEvents((current) => current.map((item) => item.id === editingId ? { ...form, id: editingId } : item));
    } else {
      setEvents((current) => [...current, { ...form, id: Date.now() }]);
    }
    resetForm();
  }

  function handleEdit(event) {
    setForm({
      title: event.title,
      date: event.date,
      time: event.time,
      place: event.place,
      description: event.description,
    });
    setEditingId(event.id);
    setError("");
  }

  function handleDelete(event) {
    if (!window.confirm(`Supprimer « ${event.title} » ?`)) return;
    setEvents((current) => current.filter((item) => item.id !== event.id));
    if (editingId === event.id) resetForm();
  }

  return (
    <div className={styles.eventsPage}>
      <header className={styles.banner}>
        <div>
          <p className={styles.eyebrow}>BOOK CLUB · RENCONTRES</p>
          <h1>{isAdmin ? "Gestion des événements" : "Événements"}</h1>
          <p>
            {isAdmin
              ? "Créez, modifiez ou supprimez les événements de la communauté."
              : "Découvrez les rencontres organisées par la communauté Book Club."}
          </p>
        </div>
        <span className={styles.badge}>
          {isAdmin
            ? `${events.length} événement${events.length > 1 ? "s" : ""}`
            : `${upcomingEvents.length} événements à venir`}
        </span>
      </header>

      {isAdmin ? (
        <section className={`${styles.content} ${styles.adminLayout}`}>
          <section className={styles.panel}>
            <h2>{editingId !== null ? "Modifier l’événement" : "Créer un événement"}</h2>
            <form className={styles.form} onSubmit={handleSubmit}>
              <label>
                Titre (obligatoire)
                <input name="title" value={form.title} onChange={handleChange} placeholder="Titre de l’événement" required />
              </label>
              <div className={styles.row}>
                <label>
                  Date
                  <input name="date" type="date" value={form.date} onChange={handleChange} required />
                </label>
                <label>
                  Heure
                  <input name="time" type="time" value={form.time} onChange={handleChange} />
                </label>
              </div>
              <label>
                Lieu
                <input name="place" value={form.place} onChange={handleChange} placeholder="Lieu ou lien en ligne" required />
              </label>
              <label>
                Description
                <textarea name="description" rows="4" value={form.description} onChange={handleChange} placeholder="Décrivez l’événement" required />
              </label>
              {error && <p className={styles.error} role="alert">{error}</p>}
              <button className={styles.primaryButton} type="submit">
                {editingId !== null ? "Enregistrer les modifications" : "Publier l’événement"}
              </button>
              {editingId !== null && (
                <button className={styles.secondaryButton} type="button" onClick={resetForm}>
                  Annuler la modification
                </button>
              )}
            </form>
          </section>

          <section className={styles.panel} aria-label="Événements enregistrés">
            {sortedEvents.length ? (
              <ul className={styles.adminList}>
                {sortedEvents.map((event) => (
                  <li className={styles.adminItem} key={event.id}>
                    <EventDate date={event.date} />
                    <div className={styles.eventInfo}>
                      <h3>{event.title}</h3>
                      <p>{event.time || "Heure à préciser"} · {event.place}</p>
                    </div>
                    <div className={styles.actions}>
                      <button className={styles.secondaryButton} type="button" onClick={() => handleEdit(event)}>Modifier</button>
                      <button className={styles.dangerButton} type="button" onClick={() => handleDelete(event)}>Supprimer</button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className={styles.empty}>Aucun événement pour le moment.</p>}
          </section>
        </section>
      ) : (
        <section className={styles.content}>
          <div className={styles.publicHeading}>
            <div>
              <h2>Les prochaines rencontres</h2>
              <p>Des moments à partager autour des livres.</p>
            </div>
          </div>
          {upcomingEvents.length ? (
            <div className={styles.eventGrid}>
              {upcomingEvents.map((event) => (
                <article className={styles.eventCard} key={event.id}>
                  <EventDate date={event.date} />
                  <div className={styles.eventInfo}>
                    <h3>{event.title}</h3>
                    <p className={styles.meta}>{formatEventDate(event.date)}{event.time ? ` · ${event.time}` : ""} · {event.place}</p>
                    <p>{event.description}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className={styles.empty}>Aucun événement à venir pour le moment.</p>
          )}
        </section>
      )}
    </div>
  );
}
