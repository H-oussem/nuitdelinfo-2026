# AGENTS.md

Starter skeleton for the Nuit de l'Info 2026 hackathon. Generic on purpose: no
auth, no database, no product features until the subject is known.

## Stack

Node.js >= 22 + TypeScript (strict), npm workspaces, Express 5 API, React 19 +
Vite frontend, Vitest (coverage with v8), ESLint 9 (flat config).

## Structure

- `apps/api`: Express server. In production it also serves the built frontend:
  ONE Node service, ONE URL.
  - `src/data.ts`: the single source of truth for content.
  - `src/render-text.ts`: plain-text renderer (80 columns), reads the same data.
  - `src/logger.ts`: request logger, in-memory error store, central error handler.
  - `src/app.ts`: `createApp()`: content negotiation on `/`, `/api/content`,
    `/api/logs`.
- `apps/web`: React + Vite app (fetches `/api/content`).
- `packages/shared`: shared types (`@app/shared`), types only, use `import type`.
- `features/`: one module per hackathon challenge, plugged into the main app.
- `docs/specs/`: one spec per feature, from `TEMPLATE.md`.

## Commands (from the repo root)

- `npm install`: install everything.
- `npm run dev`: API on :3000 and Vite on :5173 (proxies `/api`).
- `npm run build`: build web, then API.
- `npm start`: run the built server (serves web + API on `PORT`, default 3000).
- `npm test`: Vitest with coverage report (`coverage/`).
- `npm run lint` / `npm run typecheck`.

## Behaviour to preserve

- `GET /`: `Accept: text/html` gets the React app; anything else (curl) gets
  `text/plain; charset=utf-8`, wrapped at 80 columns, rendered from the same data.
- Errors go through the central handler and appear at `GET /api/logs`.

## Conventions

- Small commits; keep `main` green (lint, typecheck, test, build must pass).
- One branch per feature (`feature/<name>`), merged via PR.
- Update the shared types in `packages/shared` BEFORE changing API contracts.
- Write tests for new logic. Do not duplicate content: add it to the data module.
- No secrets in git: use `.env` (ignored) and keep `.env.example` current.
