# Spec: Refonte visuelle (design de Nour)

Owner: Houssem (+ Claude) · Integration branch: `feat/ui-redesign` · Status: done (T0 + T1)

Source of truth: Nour's handoff (`design_handoff_musee_redesign/`: README,
prototype, `reference/`). When README and `reference/` disagree, `reference/`
wins.

## Goal

Replace the dark "candlelit archive" look with Nour's light Roman museum
design (marble, malachite green = past, violet = future), without breaking any
of the 6 challenges that already work on the live site.

## Time box (it is 05:30, deadline 08:01)

The handoff is several days of hi-fi work. We have about 1 h 45 of build time.
So the work is cut into tiers. Each tier is merged into `feat/ui-redesign`,
never straight into `main`.

| Tier | Content | Est. | Value for the jury |
| ---- | ------- | ---- | ------------------ |
| **T0** | Fonts, colour tokens, light palette on every page, header + « Espace jury » button, dentil divider, contrast pass | 45 min | The whole site switches to the new look at once |
| **T1** | Home: Hero (fading watch + ticket), Temple (5 columns + 2 statues), « Comment lire une œuvre » (stamps), Tree of 5 challenges, Hasards heureux, « Le temps presse » band | 60 min | Home page reads as the design; the jury reaches the 5 challenges in one click |
| **T2** (only if T1 is merged by 06:45) | Entrance portal, Voyage block with scroll animations, « Tous les fils » sticky timeline, time ruler + pilaster | 45+ min | Wow effect |
| **Out tonight** | Full Room / Exhibit restyle beyond tokens, relic images (not provided yet), mobile tree/timeline variants | — | — |

**Go / no-go:** if `feat/ui-redesign` is not verified by **07:00**, we do not
merge it. The current design stays live (it is fully working and reviewed).
At 07:30 we restart the service for a clean registre, as planned.

## Decisions (05:40, override the tiers above where they differ)

- **T2 is out tonight**: no entrance portal, no scroll animations, no sticky
  timeline, no time ruler, no pilaster.
- **T1 order**: (1) ChallengeTree (the curl leaf shows the `curl` command with
  a copy button), (2) Hero, (3) Temple, (4) « Comment lire une œuvre »,
  (5) Hasards heureux, (6) « Le temps presse » band. T1 stops wherever it is
  at **06:40**.
- **No Samothrace download**: a drawn SVG or a styled placeholder instead.
- **Checkpoint 06:30**: T0 verified on a local production build, or stop and
  merge nothing.
- **Go / no-go 07:00** for the merge into `main`. After a merge, check the
  live site; if anything is broken, `git revert -m 1 <merge>` at once.
- Do not touch `apps/api`, `packages/shared`, `VerifierPage.tsx`, the matrice
  glitch logic or the Traversée engine.

## Decisions (06:20, Houssem: « conform to Nour's design »)

- **T2 is back in**: entrance portal (key + doors, 3.15 s; « Entrer
  directement », Escape and reduced motion fade it in 0.45 s), time ruler +
  pilaster (≥ 900 px), Voyage block (#comprendre) and the scroll replays
  (thread, cards, typed prompt, tree growth, leaf bloom, stamps), « Tous les
  fils » sticky timeline (#fils, 300vh ≥ 900 px; on a phone every year is
  shown and the board scrolls sideways).
- The portal shows only on `/` without a hash: a deep link (`/verifier`,
  `/#defis` from the jury button) goes straight in.
- The header keeps the real routes (Plan du musée, La Traversée, Le
  Vérificateur) so `/salles` and the challenges stay one click away.

## What must not break (checked before the merge)

1. **Bug dans la matrice (3 anomalies).** They live in the UI:
   - `/salles` shows the closed 6th room « Oubli » (`RoomList.tsx`). The new
     home temple shows 5 columns, which is fine, but **`/salles` and its
     closed room must stay**, and the header must still reach it.
   - The « scellées le 4 décembre 2047 » stamp on `/salle/numerique`
     (`RoomPage.tsx`) must stay visible after the restyle.
   - The 3:07 line in the Traversée log (`TraverseePage.tsx`): untouched.
   - The footer « Signaler une anomalie » (`CarnetFooter` in `Layout.tsx`)
     must stay in the new footer.
2. **Traversée ambiances.** `html[data-ambiance='jour' | 'tunnel']` override
   the CSS variables. With a light default palette, `jour` must still look
   different and `tunnel` must stay dark and readable.
3. **curl.** No change in `apps/api`. curl output stays identical.
4. **Offline / service worker.** New fonts and images are precached
   (`globPatterns` includes jpg/woff2). Keep images small (≤ 150 KB each) so
   the offline cache stays fast.
5. **FR / EN.** `en.ts` is `typeof fr`: every new French string needs its
   English twin, or typecheck fails.
6. **Accessibility** (concept rule): AA contrast, keyboard, `aria-hidden` on
   decoration, `prefers-reduced-motion` turns every animation off.
7. **Phone.** The time ruler (64 px) + pilaster (80 px) would eat 144 px of a
   375 px screen: both are hidden below 900 px, and the scrollbar is only
   hidden when the ruler is shown.
8. **Freebuff's `fix/verifier-mobile`** touches `VerifierPage.tsx` only. The
   redesign must not edit that file (it gets restyled through the tokens).

## Decisions to confirm with the human

- **Entrance portal (T2):** only on `/`, never on deep links (the jury opens
  `/verifier` etc. straight from the submission). « Entrer directement » is
  the first focus, Escape skips, reduced motion = 0.45 s fade.
- **Samothrace photo:** downloading it from Wikimedia needs Houssem's OK
  (file, source and size are stated before downloading), then it is resized
  to ≤ 150 KB.
- **`docs/CONCEPT.md` Visual direction** is replaced (AGENTS.md rule), in its
  own commit, before any UI code.

## Acceptance criteria

- [x] Every page uses the new palette and fonts; no dark-theme leftovers.
- [x] Home shows the T1 sections in README §6 order, with the texts from the
      prototype, in `fr.ts` + `en.ts`.
- [x] The 5 challenge leaves link to `/verifier`, `/traversee`,
      `/expo/regard-webb/enquete` and `/carnet`; the curl leaf shows the
      `curl` command with a copy button (`/aide` has no browser page).
- [x] The 3 matrix anomalies can still be found and reported, 3 / 3.
- [x] Traversée: `jour` and `tunnel` ambiances still visible; quiz works.
- [ ] Offline: home, rooms and 3 unopened exhibits load with the network cut.
      (Precache checked in the built `sw.js`: new fonts + statue image, about
      1 MB. Checked on the live site after the merge.)
- [x] 375 px: no horizontal scroll; header fits.
- [x] Keyboard-only path through home works; reduced motion = no animation.
- [x] curl check 11 / 11 unchanged.
- [x] Tests for new pure logic (year → position, period label « 2020 » vs
      « 2020 → 2035 », leaf layout); lint, typecheck, test, build pass.

## Tasks

Each task is a small branch `feat/ui-<block>` merged into `feat/ui-redesign`.

- [ ] 0. Copy the handoff into the repo (`design_handoff_musee_redesign/`),
      commit. Update `docs/CONCEPT.md` Visual direction, separate commit. (5 min)
- [ ] 1. `feat/ui-tokens`: add `@fontsource/young-serif`, `hanken-grotesk`,
      `caveat` (one commit, lockfile included); new `:root` tokens
      (README §3); replace the 43 hard-coded dark hex values; retune
      `jour` / `tunnel`; check contrast on every page. (30 min)
- [ ] 2. `feat/ui-chrome`: header (brand, nav, « Espace jury » button),
      `DentilDivider`, footer keeping `CarnetFooter`. (15 min)
- [ ] 3. `feat/ui-home`: one file per section under `apps/web/src/home/`
      with its own CSS file, so two people can work in parallel without
      touching the same file: `Hero`, `Temple`, `HowToRead`, `ChallengeTree`,
      `Ephemeral`, `TimePressesBand`. Data only through `data/museum.ts`. (60 min)
- [ ] 4. (T2) `EntrancePortal`, `Voyage`, `ThreadsTimeline`, `TimeRuler`,
      `Pilaster`, with `useInView` / `useScrollProgress` hooks. (45+ min)
- [ ] 5. Verify (checklist above) on a local production build
      (`npm run build && npm start`) in the browser, desktop + 375 px. (15 min)
- [ ] 6. One PR `feat/ui-redesign` → `main`, merge commit. If anything is
      wrong on the live site: `git revert -m 1 <merge>` puts the old design
      back in one step. Update `docs/STATUS.md`. (10 min)

## API contracts

None. `apps/api` and `packages/shared` are not touched.

## Integration point

- `apps/web/src/components/Layout.tsx` (header, footer, chrome).
- `apps/web/src/pages/HomePage.tsx` renders the new `home/*` sections.
- `apps/web/src/styles.css` (tokens) + one CSS file per home section.
- Images in `apps/web/public/images/`.
