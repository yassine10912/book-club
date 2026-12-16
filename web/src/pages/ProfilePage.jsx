import { useEffect, useState } from "react";
import styles from "./UserPages.module.css";

const PROFILE_FIELDS = [
  { key: "firstName", label: "Prénom" },
  { key: "lastName", label: "Nom" },
  { key: "email", label: "Email", type: "email", wide: true },
  { key: "address", label: "Adresse", wide: true },
  { key: "city", label: "Ville" },
  { key: "state", label: "État" },
];

export default function ProfilePage({ user, onSave, onCancel }) {
  const [form, setForm] = useState(user);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(user);
  }, [user]);

  function handleSubmit(event) {
    event.preventDefault();
    onSave(form);
    setSaved(true);
  }

  function handleCancel() {
    setForm(user);
    setSaved(false);
    onCancel?.();
  }

  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();

  return (
    <div className={styles.page}>
      <header className={styles.banner}>
        <h1>Mon profil</h1>
        <p>Consultez et mettez à jour vos informations personnelles.</p>
      </header>
      <section className={`${styles.content} ${styles.profileLayout}`}>
        <aside className={styles.panel + " " + styles.identity}>
          <div className={styles.avatar}>{initials}</div>
          <h2>{user.firstName} {user.lastName}</h2>
          <p>{user.email}</p>
          <span className={styles.role}>{user.role ?? "Lecteur"}</span>
        </aside>

        <form className={styles.panel} onSubmit={handleSubmit}>
          <h2>Informations personnelles</h2>
          <div className={styles.fields}>
            {PROFILE_FIELDS.map(({ key, label, type = "text", wide }) => (
              <label className={wide ? styles.wide : ""} key={key}>
                <span>{label}</span>
                <input
                  type={type}
                  value={form[key] ?? ""}
                  onChange={(event) => {
                    setSaved(false);
                    setForm((current) => ({ ...current, [key]: event.target.value }));
                  }}
                  required={key === "firstName" || key === "lastName" || key === "email"}
                />
              </label>
            ))}
          </div>
          <div className={styles.actions}>
            {saved && <span className={styles.success} role="status">Modifications enregistrées.</span>}
            <button className={styles.secondaryButton} type="button" onClick={handleCancel}>Annuler</button>
            <button className={styles.primaryButton} type="submit">Enregistrer les modifications</button>
          </div>
        </form>
      </section>
    </div>
  );
}
