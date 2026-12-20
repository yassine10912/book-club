# Spring Boot authentication backend

This is the registration and login API used by the React authentication page.
It stores reader and administrator accounts in PostgreSQL and returns a JWT
after successful registration or login.

## Local setup

Use Java 21 and Maven. Create a PostgreSQL database named `bookclub`, then set:

- `DB_URL` (defaults to `jdbc:postgresql://localhost:5432/bookclub`)
- `DB_USERNAME` and `DB_PASSWORD` (default username is `postgres`)
- `JWT_SECRET`: Base64-encoded random key containing at least 32 bytes
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_FIRST_NAME`, `ADMIN_LAST_NAME` to
  create the initial administrator (optional; set all four together)

Run the API from this directory with `mvn spring-boot:run`. The React client
expects it at `http://localhost:8080`; set `VITE_API_URL` in the web app to
change that address.

Registration: `POST /api/auth/register`. Login: `POST /api/auth/login`.

## Reader book features

All reader endpoints require a reader JWT. Reading status is stored per
reader/book pair in PostgreSQL; a book without a saved status is shown as
`A_LIRE` by the client.

- `GET /api/lecteurs/me/statuts-lecture` returns the connected reader's saved
  statuses.
- `PUT /api/lecteurs/me/livres/{livreId}/statut-lecture` accepts
  `{"statut":"A_LIRE"}`, `{"statut":"EN_COURS"}`, or
  `{"statut":"TERMINE"}` and creates or updates that reader's status.
- Only validated books can receive a reading status.

## Reader reviews

Reviews are stored in PostgreSQL and are associated with one reader and one
validated book. Each reader can publish one review per book, then update or
delete their own review. Public book detail returns the community reviews;
reader-owned operations require a reader JWT.

- `GET /api/livres/{livreId}/avis` returns reviews for a validated book.
- `GET /api/lecteurs/me/avis` returns the connected reader's reviews.
- `POST /api/lecteurs/me/livres/{livreId}/avis` accepts
  `{"note":5,"commentaire":"Un avis d'au moins dix caractères."}`.
- `PUT /api/lecteurs/me/avis/{avisId}` updates the connected reader's review.
- `DELETE /api/lecteurs/me/avis/{avisId}` deletes the connected reader's review.

Ratings must be between 1 and 5; review text must contain 10 to 1000
characters. The API checks review ownership before updates and deletion.
