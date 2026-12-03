# Status board

Update this file before and after every piece of work (see "Team collaboration"
in `AGENTS.md`). Status: todo | in progress | blocked | done.

| Feature | Owner | Branch | Status | Next step | Notes |
| ------- | ----- | ------ | ------ | --------- | ----- |
| Skeleton (API + web + deploy) | Houssem | main | done | Wait for the challenge subject | Deployed on Northflank |
| Museum UI | Nour | feat/museum-ui | in progress | Review and merge the PR; then replace `apps/web/src/data/museum.ts` internals with API calls (rooms/exhibits endpoints, to agree with Houssem) | Spec: `docs/specs/museum-ui.md`. UI complete on mock data (5 rooms, 9-step tour). Does not touch `apps/api`. **Blocked for "done"** by the SPA fallback, see below |

## Blockers

| Feature | Blocker | Owner of the fix |
| ------- | ------- | ---------------- |
| Museum UI | Deep links (`/salles`, `/salle/numerique`, `/expo/le-nuage`, `/ephemere`, `/visite/fin`) return 404 with `npm run build && npm start`: `apps/api/src/app.ts` only serves `index.html` for `GET /`. Needs an SPA fallback after the API routes and before the `/api` 404 (any non-`/api` `GET` accepting `text/html` gets `index.html`). Works in `npm run dev`. | Houssem (`apps/api`) |

## Shared contract changes

Log every change to shared files (`packages/shared`, API routes index, data
module, `AGENTS.md`, CI config), newest first.

| Date | Who | Change |
| ---- | --- | ------ |
| 2026-12-03 | Nour | `apps/web` now depends on `react-router-dom` and `@fontsource/*` (lockfile updated) |
| 2026-12-03 | Nour | Museum types added: `RoomId`, `Status`, `Origin`, `Exhibit`, `Room` (existing types unchanged) |
| 2026-12-02 | Houssem | Initial contracts: `Content`, `LogEntry` |
