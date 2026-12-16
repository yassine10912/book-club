# Book Club

Book Club is a community application for sharing books, managing favorites, and taking part in reading activities. Project scope and progress are tracked in the [Jira backlog](https://yassinewissem1-1793037214160.atlassian.net/jira/software/projects/BOOK/boards/2/backlog).

## Technology stack

- **Web client:** React with Vite
- **Backend:** Java 21 with Spring Boot 4 and a REST API
- **Database:** PostgreSQL through Spring Data JPA
- **Mobile client:** Flutter is planned; its scope will be discussed with the course instructor and tracked in Jira

## Project structure

- `web/` — React web client
- `backend/` — Spring Boot API; see [backend/README.md](backend/README.md) for local setup
- `mobile/` — Flutter client placeholder
- `docs/` — project documentation and team workflow

The backend uses PostgreSQL. Configure the environment variables described in `backend/README.md` before running it. Do not commit `.env` files, passwords, API keys, or other secrets.

## Team workflow

See [docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md) for branch and pull request steps. Keep changes linked to their Jira story, use a separate branch for each feature, and merge reviewed work through pull requests.
