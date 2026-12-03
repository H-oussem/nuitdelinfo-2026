# Status board

Update this file before and after every piece of work (see "Team collaboration"
in `AGENTS.md`). Status: todo | in progress | blocked | done.

| Feature | Owner | Branch | Status | Next step | Notes |
| ------- | ----- | ------ | ------ | --------- | ----- |
| Skeleton (API + web + deploy) | Houssem | main | done | Wait for the challenge subject | Deployed on Northflank |
| Museum UI | Nour | feat/museum-ui | in progress | Verify SPA fallback, wire Vérificateur pages, open PR to main | Spec: `docs/specs/museum-ui.md`. Roman-futurist UI uses mock data (5 rooms, 9-step tour). Does not touch `apps/api`. |
| Le Vérificateur (Info ou intox) | Houssem | `feat/verificateur-ext` | in progress | Task 9 (AI assistance), then task 10 (demo cache); 7–8 now owned by someone else | MVP merged to `main` (PR #2). Main merged into the extension branch: `strings.ts` deleted, registre strings moved into `fr.verificateur.registre`. Task 11 done and wired: in-memory registre, `/api/registre`, `/registre` text + `RegistrePage.tsx`, `registrePath`, App route, link from `/verifier`, admin DELETE. Offline + encoding: the web always tries its 10 s fetch and shows the network notice with « Réessayer » (same text resent); `POST /verifier` reads body bytes and falls back to windows-1252 when they are not UTF-8 (as Git Bash sends it) — 170 tests, lint/typecheck/test/build green; never pushed |

## Shared contract changes

Log every change to shared files (`packages/shared`, API routes index, data
module, `AGENTS.md`, CI config), newest first.

| Date | Who | Change |
| ---- | --- | ------ |
| 2026-12-03 | Houssem | Extension endpoints `GET /api/registre`, `DELETE /api/registre`, `GET /registre` (text) and web `RegistrePage.tsx`; no shared type changed (`RegistreEntry` reused as-is), `ClaimStore` stays inside `apps/api` |
| 2026-12-03 | Houssem | `MethodInfo.thresholds` typed as `Thresholds` (was `unknown` in the spec snippet) |
| 2026-12-03 | Houssem | `packages/shared/src/verificateur.ts` (re-exported from `index.ts`): `Mode`, `Level`, `AnalysisStatus`, `RuleCategory`, `RuleHit`, `Verdict`, `RuleDefinition`, `Thresholds`, `MethodInfo`, `AiClaim`, `AiAssistance`, `Analysis`, `RegistreEntry`, `DemoExample` |
| 2026-12-03 | Houssem | Cherry-picked Nour's museum types from `feat/museum-ui` (`a75a345` → `e386190`): `RoomId`, `Status`, `Origin`, `Exhibit`, `Room` |
| 2026-12-03 | Houssem | API: SPA fallback in `createApp` for non-`/api` GET pages requested with `Accept: text/html` |
| 2026-12-03 | Nour | `apps/web` now depends on `react-router-dom` and `@fontsource/*` (lockfile updated) |
| 2026-12-03 | Nour | Museum types added: `RoomId`, `Status`, `Origin`, `Exhibit`, `Room` (existing types unchanged) |
| 2026-12-02 | Houssem | Initial contracts: `Content`, `LogEntry` |
