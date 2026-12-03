# Status board

Update this file before and after every piece of work (see "Team collaboration"
in `AGENTS.md`). Status: todo | in progress | blocked | done.

| Feature | Owner | Branch | Status | Next step | Notes |
| ------- | ----- | ------ | ------ | --------- | ----- |
| Skeleton (API + web + deploy) | Houssem | main | done | Wait for the challenge subject | Deployed on Northflank |
| Museum UI | Nour | feat/museum-ui | in progress | Shared types, then data layer and pages | Spec: `docs/specs/museum-ui.md`. Does not touch `apps/api` |

## Shared contract changes

Log every change to shared files (`packages/shared`, API routes index, data
module, `AGENTS.md`, CI config), newest first.

| Date | Who | Change |
| ---- | --- | ------ |
| 2026-12-03 | Nour | Museum types added: `RoomId`, `Status`, `Origin`, `Exhibit`, `Room` (existing types unchanged) |
| 2026-12-02 | Houssem | Initial contracts: `Content`, `LogEntry` |
