# Book Club

Book Club is a community application for sharing books, managing favorites, and taking part in reading activities. The project scope and progress are tracked in the [Jira backlog](https://yassinewissem1-1793037214160.atlassian.net/jira/software/projects/BOOK/boards/2/backlog).

## Technology stack

- **Web client:** React with Vite
- **Backend:** Java with Spring Boot, exposing a REST API
- **Database:** PostgreSQL, accessed through Spring Data JPA
- **Mobile client:** Flutter is planned for the mobile application

## Repository status

The `main` branch currently contains the React web client and book management and validation screens. The shared Spring Boot backend is still being assembled. Backend feature work is available on separate branches and should be reviewed and integrated before the application is considered complete. The mobile folder is currently a placeholder.

The favorites API for US-06, US-07, and US-08 is on [`feature/favorites-us06-us07-us08`](https://github.com/yassine10912/book-club/tree/feature/favorites-us06-us07-us08). Book validation backend work for US-17 is on [`hama-us17-feature`](https://github.com/yassine10912/book-club/tree/hama-us17-feature). Book management screens for US-04 and US-05 have been merged into `main`.

## Project structure

- `web/` — React web client
- `backend/` — Spring Boot backend (integration in progress)
- `mobile/` — planned Flutter client
- `docs/` — project documentation and Git workflow

## Team workflow

See [docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md) for branch and pull request steps. Keep changes linked to their Jira story, use a separate branch for each feature, and merge reviewed work through pull requests.

Do not commit `.env` files, passwords, API keys, or other secrets.
