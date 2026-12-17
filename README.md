# FRAME — Movie Explorer

A full-stack film discovery app built for the Movie Explorer assignment. FRAME is designed like a small independent film journal: warm paper tones, editorial serif headlines, quiet metadata and poster-led browsing rather than a generic admin dashboard.

## What is included

- React + TypeScript + Vite frontend.
- Python + Flask REST API.
- SQLite relational database with movies, actors, directors, genres, cast credits, reviews and join tables.
- Server-side movie filtering by title, genre, actor, director and release year.
- Actor filtering by movie title/id and genre.
- Movie detail pages, actor/director profiles and cast credits.
- Ratings and community notes (reviews).
- Watchlist stored in browser local storage; no account required.
- OpenAPI 3.0 document at `/api/openapi.json` and interactive Swagger UI at `/docs`.
- Backend pytest tests and frontend Vitest tests.
- Dockerfiles and Docker Compose.

## Run with Docker (recommended)

From the project root:

```bash
docker compose up --build
```

Then open:

- Frontend: http://localhost:3000
- API health: http://localhost:5000/api/health
- Swagger UI: http://localhost:5000/docs
- OpenAPI JSON: http://localhost:5000/api/openapi.json

The SQLite database is stored in the named `movie-data` volume. To reset the seeded catalogue, run `docker compose down -v` and start again.

## Run locally without Docker

### Backend

Python 3.10+ is recommended.

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

The backend listens on `http://localhost:5000`. The database is created and seeded automatically on first launch. Set `DATABASE_PATH` to choose another SQLite file.

### Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite serves the app at http://localhost:5173. The default API URL is `http://localhost:5000/api`. To override it, create `frontend/.env` with:

```text
VITE_API_URL=http://localhost:5000/api
```

## Quality checks

Backend:

```bash
cd backend
pip install -r requirements.txt
pytest -q
```

Frontend:

```bash
cd frontend
npm install
npm run lint
npm test
npm run build
```

The frontend `build` script runs linting, unit tests, TypeScript checks and the Vite production build in that order. Docker's frontend image runs this same build script.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/movies` | List movies; supports `search`, `genre`, `director`, `actor`, `year` |
| GET | `/api/movies/{id}` | Movie detail with director, genres, cast and reviews |
| POST | `/api/movies/{id}/reviews` | Add a review |
| GET | `/api/actors` | Actor list; supports `movie` and `genre` filters |
| GET | `/api/actors/{id}` | Actor profile and filmography |
| GET | `/api/directors` | Director list and filmography summaries |
| GET | `/api/directors/{id}` | Director profile and filmography |
| GET | `/api/genres` | Genre list with movie counts |
| GET | `/api/openapi.json` | OpenAPI 3.0 specification |

Example filter:

```text
GET /api/movies?genre=Science%20Fiction&year=2024
```

Filtering is performed by SQL in the backend. The frontend sends the selected criteria to the API and renders the returned collection; it does not filter a preloaded movie list.

Example review body:

```json
{
  "author": "Sam",
  "rating": 5,
  "body": "A beautiful film that rewards a second viewing."
}
```

## Data model

- A movie has exactly one director.
- A movie can have multiple genres (`movie_genres`).
- A movie can have multiple actors (`movie_actors`), including a role/character credit.
- Actors and directors have independent profile records and filmographies.
- Reviews belong to a movie and validate ratings from 1 to 5.

The app seeds a small demonstration catalogue at startup. Poster and backdrop artwork uses externally hosted TMDB image URLs; an internet connection is needed to load those images. The core app and API do not depend on a third-party movie API.

## Edge cases handled

- Empty result sets show a helpful empty state and allow filters to be cleared.
- Unknown movie, actor or director IDs return a 404 JSON error.
- A non-integer year returns HTTP 400 rather than silently ignoring the filter.
- Review submissions require an author, body and integer rating from 1 to 5.
- Watchlist data is stored locally in the current browser and does not require authentication.
- API/network failures are surfaced in the interface rather than showing a fake success state.

## Project structure

```text
movie-explorer/
├── backend/
│   ├── app/              # Flask app, SQL schema and seed data
│   ├── tests/            # API tests
│   ├── Dockerfile
│   └── run.py
├── frontend/
│   ├── src/components/   # Shared UI components
│   ├── src/pages/        # Discover, details, people and watchlist
│   ├── src/lib/          # API client
│   ├── Dockerfile
│   └── vite.config.ts
├── docker-compose.yml
└── README.md
```

## Notes for evaluation

This repository is ready to run locally or through Docker Compose. The assignment asks candidates to publish their own public GitHub repository; publishing requires access to your GitHub account, so this package is supplied as a ZIP for you to review and push under your own account.

### Frontend TypeScript dependencies

The frontend includes `@types/react` and `@types/react-dom` for React 18 JSX and component typings, plus Vite client declarations for `import.meta.env`. These are required by the strict TypeScript build.
