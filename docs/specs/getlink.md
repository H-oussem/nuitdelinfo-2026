# Spec: La Traversée · Défi Getlink Eurotunnel « Mission sous la Manche »

Owner: Nour · Branch: `feat/getlink`, created from `main` **after**
`feat/museum-ui` is merged · Status: draft, build not started

Go/no-go: **01:00**. If the offline mode is not reliable on the deployed URL
by then, Getlink is dropped: the branch is not merged. There is no fake
offline mode.

## Goal

A family is crossing the Channel in the Shuttle: 35 minutes, a tunnel, a
border control, a shaky connection. "La Traversée" turns the museum into the
companion of that crossing. The museum keeps working without network, reacts
to each crossing event with a clear message, switches language at the British
control, and offers a family quiz built from the museum's exhibits.

It lives **inside** the museum, never as a separate app. Story link: the
tunnel is a passage through time, like the AI prompt that sent us to 2046.
Under the sea, our memories of the future flicker; the museum must hold them
even when the network is gone.

## Acceptance criteria (mapped to the jury criteria)

**Quality of the offline / degraded mode**

- [ ] After one online visit, with the network really cut (DevTools
      "Offline" and a phone in airplane mode, on the deployed https URL):
      reloading `/`, `/salles`, any room and any exhibit already visited
      works; `/traversee` and the quiz work; the banner says "Hors ligne".
- [ ] With a slow connection (DevTools "Slow 3G"), the banner says
      "Connexion lente" and pages still open from the cache.
- [ ] Features that need the server say so clearly instead of failing:
      the Vérificateur analysis shows "Hors ligne : la vérification reviendra
      avec le réseau." Nothing spins forever.
- [ ] A new deploy reaches visitors on their next visit (auto update), and
      never serves a broken mix of old HTML and new assets.

**Clarity of messages · speed of comprehension**

- [ ] A network banner on every page (connecté / lent / hors ligne), with the
      exact messages below, announced with `aria-live`.
- [ ] Each crossing event shows a message that says what happened and what
      changed, in the current language, within 1 second, and is added to the
      event log.

**Originality and playfulness · integration with the main subject**

- [ ] "Lancer la traversée" runs the 6 events in order (remous, tunnel, pause
      en famille, contrôle britannique, retour côté français, sortie) in about
      3 minutes (accelerated), with a progress bar and an event log. Real
      mode (35 minutes) is available.
- [ ] Each event has a visible effect: remous shakes the screen; tunnel turns
      the museum to "nuit totale"; pause opens the family quiz; contrôle
      britannique switches the whole museum UI to English; retour switches
      back to French; sortie restores everything and shows a summary.
- [ ] Texts tie each event to the museum's story (memories, time travel).

**Value of the family activity**

- [ ] A bilingual quiz of 10 questions generated from the museum's exhibits,
      fully offline, with feedback after each answer, a final badge and the
      best score kept in `localStorage` (failure-safe).

**Demo**

- [ ] A "Démo" panel triggers each event by hand and simulates "lent" and
      "hors ligne" (labelled "simulation"), so the jury sees everything in
      3 minutes.

**Always**

- [ ] Museum routes, the Vérificateur pages (`/verifier`, `/methode`,
      `/registre`) and the SPA fallback still work.
- [ ] `prefers-reduced-motion` respected (outline pulse instead of shaking),
      full keyboard access, AA contrast in tunnel mode, `<html lang>` follows
      the language.
- [ ] `npm run lint`, `typecheck`, `test`, `build` pass.

## Offline strategy

### Tooling

`vite-plugin-pwa` (v2, peer range includes Vite 7; we use Vite 7.3) with
Workbox, in `apps/web/vite.config.ts`. It generates `sw.js` and
`manifest.webmanifest` into `apps/web/dist`, which Express already serves as
static files (`express.static(webDist)`), so `/sw.js` is served from the
root and its scope covers the whole site. Nothing changes in `apps/api`.

### What is cached, and how

| What | Strategy | Why |
| ---- | -------- | --- |
| App shell: `index.html`, JS, CSS (hashed) | Precache (`globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}']`) | Opens offline; hashes make updates safe |
| Fonts (`@fontsource` woff2, bundled) | Precache | The design needs them offline |
| `public/images/*.svg`, icons | Precache | Small, used everywhere |
| Museum data | Bundled in the JS today (`mockExhibits.ts`), so already precached | Works offline for free |
| `GET /api/exhibits*`, `/api/rooms`, `/api/tour` (once the web reads them) | Runtime `StaleWhileRevalidate`, cache `musee-api`, max 50 entries | Visited exhibits and rooms stay available offline |
| `GET /api/verifier/exemples`, `/api/methode` | Runtime `StaleWhileRevalidate`, cache `verificateur-api` | The method page stays readable offline |
| `GET /api/registre` | Runtime `NetworkFirst`, 3 s timeout, fallback to cache | Prefer fresh, show the last copy offline |
| `POST /api/verifier` | Not cached (Workbox only caches GET) | The page shows the offline message instead |
| `/health`, `/api/logs` | Never cached (network only) | `/health` is the network probe |

Navigation: `navigateFallback: '/index.html'`, so any page opened offline gets
the app shell and React Router renders it. `navigateFallbackDenylist:
[/^\/api\//, /^\/health$/]`.

### Curl is never affected

A service worker only runs inside a browser that has registered it. `curl`
never registers or runs one, so the terminal routes (`/`, `/salles`,
`/verifier`…) always reach Express and get their plain text. Browsers still
get HTML for those paths, from the cache or the network, exactly as today.

### Update flow

- `registerType: 'autoUpdate'`, with Workbox `skipWaiting` and `clientsClaim`
  and `cleanupOutdatedCaches: true`.
- On a new deploy, the next visit installs the new worker, which activates
  at once; old precaches are deleted. A small notice "Le musée a été mis à
  jour" appears once (no forced reload in the middle of a page).
- Precache entries are revisioned by hash, so HTML and assets always come
  from the same build.
- Do not deploy during the jury demo.

### Manifest

`name: "Le Musée des Mémoires du Futur"`, `short_name: "Mémoires du Futur"`,
`lang: "fr"`, `start_url: "/"`, `display: "standalone"`,
`background_color: "#10100f"`, `theme_color: "#10100f"`, icons 192 and 512
PNG plus a maskable 512, generated from the museum's SVG mark with
`@vite-pwa/assets-generator` (or exported by hand). The icons are only needed
for install; offline works without them.

### How to test it for real

`vite preview` has no API, so test with the real server:

1. `npm run build && npm start`, then open `http://localhost:3000` in Chrome
   (a service worker is allowed on localhost without https).
2. DevTools → Application → Service workers: `sw.js` is "activated and
   running". Application → Cache storage: the precache and `musee-api`
   exist.
3. Visit the home page, `/salles`, one room, two exhibits, `/traversee`.
4. Network → "Offline". Reload each visited page, open an exhibit from the
   room page, play the quiz. Banner: "Hors ligne".
5. Network → "Slow 3G": banner "Connexion lente" within 15 s.
6. Repeat on the deployed https URL, then on a phone in airplane mode.
7. Unregister the worker (Application → Service workers → Unregister) and
   clear storage between runs when needed.

This checklist **is** the 01:00 go/no-go.

## Network banner

`useNetworkStatus()` returns `'online' | 'slow' | 'offline'` plus a
`simulated` flag.

- `offline`: `navigator.onLine === false`, or the probe fails or takes over
  5 s.
- `slow`: the probe answers but takes over **1.2 s**, or
  `navigator.connection.effectiveType` is `2g`/`slow-2g` where available.
- `online`: otherwise.
- Probe: `GET /health` with `cache: 'no-store'` and a 5 s `AbortSignal`, on
  load, on `online`/`offline` events, and every 15 s (every 5 s while not
  online).
- The demo panel can force `slow` or `offline`; the banner then adds
  "(simulation)".

The banner is a slim bar under the header on every page (inside `Layout`),
with an icon **and** text, never colour alone. It uses `role="status"` /
`aria-live="polite"`; the change to offline is announced once, not repeated.

| State | FR | EN |
| ----- | -- | -- |
| online | « Connecté · Le musée est à jour. » | "Online · The museum is up to date." |
| slow | « Connexion lente · Le musée utilise les souvenirs déjà enregistrés. » | "Slow connection · The museum is using the memories it has saved." |
| offline | « Hors ligne · Continuez la visite : les salles déjà vues et le quiz restent disponibles. » | "Offline · Keep visiting: the rooms you have seen and the quiz still work." |
| simulated | adds « (simulation) » | adds "(simulation)" |
| updated | « Le musée a été mis à jour. » | "The museum has been updated." |

When online, the bar is collapsed to a small pill; it expands when the state
changes.

## Event engine

### States

```
idle ─(Lancer)─► running ─► … each event at its time … ─► finished
                    │                                       │
                    └──────────(Arrêter)──────────► idle ◄──┘ (Recommencer)
```

`TraverseeState = { status: 'idle' | 'running' | 'finished'; speed: 'demo' |
'real'; startedAt: number | null; elapsedMs: number; fired: EventId[];
log: LogEntry[]; effects: { shaking: boolean; tunnel: boolean; lang:
'fr' | 'en' } }`.

A pure reducer `traverseeReducer(state, action)` with actions `start(speed,
now)`, `tick(now)`, `trigger(eventId, now)` (demo panel), `stop()`,
`reset()`. `tick` fires every event whose time has passed and is not in
`fired`, in order, so a sleeping tab catches up correctly. A 1 s interval in
the provider dispatches `tick`.

### Timeline

| Event | Real time | Demo time (≈ ×0.086) | Effect | Ends |
| ----- | --------- | -------------------- | ------ | ---- |
| départ | 0:00 | 0 s | Log only | — |
| 🌊 remous | 4:00 | 21 s | Screen shakes 0.6 s, 3 times | after 2 s |
| 🌑 tunnel | 8:00 | 41 s | Tunnel ambiance (nuit totale) | at sortie |
| 🎲 pause en famille | 14:00 | 72 s | Dialog: "Jouer au quiz" | when closed |
| 🇬🇧 contrôle britannique | 22:00 | 113 s | UI switches to English | at retour |
| 🇫🇷 retour côté français | 30:00 | 154 s | UI back to French | — |
| sortie | 35:00 | 180 s | Ambiance normal, summary | — |

Demo mode = 35 minutes compressed into 3 minutes (2,100 s → 180 s). The quiz
pause does **not** stop the clock; the quiz stays open across later events
(its language switches with the UI).

### Messages (shown as a toast + added to the log)

| Event | FR | EN |
| ----- | -- | -- |
| départ | « La traversée commence : 35 minutes sous la Manche… et vingt ans de souvenirs. » | "The crossing begins: 35 minutes under the Channel… and twenty years of memories." |
| remous | « 🌊 Remous ! Accrochez-vous : les souvenirs tanguent. » | "🌊 Rough water! Hold on: the memories are rocking." |
| tunnel | « 🌑 Entrée dans le tunnel. Les lumières baissent. Si le réseau disparaît, le musée continue. » | "🌑 Into the tunnel. The lights go down. If the network goes, the museum keeps going." |
| pause | « 🎲 Pause en famille ! Combien de souvenirs du futur avez-vous retenus ? » + button « Jouer au quiz » | "🎲 Family break! How many memories of the future do you remember?" + "Play the quiz" |
| contrôle britannique | « 🇬🇧 British border control. Le musée passe en anglais. » | "🇬🇧 British border control. The museum now speaks English." |
| retour | « 🇫🇷 Retour côté français. Le musée reparle français. » | "🇫🇷 Back on the French side. The museum speaks French again." |
| sortie | « Sortie du tunnel. Vous revenez en 2026 : à vous de construire la suite. » | "Out of the tunnel. You are back in 2026: the rest is yours to build." |

The emoji are decoration: every message also says the event in words.

### Effects

- **Shake**: a CSS animation on `<main>` (translate ±6 px, 0.6 s, 3 times).
  Under `prefers-reduced-motion: reduce`: no movement; a 2 px amber outline
  pulses twice and the message says « Remous » anyway.
- **Tunnel**: `data-ambiance="tunnel"` on `<html>` overrides the CSS
  variables: background `#050505`, surfaces `#121110`, lines `#3a3226`,
  decorative halos off, text kept at `#efe8d8` and amber `#e8c486`, so
  contrast stays AA (checked with a contrast tool on body text, muted text,
  badges and the banner). Optional passing-light stripe at the top, off under
  reduced motion. Because the museum is already dark, "nuit totale" must look
  clearly different (question 1).
- **Language**: `setLang('en' | 'fr')` on the language context; `<html
  lang>` updates.
- **Progress**: a compact "Traversée · 41 % · Tunnel" bar under the network
  banner on every page while running; the full progress bar and log are on
  `/traversee`.

The provider lives in `Layout`, so effects apply on every museum page and
survive navigation. The state is kept in `sessionStorage` (try/catch) so a
reload during the demo resumes at the right time.

## Pages and routes (apps/web)

| Route | Content |
| ----- | ------- |
| `/traversee` | Intro, "Lancer la traversée" (démo 3 min / réel 35 min), progress bar, event log, link to the quiz, demo panel (collapsed by default) |
| `/traversee/quiz` | The family quiz |

Plus a "La Traversée" link in the main navigation, and a short banner on the
home page. Browsers reach these routes through the SPA fallback (already on
`main`). `curl` gets the text 404 from the curl routes for these paths, which
is fine: La Traversée is a browser experience.

## i18n

- `apps/web/src/i18n/en.ts` with **exactly the same keys** as `fr.ts`,
  typed `export const en: Messages = { … }` where `type Messages = typeof fr`.
  Functions (counts, dates) are translated too; `formatDate` uses `en-GB`.
- `LanguageProvider` + `useT()` (returns `fr` or `en`) + `useLang()`.
  Components that import `fr` directly switch to `useT()`. Default French;
  the choice is kept in `localStorage` (try/catch).
- Exhibit content: `exhibit.title[lang]`, `exhibit.text[lang]` (both already
  exist in the data). Sources and witness transcripts stay as written.
- A FR / EN toggle in the header (buttons with `aria-pressed`), so the site is
  bilingual even outside the crossing.
- The Vérificateur pages stay French (they analyse French text); in English
  they show "This tool analyses French text." at the top.
- New strings for La Traversée, the banner and the quiz go in both files.

## Family quiz

- **Generator**: `generateQuiz(exhibits, rooms, lang, seed): Question[]`, a
  pure function. Question types, each built from the data:
  1. Year: « En quelle année… {titre} ? » → the right year + 3 other years from
     other exhibits (or ±4/±8 when there are too few).
  2. Room: « Dans quelle salle se trouve « {titre} » ? » → 4 room names.
  3. Time: « Ce souvenir est-il du passé ou du futur ? » → Passé (≤ 2026) /
     Futur (> 2026).
  4. Chain: « Quelle œuvre vient juste avant « {titre} » dans le fil du
     temps ? » → the `previous` exhibit + 3 others (only for exhibits with a
     `previous`).
  5. Status: « Ce souvenir est-il documenté ? » → Documenté / Projeté /
     Fiction / Non vérifié.
- It builds every possible question, shuffles them with a seeded random
  generator, and keeps 10 with no exhibit used more than twice. With the
  current 9 exhibits there are about 35 candidates. If the data ever gives
  fewer than 10, it repeats types, never fails.
- **Play**: one question at a time, big buttons (4 choices or 2), immediate
  feedback « Bravo ! » / « Presque : c'était {réponse} » with one sentence
  from the exhibit text, then "Question suivante". No timer.
- **Badge** at the end:
  - 0–4: « Apprenti·e du temps » / "Time apprentice"
  - 5–7: « Gardien·ne des souvenirs » / "Keeper of memories"
  - 8–10: « Mémoire du futur » / "Memory of the future"
- Best score in `localStorage` key `traversee.bestScore` (try/catch; private
  mode simply shows no best score). "Rejouer" uses a new seed.
- Fully offline: it reads the same data the museum uses (bundled today,
  runtime-cached later).

## Demo panel

On `/traversee`, a `<details>` « Panneau démo (jury) » with buttons:

- one per event (remous, tunnel, pause, contrôle britannique, retour,
  sortie), each calls `trigger(eventId)`;
- « Simuler : connexion lente », « Simuler : hors ligne », « Réseau réel »
  (simulation only changes the banner and adds "(simulation)"; the panel says
  « Pour tester le vrai mode hors ligne : mode avion ou DevTools → Offline »);
- « Réinitialiser la traversée ».

## Accessibility

- `prefers-reduced-motion`: no shake, no passing light; outline pulse instead.
- Keyboard: every control is a real button; the pause dialog is a `<dialog>`
  with focus moved inside and returned on close, `Escape` closes it.
- Toasts and banner: `role="status"`, polite; they never steal focus.
- Tunnel mode contrast checked to AA; no flashing (nothing faster than
  3 times per second).
- `<html lang>` follows the language; the language toggle has text labels.

## Tests (Vitest, pure logic, `apps/web/src/traversee/*.test.ts`)

1. **Schedule**: demo and real timelines have the 6 events in order, sortie at
   180 s / 2,100 s.
2. **Reducer**: `tick` fires events in order exactly once, catches up after a
   long gap, `trigger` fires one event, `stop` and `reset` work, effects
   (`shaking`, `tunnel`, `lang`) match each event.
3. **Network classifier**: probe time → state (1,199 ms online, 1,201 ms slow,
   timeout offline); simulation overrides.
4. **Quiz**: 10 questions for the current data and for random subsets; each
   has exactly one correct answer among unique choices; deterministic for a
   seed; both languages render; no exhibit used more than twice.
5. **i18n parity**: `en` has every key of `fr` and nothing else (deep keys,
   runtime test on top of the type).
6. **Storage**: best score read/write survive a throwing `localStorage`.

Manual: the offline checklist above, the 3-minute demo run, and a keyboard
only run.

## Reference: Hedil's prototype "Compagnon Shuttle"

The files (`app.js`, `sw.js`, `style.css`) are not on Houssem's machine, so
this spec could not read them. When Nour gets them, port only:

- the event engine (timings, order, messages) → `traverseeReducer` +
  provider;
- the network banner logic (probe and thresholds) → `useNetworkStatus`;
- the quiz engine (question flow, scoring) → the quiz page, with questions
  from `generateQuiz`;
- the demo panel → `DemoPanel`.

Do **not** port her hand-written `sw.js` (Workbox replaces it), nor the
tickets, checklist and notes features.

## Tasks for Nour (on `feat/getlink`)

1. **Offline, the go/no-go item** (35 min): `vite-plugin-pwa`, Workbox config
   as above, manifest and icons, update notice, Vérificateur offline message.
   *Done when* the offline checklist passes on localhost **and** on the
   deployed URL (Houssem deploys a preview), including a phone in airplane
   mode. Decide go/no-go at 01:00.
2. **Network banner** (20 min): `useNetworkStatus`, banner in `Layout`,
   messages FR/EN. *Done when* test 3 passes and the 3 states show for real
   (DevTools offline and Slow 3G).
3. **i18n** (30 min): `en.ts`, `LanguageProvider`, `useT`, header toggle,
   exhibit content by language. *Done when* test 5 passes and every museum
   page reads correctly in English.
4. **Event engine and /traversee** (30 min): reducer, provider in `Layout`,
   effects (shake, tunnel, language, pause dialog), toasts, progress, log,
   `sessionStorage`. *Done when* tests 1–2 pass and a 3-minute run shows all 6
   events.
5. **Family quiz** (25 min): `generateQuiz`, quiz page, badge, best score.
   *Done when* tests 4 and 6 pass and a full game works offline.
6. **Demo panel** (10 min). *Done when* every event and both simulations can
   be triggered by keyboard.
7. **Accessibility pass** (10 min): reduced motion, dialog focus, tunnel
   contrast check. *Done when* a keyboard-only run with reduced motion on
   completes the crossing and the quiz.
8. **Deploy check** (15 min): full demo on the deployed URL (online, then
   offline), `docs/STATUS.md` updated, PR opened (Houssem merges). *Done when*
   the 3-minute demo works on the deployed URL with the network cut halfway.

Total ≈ 2 h 55, over the 2 h budget; the cut list covers the gap.

## Cut list (cut in this order)

1. Install icons and the polished manifest (offline works without them).
2. The real-time (35 min) mode: keep only the 3-minute demo.
3. The compact progress bar on every page (keep it on `/traversee`).
4. The passing-light stripe in the tunnel.
5. Quiz types 4 (chain) and 5 (status): keep year, room and past/future.
6. The FR/EN toggle in the header (events still switch the language).
7. `sessionStorage` resume after a reload.

Never cut: real offline mode (or drop Getlink at 01:00), the network banner,
the 5 crossing events with their effects and messages, the 10-question
offline quiz, the demo panel, reduced motion.

## Risks

- **Offline not reliable by 01:00** → Getlink dropped; nothing half-working
  is merged.
- **The museum is already dark**, so the tunnel effect may look weak
  (question 1).
- **i18n touches many of Nour's files** (every component that imports `fr`):
  about 12 files; it is the biggest time risk after offline.
- **Stale service worker during the demo**: never deploy during the demo; use
  a fresh browser profile for the jury run.
- **Museum data moves to the API** (Hedil's `/api/*` work): if the web
  switches to fetching before the demo, the runtime cache must be in place
  first, or offline breaks for pages not yet visited.
- **Team load**: Nour also owns the museum UI merge, the switch to `/api`,
  the tour parity test and possibly the curl renderers (question 3).
