# Worklog

A personal tracker for projects, work items and progress notes. Spring Boot and MySQL on the backend, React and Vite on the frontend.

## Features

- Accounts with sign-up; each user sees only their own projects
- Overview of open, overdue and completed work, with recent progress notes
- Project cards with progress, search and sorting
- Work items on a board or in a list, with status, priority, due date, responsible person and tags
- Dated progress notes on every work item
- Export of a project summary to a secret GitHub Gist

## Requirements

Java 17+, Maven, MySQL, and Node.js 22.12 or newer.

## Run it

Create a MySQL database named `todoapp`, then start the backend on http://localhost:8090:

```bash
cd backend
mvn spring-boot:run
```

To try it without MySQL, use the in-memory H2 database instead. Its data is lost when the backend stops:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

Start the frontend on http://localhost:3000:

```bash
cd frontend
npm install
npm start
```

The backend address is set by `VITE_API_BASE_URL` in `frontend/.env`.

## Backend settings

Set these as environment variables. All are optional for local use.

| Variable | Purpose | Default |
| --- | --- | --- |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | MySQL connection | local `todoapp`, `root` / `root` |
| `FRONTEND_URL` | Origin allowed to call the API | `http://localhost:3000` |
| `JWT_SECRET` | Key for signing sessions, 64+ characters | generated once into `backend/.jwt-secret` |
| `GITHUB_TOKEN` | Token with the `gist` scope, for exports | empty, export disabled |
| `LEGACY_OWNER` | User who receives projects from before accounts owned them | the only user, if there is exactly one |

## Upgrading an existing database

Back up the database first. New columns and tables are added on startup and existing projects are kept. If there is more than one user, set `LEGACY_OWNER` for the first start; until then, projects without an owner stay hidden.

## Tests

```bash
cd backend && mvn test      # uses an in-memory H2 database
cd frontend && npm test
```

## Renaming things

Product name, statuses and most field names are in `frontend/src/labels.js`. In the code and database a work item is still called `todo`, so existing data keeps working.
