# Saga Tracker

Personal web app to track **book and video game sagas** as a whole: see the full saga in order, what you've already finished, and which entry comes next.

> Work in progress.

## Structure

```
app/      Web app (Vite + React + TypeScript + Tailwind CSS)
worker/   Cloudflare Worker API proxy (coming in Phase 1, step 7)
```

## Requirements

- Node.js 20+ (developed with 22)

## Run locally

```bash
cd app
npm install
npm run dev      # http://localhost:5173
```

Other scripts (inside `app/`):

| Command           | What it does                      |
| ----------------- | --------------------------------- |
| `npm run build`   | Type-check and production build   |
| `npm run preview` | Serve the production build        |
| `npm run lint`    | Lint with oxlint                  |
| `npm test`        | Run unit tests once (Vitest)      |
| `npm run test:watch` | Run tests in watch mode        |

## Roadmap

- **Phase 1** — Books MVP: local data (IndexedDB), manual sagas, Hardcover search via Worker, JSON export/import.
- **Phase 2** — Video games via IGDB, non-linear sagas.
- **Phase 3** — Supabase sync, installable PWA, "check for new entries".

## Credits

Book data from [Hardcover](https://hardcover.app). Game data from [IGDB](https://www.igdb.com) (Phase 2).
