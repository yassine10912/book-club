# Ayoub's work — registration, login and visitor access

These React components are used by the main Book Club web app:

- `AuthPage.jsx` — shared reader/admin login and reader registration, based on the supplied Figma screens.
- `GuestGate.jsx` — French sign-up prompt shown when a visitor selects a restricted action.

The API contract is `POST /api/auth/register` and `POST /api/auth/login` on the Spring backend. The response contains `accessToken`, `tokenType`, `expireLe`, and a safe `utilisateur` object with role `LECTEUR` or `ADMIN`. Configure `VITE_API_URL` to change the backend URL; it defaults to `http://localhost:8080`.

The visitor can return to the catalogue or close the prompt without losing the current page. Only the public validated-book catalogue is exposed without a token; event viewing and other account features require registration/login under the agreed project rule.
