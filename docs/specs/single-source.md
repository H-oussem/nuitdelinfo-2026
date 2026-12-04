# Spec: Single source for the museum content

Owner: Hedil · Branch: `feat/single-source` · Status: locked (plan only, not started)

Start condition: `feat/curl` and `feat/data-detective` are both merged into
`main`. Coordinate with Nour (Bug dans la matrice) before task 4, which touches
`apps/web/src/i18n/fr.ts` and `apps/web/src/data/`.

## Goal

The rooms, exhibits, labels and tour algorithm exist twice today:

- `apps/api/src/data.ts` is used by the API, curl and Data Detective.
- `apps/web/src/data/mockExhibits.ts` plus `museum.ts` is the web copy, bundled
  for offline use.

The two copies are identical except one thing. On `feat/data-detective`, the
`regard-webb` exhibit has an extra NASA source that the web copy lacks.

This feature moves them into `packages/shared` as **runtime code**. The API and
the web both import that one copy, and the duplicates are deleted. Parity holds
by construction, not by a test. The non-devs get one file and one format to
edit, guarded by a validation test.

## What blocks this today (checked on `main`, f6dbc21)

| Place | Today | Problem for runtime values |
| ----- | ----- | -------------------------- |
| `packages/shared/package.json` | `exports: { ".": { "types": "./src/index.ts" } }`, no build script | There is no JS entry. `node apps/api/dist/index.js` cannot load a value from it. |
| `packages/shared/tsconfig.json` | `moduleResolution: Bundler`, `noEmit` | It emits nothing. |
| `packages/shared/src/index.ts` header and `AGENTS.md` | "types only, use `import type`" | The rule must change. |
| `apps/api/package.json` | `@app/shared` is in `devDependencies` | The runtime stage (`npm ci --omit=dev`) would not link it. |
| `Dockerfile` runtime stage | copies only `apps/api/dist` and `apps/web/dist` | `packages/shared/dist` is missing, so the server crashes with `ERR_MODULE_NOT_FOUND` at start. |
| root `build` | web, then api | Shared must be built first. |
| `apps/api` `dev` and `demo:cache` (tsx) | resolve `@app/shared` through its `exports` | They need a path to the TS source. |
| `apps/web/vite.config.ts`, root `vitest.config.ts` | no alias | They need a path to the TS source. |
| CI | lint, typecheck, test and build; never starts the built server | A broken runtime stage would pass CI. |

The good news: shared already uses `.js` relative imports
(`export * from './verificateur.js'`). Those are valid NodeNext output with no
rewrite.

## Mechanism (decided)

1. **Two entries in `exports`**:
   ```json
   ".": { "source": "./src/index.ts", "types": "./src/index.ts", "default": "./dist/index.js" }
   ```
   Keep `types` on `src` exactly as today. Typecheck therefore sees the same
   program as it does now. The API's `tsc` build already compiles against
   `src/index.ts` without a `rootDir` error, so nothing new is introduced
   there. Node at runtime takes `default`, which is the built JS.
2. **Shared build**:
   - Add `packages/shared/tsconfig.build.json`: extends the base,
     `module`/`moduleResolution: NodeNext`, `rootDir: src`, `outDir: dist`,
     `noEmit: false`, and excludes `**/*.test.ts`.
   - Add the script `"build": "tsc -p tsconfig.build.json"`.
   - The root `build` becomes shared, then web, then api.
   - `dist` is already ignored by `.gitignore`/`.dockerignore`; check that
     `.gitignore` covers it.
3. **Dev and test read the source, never `dist`**:
   - `apps/web/vite.config.ts` and the root `vitest.config.ts` get
     `resolve.alias: { '@app/shared': <abs path>/packages/shared/src/index.ts }`.
     Vite and Vitest resolve the `.js` to `.ts` imports themselves.
   - The API `dev` and `demo:cache` scripts add `--conditions=source`. A
     matching `"source": "./src/index.ts"` condition is placed first in
     `exports`.
   - Fallback if tsx does not honour it: a `predev` script that runs the shared
     build.
4. **Move `@app/shared` to the API's `dependencies`**, and commit the updated
   `package-lock.json`. The web keeps it in `devDependencies`, because Vite
   bundles it.
5. **`Dockerfile` runtime stage**: add
   `COPY --from=build /app/packages/shared/dist packages/shared/dist`. Its
   `package.json` is already copied, and `npm ci --workspace apps/api` creates
   the symlink once it is a real dependency.
6. **CI smoke step** after `npm run build`:
   - start `node apps/api/dist/index.js` on a spare port;
   - `curl -fsS /api/exhibits` must contain `regard-webb`;
   - then run `docker build .`. This is the only check that catches step 5.

## Target files

New, in `packages/shared/src/museum/`:

| File | Content |
| ---- | ------- |
| `content.ts` | `ROOMS: Room[]` and `EXHIBITS: Exhibit[]`, data only. **The only file non-devs edit.** Start it from the `feat/data-detective` copy in `apps/api/src/data.ts` (the one with the NASA source). |
| `labels.ts` | `STATUS_LABELS`, `ORIGIN_LABELS`, `ROOM_BLURBS` (FR), moved from the API |
| `museum.ts` | Constants `TODAY_YEAR = 2026`, `TIMELINE_START = 2006`, `TIMELINE_END = 2046`. Functions: `isFutureMemory`, `getRooms`, `getRoom`, `getExhibits`, `getExhibit`, `getRoomExhibits`, `getTour(): Exhibit[]` (the algorithm, once), `getRoomSummaries`, `getEphemeral`. |
| `index.ts` | re-exports the three above |
| `content.test.ts` | the validation test (see "Non-dev content") |
| `museum.test.ts` | the data and algorithm tests moved from `apps/api/src/museum.test.ts`, plus the pure ones from `apps/web/src/data/museum.test.ts` |

Plus `packages/shared/tsconfig.build.json`, and in `packages/shared/src/index.ts`
the line `export * from './museum/index.js'`. Update its header comment too.

Changed:

| File | After |
| ---- | ----- |
| `apps/api/src/data.ts` | `getContent()` (unchanged) plus re-exports of the labels and getters from `@app/shared`. `getTour()` stays here as a thin map from the shared `Exhibit[]` to `TourEntry {id, room, year}`, so the API contract and every `../data.js` import (app, curl, enquete, museum-routes) stay unchanged. |
| `apps/api/src/museum.test.ts` | keeps only the HTTP tests (routes, `TourEntry` shape) |
| `apps/web/src/data/museum.ts` | same exported names as today, built on `@app/shared`. Only the UI helpers stay implemented here: `getTourStep`, `getNextRoom`, `getRoomSummary`, and `getEphemeralExhibits` as an alias of `getEphemeral`. Its 9 importers (ExhibitCard, ExhibitImage, RoomList, Timeline, EphemeralPage, ExhibitPage, QuizPage, RoomPage, routes.ts) do not change. |
| `apps/web/src/i18n/fr.ts` | `status`, `origins` and `roomBlurb` point to the shared labels. `en.ts` stays in the web, because only the web is bilingual. |
| `apps/web/src/traversee/quiz.test.ts` | imports from `../data/museum` (or `@app/shared`), not `mockExhibits` |
| `package.json`, `apps/api/package.json`, `package-lock.json`, `Dockerfile`, `.github/workflows/ci.yml`, `apps/web/vite.config.ts`, `vitest.config.ts` | the mechanism above |
| `AGENTS.md` | "`packages/shared`: shared types **and the museum content** (runtime, built to `dist`)". Remove "types only". Content changes go in `content.ts`. |
| `docs/STATUS.md` | the owner line, plus the announcement (shared file rule) |

Deleted: `apps/web/src/data/mockExhibits.ts`, and the data arrays and labels in
`apps/api/src/data.ts`.

New doc: `docs/CONTENU.md`. It is the non-devs' guide: the exhibit template,
the rules the test enforces, and how to submit.

## Migration (each commit green: lint, typecheck, test, build, smoke)

1. **Plumbing, with no data moved.**
   - Add the shared build, `exports`, the aliases, tsx conditions, the
     dependency move, the Dockerfile copy and the CI smoke step.
   - Move only `TODAY_YEAR`/`TIMELINE_*`/`isFutureMemory` to shared, and import
     them in the web from shared.
   - Proves the runtime path in dev, test, build, `npm start` and Docker before
     any content moves.
2. **Content in shared, with the duplicates still alive.**
   - Add `content.ts`, `labels.ts`, `museum.ts` and both tests.
   - Add a **temporary** `parity.test.ts`: the shared exports `toEqual` the API
     `data.ts` exports. The API copy is the one with NASA. Nothing imports the
     shared copy yet.
3. **API switch.**
   - `data.ts` becomes the thin re-export.
   - Move the data tests from `apps/api/src/museum.test.ts` to shared.
   - Delete `parity.test.ts`.
   - The curl, enquete and museum-routes tests must pass **unchanged**. That is
     the proof.
4. **Web switch.**
   - `museum.ts` becomes the wrapper.
   - `fr.ts` takes the labels from shared.
   - `quiz.test.ts` is updated.
   - Delete `mockExhibits.ts`.
   - Visible change: `/expo/regard-webb` now lists the NASA source. Tell Nour
     and the non-devs.
5. **Docs.** `AGENTS.md`, `docs/CONTENU.md`, `docs/STATUS.md`.

Merge as one PR with a merge commit. The steps above are its commits.

## Effects on other features

- **Getlink service worker:**
  - The content was already in the JS bundle (from `mockExhibits`). It stays
    in the JS bundle, and `injectManifest` precaches JS as before. No change
    to `sw.ts` or `globPatterns`.
  - A content edit changes the bundle hash. Visitors then get the existing
    "update available" prompt (`registerType: 'prompt'`), which is expected.
  - Check: run Gate A (offline reload) again after deploy.
- **Curl:**
  - Every curl file imports from `../data.js`, which keeps the same names and
    values.
  - `screens.test.ts`, `routes.test.ts` and the rest must pass with no edit;
    any diff is a bug in task 3.
  - The 80-column rule still applies to content: a new long title is wrapped by
    the renderer, so nothing changes.
- **Data Detective:**
  - The `regard-webb` sources are now the same everywhere. The API had NASA;
    the web gains it.
  - The scenarios in `enquete/scenarios.test.ts` pin those sources, so a
    non-dev edit to `regard-webb.sources` fails CI on purpose.
    `docs/CONTENU.md` says: "don't touch regard-webb sources without Hedil".
- **Vérificateur, task 8 (museum matching, C2/F1, not built):**
  - Whoever builds it calls `getExhibits()`: from `@app/shared` in the web, or
    from `../data.js` in the API. Never a third copy.
  - `evaluate(features, exhibits)` already takes the list as a parameter, so
    tests keep using fixtures.
  - Add one test that runs the demo examples against the **real** content and
    pins their verdicts. Then a content edit that flips a demo verdict fails
    CI instead of the jury demo.
- **Bug dans la matrice:**
  - Web-only, with no data change, so there is no conflict on `content.ts`.
  - The `salle-oubli` glitch card must **not** be added to `ROOMS`, because the
    validation test pins 5 rooms.
  - The ids the glitches rely on (`numerique` room, `interface-invisible`
    exhibit) are pinned in `content.test.ts`, so a content edit cannot break a
    glitch silently.

## Non-dev content (one file, one format, one test)

- **File:** `packages/shared/src/museum/content.ts`, and nothing else.
- **Format:** one object per exhibit, typed `Exhibit` (from
  `packages/shared/src/index.ts`). `docs/CONTENU.md` gives a filled-in template
  to copy:
  - `id` in kebab-case;
  - `room`, `year`;
  - `previous` and `next` (ids or `null`);
  - `title` and `text` as `{ fr, en }`;
  - `image` as `{ src: '/images/<file>', alt }` or `null`;
  - `status`, `origin`;
  - `sources` as `{ label, url, date, kind }[]`;
  - `witness`, `anomaly`, `author`.
- **Images:** go in `apps/web/public/images/`.
- **Submit:** edit on a branch (the GitHub web editor is fine) and open a PR.
  CI runs the test, and Hedil merges.
- **Validation test** (`content.test.ts`); every rule has a readable failure
  message:
  - ids are unique and kebab-case;
  - `previous`/`next` point to existing ids and are symmetric (A.next = B ⇔
    B.previous = A);
  - each room's `firstExhibit` exists and is in that room; there are exactly 5
    rooms, with the `RoomId` values;
  - `year` is an integer from 2006 to 2046;
  - `title.fr`, `title.en`, `text.fr` and `text.en` are non-empty, and the
    English is not identical to the French;
  - `documented` exhibits have at least one source; every source `url` starts
    with `http://` or `https://`, and `date` is `YYYY-MM-DD`;
  - `image.src` matches a file in `apps/web/public/images/`, and `alt` is
    non-empty;
  - pinned ids exist: `regard-webb`, `interface-invisible`, and every exhibit
    in the tour.

## Acceptance criteria

- [ ] `grep -r "mockExhibits" apps` returns nothing. `apps/api/src/data.ts`
      contains no exhibit literal.
- [ ] `/api/exhibits` and `/expo/regard-webb` list the same sources, NASA
      included.
- [ ] The curl, enquete and museum-routes tests pass with no edit to those
      test files.
- [ ] `npm run dev` works from a clean clone (no `packages/shared/dist`):
      hot-reloading a change in `content.ts` updates both the API and the web.
- [ ] CI runs the smoke step (built server, `/api/exhibits`) and
      `docker build .`, and both are green.
- [ ] On the deployed URL: `/api/exhibits` answers, the site works, and
      Gate A (offline) still passes.
- [ ] Adding a broken exhibit (a bad `next`, a missing `en`) fails CI with a
      clear message.
- [ ] `AGENTS.md`, `docs/CONTENU.md` and `docs/STATUS.md` are updated.

## Tasks (max 5)

- [ ] 1. Plumbing: the shared build and `exports`, root build order, the Vite
      and Vitest aliases, tsx conditions, the dependency move plus lockfile,
      the Dockerfile copy, the CI smoke step plus `docker build`, and the
      TIMELINE constants moved. Verify `npm start` and `docker run` locally.
      (est. 15 min)
- [ ] 2. Shared content, labels and algorithm, plus `content.test.ts` and
      `museum.test.ts`, plus the temporary parity test against the API.
      (est. 10 min)
- [ ] 3. API switch: `data.ts` becomes a re-export, the tests move, the parity
      test is deleted, and curl and enquete stay green untouched. (est. 5 min)
- [ ] 4. Web switch: the `museum.ts` wrapper, `fr.ts` labels, `quiz.test.ts`,
      and `mockExhibits.ts` deleted. Check `/expo/regard-webb` and offline.
      **After Nour confirms.** (est. 10 min)
- [ ] 5. Docs: `AGENTS.md`, `docs/CONTENU.md`, `docs/STATUS.md`. Merge, deploy,
      and run Gate A again. (est. 5 min)

## Risks

1. **Production crash that unit tests cannot see.**
   - Cause: the runtime stage lacks `packages/shared/dist`, or `@app/shared`
     stays a devDependency.
   - Mitigation: the CI smoke step plus `docker build`, a local `docker run`
     in task 1, and the deploy check before saying done.
2. **Dev or test resolves to a missing `dist`.**
   - Mitigation: the aliases and `--conditions=source`, the `predev` fallback,
     and the "clean clone" criterion.
3. **Late-night conflicts.**
   - Task 4 overlaps with Nour's files (`fr.ts`; `RoomList` through
     `data/museum`). Tasks 3 and 4 overlap with whatever Hedil still has open
     on `data.ts`.
   - Mitigation: start only after both of Hedil's branches are merged, and
     agree an order with Nour in `STATUS.md`.
4. **Freeze at 04:00.** A half-done migration is worse than the duplication.
   - Plan B, if it is not merged by **03:15**: drop the branch. Instead, add
     only a parity test, web `mockExhibits` `toEqual` API data, after copying
     the NASA source into the web copy. That is about 10 minutes.
5. **Content edits move the demo.**
   - A new exhibit can change tour order, room summaries, a Vérificateur
     verdict or a Data Detective count.
   - Mitigation: the pinned tests above. Content edits stop at the code freeze
     like code.

## Questions (max 3)

1. **Cut-off:** if `feat/curl` and `feat/data-detective` are not both merged
   by 02:45, do we go straight to Plan B? (Recommended: yes.)
2. **Order with Nour:** does task 4 wait for her Bug dans la matrice PR to
   merge? Or does she rebase onto it? (Recommended: task 4 waits. Tasks 1–3
   do not touch her files and can go first.)
3. **Who commits non-dev content:** do the non-devs open PRs themselves in the
   GitHub web editor, or send text to Hedil, who pastes it into `content.ts`?
   (Recommended: they open PRs, so CI validates and Hedil only merges.)
