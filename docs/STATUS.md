# Status board

Update this file before and after every piece of work (see "Team collaboration"
in `AGENTS.md`). Status: todo | in progress | blocked | done.

| Feature | Owner | Branch | Status | Next step | Notes |
| ------- | ----- | ------ | ------ | --------- | ----- |
| Skeleton (API + web + deploy) | Houssem | main | done | Wait for the challenge subject | Deployed on Northflank |
| Museum UI | Nour | feat/museum-ui | in progress | Verify SPA fallback, wire Vérificateur pages, open PR to main | Spec: `docs/specs/museum-ui.md`. Roman-futurist UI uses mock data (5 rooms, 9-step tour). Does not touch `apps/api`. |
| Le Vérificateur (Info ou intox) | Houssem | `feat/verificateur` | in progress | Wire the 3 route lines + nav link after `feat/museum-ui` is merged, move `strings.ts` into `i18n/fr.ts` | MVP tasks 0a–6 done on the branch (135 tests, lint/typecheck/test/build green); extensions 7–12 not started; never pushed |
| curl-moi ça + museum data | Hedil | `feat/curl` | in progress | Task 4 (Level 3) once the registre is on `main`; then deployed check (task 7) with Houssem | Museum data + `/api/rooms`, `/api/exhibits`, `/api/tour` done; curl tasks 1–3, 5, 6 done; PR open, do not merge before the registre and `PUBLIC_URL` on Northflank |
| Data Detective (enquête sur `regard-webb`) | Hedil | `feat/data-detective` | in progress | Tasks 1–5 and docs done locally (not pushed). Next: Houssem deploys the branch for the deployed check (task 6); PR only after `feat/curl` is merged | Built on `feat/curl`, with `origin/main` merged in early (Nour's web is not on `feat/curl`). Spec `docs/specs/data-detective.md` (locked v2, on `main`). E-mail/phone masks are inlined in `apps/api/src/enquete/clean.ts` until the registre is on `main` (TODO there) |

## curl-moi ça: dependency check (task 1)

- [ ] Deployed URL known and at most 45 characters (`https://` included). Asked of Houssem; not written in the repo yet.
- [x] `data.ts` holds rooms, exhibits, labels and room blurbs (copied from `feat/museum-ui`).
- [x] `getTour()`, `GET /api/tour`, `getRoomSummaries()` exist, with tests.
- [ ] `MemoryClaimStore`, curl `POST /verifier` storing a claim, text `/registre`, `GET /api/registre`, browser `/registre` page: not on `main` yet (Vérificateur task 11).
- [x] `POST /verifier` (verdict only), `GET /methode` exist on `main`.

## Shared contract changes

Log every change to shared files (`packages/shared`, API routes index, data
module, `AGENTS.md`, CI config), newest first.

| Date | Who | Change |
| ---- | --- | ------ |
| 2026-12-04 | Hedil | New optional env var `ADMIN_TOKEN` (in `.env.example`): enables `DELETE /api/enquete/decisions` (header `Authorization: Bearer <token>`, 204 and the journal emptied; 401 wrong token; 404 when unset; 10 attempts a minute per IP). Not needed for the demo |
| 2026-12-04 | Hedil | `apps/api/src/curl/**`: new text screen `GET /expo/:id/enquete` (`renderEnquete`, only for exhibits with an enquête, else the usual text 404); `/expo/regard-webb` and `/aide` gain the command `curl -s {site}/expo/regard-webb/enquete`. `registerEnqueteRoutes` shares its store through `app.locals.enqueteStore` |
| 2026-12-04 | Hedil | `apps/api/src/curl/**`: `/aide` gains a « DATA DETECTIVE » section (`renderAide` takes an optional 4th argument) with the address `/expo/regard-webb/enquete`. No existing command changed |
| 2026-12-04 | Hedil | `apps/api/src/index.ts`: one line, `registerEnqueteRoutes(app)`. New routes (live): `GET /api/enquete/:id`, `GET /api/enquete/:id/decisions`, `POST /api/enquete/:id/decision` (10 per minute per IP; decisions kept in memory, 500 at most) |
| 2026-12-04 | Hedil | `apps/api/src/data.ts`: second source on `regard-webb` (NASA, `https://science.nasa.gov/mission/webb/`, kind « agence spatiale »). Nour adds the same entry to `apps/web/src/data/mockExhibits.ts` (wiring commit) |
| 2026-12-04 | Hedil | `packages/shared/src/enquete.ts` (re-exported from `index.ts`): `EvidenceLevel`, `ScenarioId`, `DecisionChoice`, `EvidenceRow`, `EvidenceResult`, `EnqueteScenario`, `Enquete`, `EnqueteDecision`; no existing type changed. Routes to come: `GET /api/enquete/:id`, `GET /api/enquete/:id/decisions`, `POST /api/enquete/:id/decision` |
| 2026-12-03 | Hedil | `apps/api/src/data.ts`: museum rooms, exhibits, `STATUS_LABELS`, `ORIGIN_LABELS`, `ROOM_BLURBS` (copied from `feat/museum-ui`) and `getRooms/getExhibits/getExhibit/getTour/getRoomSummaries/getEphemeral`; `apps/api/src/index.ts` registers `registerMuseumRoutes` |
| 2026-12-03 | Hedil | `packages/shared`: added `TourEntry` (`id`, `room`, `year`) and `RoomSummary` (`Room` + `count`, `firstYear`, `lastYear`); no existing type changed. New routes: `GET /api/rooms`, `/api/exhibits`, `/api/exhibits/:id`, `/api/tour` |
| 2026-12-03 | Houssem | `MethodInfo.thresholds` typed as `Thresholds` (was `unknown` in the spec snippet) |
| 2026-12-03 | Houssem | `packages/shared/src/verificateur.ts` (re-exported from `index.ts`): `Mode`, `Level`, `AnalysisStatus`, `RuleCategory`, `RuleHit`, `Verdict`, `RuleDefinition`, `Thresholds`, `MethodInfo`, `AiClaim`, `AiAssistance`, `Analysis`, `RegistreEntry`, `DemoExample` |
| 2026-12-03 | Houssem | Cherry-picked Nour's museum types from `feat/museum-ui` (`a75a345` → `e386190`): `RoomId`, `Status`, `Origin`, `Exhibit`, `Room` |
| 2026-12-03 | Houssem | API: SPA fallback in `createApp` for non-`/api` GET pages requested with `Accept: text/html` |
| 2026-12-03 | Nour | `apps/web` now depends on `react-router-dom` and `@fontsource/*` (lockfile updated) |
| 2026-12-03 | Nour | Museum types added: `RoomId`, `Status`, `Origin`, `Exhibit`, `Room` (existing types unchanged) |
| 2026-12-02 | Houssem | Initial contracts: `Content`, `LogEntry` |
