# Status board

Update this file before and after every piece of work (see "Team collaboration"
in `AGENTS.md`). Status: todo | in progress | blocked | done.

| Feature | Owner | Branch | Status | Next step | Notes |
| ------- | ----- | ------ | ------ | --------- | ----- |
| Skeleton (API + web + deploy) | Houssem | main | done | Wait for the challenge subject | Deployed on Northflank |
| Le Vérificateur (Info ou intox) | Houssem | `feat/verificateur` | in progress | MVP tasks 1–6, then hand the route lines to App.tsx | Spec locked; no extension (7–12) yet |

## Shared contract changes

Log every change to shared files (`packages/shared`, API routes index, data
module, `AGENTS.md`, CI config), newest first.

| Date | Who | Change |
| ---- | --- | ------ |
| 2026-12-03 | Houssem | `packages/shared/src/verificateur.ts` (re-exported from `index.ts`): `Mode`, `Level`, `AnalysisStatus`, `RuleCategory`, `RuleHit`, `Verdict`, `RuleDefinition`, `Thresholds`, `MethodInfo`, `AiClaim`, `AiAssistance`, `Analysis`, `RegistreEntry`, `DemoExample` |
| 2026-12-03 | Houssem | Cherry-picked Nour's museum types from `feat/museum-ui` (`a75a345` → `e386190`): `RoomId`, `Status`, `Origin`, `Exhibit`, `Room` |
| 2026-12-03 | Houssem | API: SPA fallback in `createApp` for non-`/api` GET pages requested with `Accept: text/html` |
| 2026-12-02 | Houssem | Initial contracts: `Content`, `LogEntry` |
