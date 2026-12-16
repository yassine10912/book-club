# Ayoub — authentication and visitor access

Frontend: `frontend/` contains the shared login/reader registration page and guest restriction prompt.

Backend source: auth controller/service, shared login account loader, auth DTOs, relevant exceptions, and the shared security configuration.

API contract: `POST /api/auth/register` creates a reader; `POST /api/auth/login` accepts either role; successful responses return a Bearer JWT and safe account details. The security configuration is shared with every protected feature, so coordinate any changes to it instead of replacing the file wholesale.

Dependencies remain in the shared backend: user/reader/admin entities, repositories, application configuration, and other common classes. This folder is a feature handoff, not a standalone backend app.
