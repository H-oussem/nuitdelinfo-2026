# Status board

Update this file before and after every piece of work (see "Team collaboration"
in `AGENTS.md`). Status: todo | in progress | blocked | done.

| Feature | Owner | Branch | Status | Next step | Notes |
| ------- | ----- | ------ | ------ | --------- | ----- |
| Skeleton (API + web + deploy) | Houssem | main | done | Wait for the challenge subject | Deployed on Northflank |
| Museum UI | Nour | feat/museum-ui | in progress | Verify SPA fallback, wire Vérificateur pages, open PR to main | Spec: `docs/specs/museum-ui.md`. Roman-futurist UI uses mock data (5 rooms, 9-step tour). Does not touch `apps/api`. |
| La Traversée (Getlink) | Nour | feat/getlink | in progress | Run Gate B on the deployed URL, then open the PR | Phases 3–4 complete; Phase 6 English translation of `en.ts` done (non-dev review pending). Quiz, demo controls, offline behavior, dialog focus, reduced motion and day/tunnel contrast verified locally. |
| Le Vérificateur (Info ou intox) | Houssem | `feat/verificateur` | in progress | Wire the 3 route lines + nav link after `feat/museum-ui` is merged, move `strings.ts` into `i18n/fr.ts` | MVP tasks 0a–6 done on the branch (135 tests, lint/typecheck/test/build green); extensions 7–12 not started; never pushed |

## Shared contract changes

Log every change to shared files (`packages/shared`, API routes index, data
module, `AGENTS.md`, CI config), newest first.

| Date | Who | Change |
| ---- | --- | ------ |
| 2026-12-03 | Houssem | `MethodInfo.thresholds` typed as `Thresholds` (was `unknown` in the spec snippet) |
| 2026-12-03 | Houssem | `packages/shared/src/verificateur.ts` (re-exported from `index.ts`): `Mode`, `Level`, `AnalysisStatus`, `RuleCategory`, `RuleHit`, `Verdict`, `RuleDefinition`, `Thresholds`, `MethodInfo`, `AiClaim`, `AiAssistance`, `Analysis`, `RegistreEntry`, `DemoExample` |
| 2026-12-03 | Houssem | Cherry-picked Nour's museum types from `feat/museum-ui` (`a75a345` → `e386190`): `RoomId`, `Status`, `Origin`, `Exhibit`, `Room` |
| 2026-12-03 | Houssem | API: SPA fallback in `createApp` for non-`/api` GET pages requested with `Accept: text/html` |
| 2026-12-03 | Nour | `apps/web` now depends on `react-router-dom` and `@fontsource/*` (lockfile updated) |
| 2026-12-03 | Nour | Museum types added: `RoomId`, `Status`, `Origin`, `Exhibit`, `Room` (existing types unchanged) |
| 2026-12-02 | Houssem | Initial contracts: `Content`, `LogEntry` |
