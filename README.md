# CET_CELL

Free MHT-CET MCQ practice for Maharashtra HSC students: Physics, Chemistry and Mathematics, with per-question explanations, timed exams, results and analytics.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Zustand, React Query
- **Backend:** Spring Boot (Java), Spring Security with JWT and Google OAuth2, Flyway migrations
- **Database:** PostgreSQL

## Project structure

```
backend/    Spring Boot API (context path /api)
frontend/   React app
docker-compose.yml   Local PostgreSQL
```

## Running locally

### 1. Start the database

```bash
docker compose up -d
```

This starts PostgreSQL on port 5432 (db `examprep_db`, user `examprep_user`, password `examprep_pass`). These are local development credentials only.

### 2. Start the backend

Set these environment variables, then run the app from `backend/`:

| Variable | Purpose |
| --- | --- |
| `SPRING_DATASOURCE_URL` | e.g. `jdbc:postgresql://localhost:5432/examprep_db` |
| `SPRING_DATASOURCE_USERNAME` | DB user |
| `SPRING_DATASOURCE_PASSWORD` | DB password |
| `JWT_SECRET` | Long random string used to sign tokens |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `VELOXDIAG_API_KEY` | API key for the diagnostics service |
| `FRONTEND_URL` | Optional, defaults to `http://localhost:5173` |

```bash
cd backend
mvn spring-boot:run
```

The API runs at `http://localhost:8080/api`. Flyway creates the schema and seed data on first start.

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`. To point it at a different API, set `VITE_API_URL` (defaults to `http://localhost:8080/api`).

## Scripts (frontend)

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build |

## Deployment

- Frontend: Vercel (`frontend/vercel.json` handles SPA rewrites)
- Backend: Render (see `backend/Dockerfile`)

## License

See the LICENSE file, if present.