# Spec: curl-moi ça · le musée dans un terminal

Owner: Houssem · Branch: `feat/verificateur` (spec only; build on
`feat/curl` after the Vérificateur MVP) · Status: draft, build not started

## Goal

The jury never opens a browser. `curl -sL --max-time 10 https://{site}` must
give a real visit of "Le Musée des Mémoires du Futur": the story, the rooms,
the timelines with fading memories of the future, each exhibit, the guided
tour, and one action that changes state (Le Vérificateur) whose effect shows up
in the terminal and in the browser. Same application, same URL, same data as
the web site: only the rendering changes.

`{site}` in this file means the production base URL. It is never written as
`<site>` in the product, because angle brackets would look like an HTML tag.

## Acceptance criteria (mapped to the challenge levels)

**Level 1 · Accueil (eliminatory)**

- [ ] `curl -sL --max-time 10 https://{site}` returns `text/plain;
      charset=utf-8` with the app name, its purpose in exactly 3 lines, and
      the list of available commands, copy-pasteable with the real URL.
- [ ] No HTML tag in the body (regex test), no line over 80 visible columns.
- [ ] A browser at the same URL still gets the React app.

**Level 2 · Parcours (6 pts)**

- [ ] At least 3 screens reachable by path, each with real content:
      `/salles`, `/salle/:room`, `/expo/:id`, plus `/visite`, `/ephemere`,
      `/aide`.
- [ ] Every screen ends with a "Commandes" footer of next steps; every
      command in every footer works (tested).
- [ ] `/expo/:id` shows "← D'où ça vient" and "Où ça mène →" as commands, so
      the whole chain and the whole tour can be followed in the terminal.
- [ ] Unknown paths, rooms and exhibits give a text 404 (status 404) with
      the command list.

**Level 3 · Interaction (6 pts)**

- [ ] `curl -s -d "texte=..." https://{site}/verifier` (or
      `--data-urlencode`) runs Le Vérificateur and stores a pending claim.
- [ ] That claim then appears on `curl -s https://{site}/registre` **and**
      on `https://{site}/registre` in a browser (tested through
      `/api/registre`).

**Level 4 · Panache (6 pts)**

- [ ] One consistent ANSI palette, box-drawing frames and tables, a large
      ASCII museum facade (a Roman temple, matching the web's Roman-futurist
      direction), a small ASCII "plan du musée", a progress bar on exhibits.
- [ ] Future exhibits are rendered faint, with a non-colour cue too (○ marker,
      ┆ connector, "≈ souvenir du futur"), because those memories are fading.
- [ ] Status badges are coloured **and** carry their text: `[ Documenté ]`,
      `[ Projeté ]`, `[ Fiction ]`, `[ Non vérifié ]`.
- [ ] `?nocolor=1` on any path removes every ANSI code.
- [ ] No animation (the jury first reads a recording where only colours
      render).

**Link with the national subject (2 pts)**

- [ ] The root screen and `/aide` state in one line how the terminal visit
      serves the museum's purpose (inspire people to build the future, and
      learn to doubt the "souvenirs" with Le Vérificateur). Exact wording
      depends on the national subject (question 2).

**Always**

- [ ] Every response well under 10 s (no AI on any text route; target
      < 300 ms server time).
- [ ] UTF-8, NFC, no emoji, no wide characters, no tabs.
- [ ] Every renderer is a pure function (data in, string out), unit-tested.
- [ ] `npm run lint`, `typecheck`, `test`, `build` pass; checked on the
      deployed URL with the real `curl` (`curl.exe` on Windows) from another
      network.

## Negotiation

One helper, `wantsText(req)`, used by every route below:

1. `?format=texte` → text (handy to check a screen in a browser).
2. User-Agent starts with `curl/`, `Wget/`, `HTTPie/` or `xh/` → text, even
   if `Accept` contains `text/html`.
3. `req.accepts(['text/plain', 'text/html']) === 'text/html'` → HTML.
4. Otherwise → text.

Text responses: `Content-Type: text/plain; charset=utf-8`,
`Vary: Accept, User-Agent`, `Cache-Control: no-store` on `/registre`.

Colour: on by default; off with `?nocolor=1`. (The `NO_COLOR` convention is
an environment variable on the client side, which curl does not send to the
server, so `?nocolor=1` is the only cheap way. `/aide` says so.)

Base URL for the commands: `PUBLIC_URL` env if set, otherwise
`${req.protocol}://${req.get('host')}` (`trust proxy` is already on, so this
is `https` behind Northflank).

### Route table

| Path | Method | Text (curl) | HTML (browser) |
| ---- | ------ | ----------- | -------------- |
| `/` | GET | Home screen | React app (unchanged) |
| `/salles` | GET | Rooms table | React (Nour's route) |
| `/salle/:room` | GET | Room timeline; unknown room → text 404 | React |
| `/expo/:id` | GET | Exhibit; unknown id → text 404 | React |
| `/visite` | GET | Guided tour list | 302 → `/expo/{first tour step}` (no web route; Nour's files untouched) |
| `/ephemere` | GET | "Les hasards heureux" | React |
| `/aide` | GET | All commands and tips | 302 → `/` |
| `/verifier` | GET | Usage + the 4 demo commands (Vérificateur spec) | React (Vérificateur task 6) |
| `/verifier` | POST | Verdict text (Vérificateur spec) | n/a |
| `/registre` | GET | Pending claims list (Vérificateur spec) | React (Vérificateur task 11) |
| `/methode` | GET | Method summary (Vérificateur spec) | React (Vérificateur task 6) |
| any other GET | GET | Text 404, status 404 | SPA fallback (task 0a) → React 404 page |
| `/api/*`, `/health` | any | unchanged | unchanged |

The `/verifier`, `/registre` and `/methode` routes are defined in
`docs/specs/verificateur.md`. This spec does not duplicate them: it only
restyles their text output with the shared ANSI kit (task 7).

The curl routes are registered through the `routes` hook of `createApp`,
before the SPA fallback (task 0a), so the fallback only sees what they pass on.

## Palette (ANSI 16 colours only, safest for the recording)

| Role | Code | Used for |
| ---- | ---- | -------- |
| Gold (or chaud) | bold yellow `1;33` | Temple, screen titles, the "2026, aujourd'hui" line |
| Frame | blue `34` | Box borders, table lines, `══` rules, footer rule |
| Muted | bright black `90` | `#` comment lines, legends, blurbs |
| Command | bold `1` | Every `curl …` line |
| Future (fading) | faint + bright black `2;90` | Exhibits after 2026 (marker, title, text) |
| Documenté | green `32` | `[ Documenté ]` |
| Projeté | cyan `36` | `[ Projeté ]` |
| Fiction | magenta `35` | `[ Fiction ]` |
| Non vérifié | yellow `33` | `[ Non vérifié ]` |
| Levels (Vérificateur) | red `31` faible, yellow `33` moyen, green `32` élevé | Always with the word |

Faint (`2`) is paired with `90`, so a renderer that ignores faint still shows
grey. No information is carried by colour alone.

## Screens (80-column mock-ups)

Measured with a 40-character example host,
`https://p01--musee--9xkq2m4h7v.code.run`. Every line ≤ 80 columns. Colour
placement is listed under each mock-up.

### `/` Accueil

```text
                    ___________________________________
                   /                                   \
                  /   LE MUSÉE DES MÉMOIRES DU FUTUR    \
                 /_______________________________________\
                  ║  ┃┃  ║  ┃┃  ║  ┃┃  ║  ┃┃  ║  ┃┃  ║
                  ║  ┃┃  ║  ┃┃  ║  ┃┃  ║  ┃┃  ║  ┃┃  ║
                  ║  ┃┃  ║  ┃┃  ║  ┃┃  ║  ┃┃  ║  ┃┃  ║
                ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
                      Archives de l’humanité · 2006 — 2046

  En tapant quelques mots dans le prompt d'une IA obscure, nous avons été
  envoyés en 2046. Nous en sommes revenus avec des souvenirs du futur.
  Ce musée les partage pour inspirer celles et ceux qui bâtiront ce futur.

              Vos souvenirs du futur s'effacent. Le temps presse.

  PLAN DU MUSÉE
  ┌───────────┬───────────┬───────────┬───────────┬───────────┐
  │ Numérique │   Santé   │  Climat   │  Espace   │  Société  │
  └─────┬─────┴─────┬─────┴─────┬─────┴─────┬─────┴─────┬─────┘
        └───────────┴─────── Entrée ────────┴───────────┘

── Commandes ──────────────────────────────────────────────────────────────────
  # Le plan du musée : les 5 salles
  curl -s https://p01--musee--9xkq2m4h7v.code.run/salles
  # La salle Numérique, de 2006 à 2046
  curl -s https://p01--musee--9xkq2m4h7v.code.run/salle/numerique
  # La visite guidée, étape par étape
  curl -s https://p01--musee--9xkq2m4h7v.code.run/visite
  # L'exposition éphémère « Les hasards heureux »
  curl -s https://p01--musee--9xkq2m4h7v.code.run/ephemere
  # Vérifier un souvenir (il apparaît ensuite au registre)
  curl -s -d "texte=..." https://p01--musee--9xkq2m4h7v.code.run/verifier
  # Le registre des souvenirs en attente
  curl -s https://p01--musee--9xkq2m4h7v.code.run/registre
  # Toutes les commandes et astuces
  curl -s https://p01--musee--9xkq2m4h7v.code.run/aide
```

Colours: temple and title gold; "Archives…" muted; the 3 story lines default;
"Vos souvenirs…" gold; plan frame blue, room names default; footer rule blue,
`#` lines muted, `curl` lines bold. The national-subject line (question 2)
goes right under the 3 story lines.

The 3 story lines are terminal copy (shorter than the web's 3 sentences,
which would wrap to 5–6 lines at 80 columns). Same story, same tone.

### `/salles` Plan du musée

```text
  PLAN DU MUSÉE · 5 salles, 5 fils du temps
  ═════════════════════════════════════════

  ┌─────┬───────────────┬───────────────┬────────────┐
  │ N°  │ Salle         │ Période       │ Œuvres     │
  ├─────┼───────────────┼───────────────┼────────────┤
  │ 1   │ Numérique     │ 2006 → 2046   │ 5 œuvres   │
  │ 2   │ Santé         │ 2020          │ 1 œuvre    │
  │ 3   │ Climat        │ 2015          │ 1 œuvre    │
  │ 4   │ Espace        │ 2021          │ 1 œuvre    │
  │ 5   │ Société       │ 2038          │ 1 œuvre    │
  └─────┴───────────────┴───────────────┴────────────┘

  Chaque salle est un fil du temps : une œuvre vient d'une autre et mène
  à la suivante, de 2006 jusqu'à 2046.

── Commandes ──────────────────────────────────────────────────────────────────
  # Entrer dans une salle (numerique, sante, climat, espace, societe)
  curl -s https://p01--musee--9xkq2m4h7v.code.run/salle/numerique
  # Commencer la visite guidée
  curl -s https://p01--musee--9xkq2m4h7v.code.run/visite
```

Colours: title gold, `══` and table lines blue, header row bold, intro muted.
Room order and counts come from the data module (Numérique first, as on the
web).

### `/salle/:room` Fil du temps

```text
  SALLE NUMÉRIQUE · 2006 → 2046 · 5 œuvres
  ════════════════════════════════════════
  Du nuage aux machines qui parlent, jusqu'à une mémoire que l'on partage.

  ●────────────────●────────────┃───────────○─────────────────○
  2006           2016           2026           2036        2046

  2006  ●  Le nuage s’ouvre à tous                          [ Documenté ]
        │
  2017  ●  Apprendre à prêter attention                     [ Documenté ]
        │
  ━━━━━━━━━━━━━━━━━━━━━━ 2026, aujourd'hui ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  2026  ●  Le prompt qui nous a envoyés ailleurs          [ Non vérifié ]
        ┆
  2034  ○  L’interface qui disparaît                          [ Projeté ]
        ┆
  2046  ○  La mémoire partagée                                [ Fiction ]

  ● l'histoire, nette   ○ souvenir du futur, qui s'efface (texte estompé)

── Commandes ──────────────────────────────────────────────────────────────────
  # Suivre le fil depuis le début
  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/le-nuage
  # Salle suivante : Santé
  curl -s https://p01--musee--9xkq2m4h7v.code.run/salle/sante
  # Retour au plan du musée
  curl -s https://p01--musee--9xkq2m4h7v.code.run/salles
```

Layout rules:

- Scale bar: 61 cells for 2006–2046, column = round((year − 2006) × 1.5).
  `●` past exhibit, `○` future exhibit, `┃` 2026. Year labels every 10 years.
- The "2026, aujourd'hui" line goes before the first exhibit with year ≥ 2026,
  as on the web. An exhibit dated 2026 is not faded (same rule as the web:
  faded only after 2026).
- Titles are cut with `…` so the badge stays right-aligned at column 76.

Colours: title and the "2026" line gold; scale bar blue, except `┃` gold;
past rows default; rows after 2026 faint grey (marker, year, title), badges
always in their status colour; legend muted.

### `/expo/:id` Œuvre

```text
  Étape 4 / 9 de la visite   [■■■■■■■■■■■■■■■■□□□□□□□□□□□□□□□□□□□□]

  ╭─ Œuvre ────────────────────────────────────────────────────────────────────╮
  │ Salle Numérique · 2034                                                     │
  │ L’INTERFACE QUI DISPARAÎT                                                  │
  │                                                                            │
  │ [ Projeté ]  Origine : concours Lépine                                     │
  │ ≈ Un souvenir du futur : il s'estompe.                                     │
  │                                                                            │
  │ En 2034, on ne regarde presque plus d’écrans. La technologie se glisse     │
  │ dans le décor : une parole, un geste, un regard suffisent. Nous avons vu   │
  │ un atelier de quartier où l’on réparait ces objets au lieu de les jeter.   │
  ╰────────────────────────────────────────────────────────────────────────────╯

  TÉMOIGNAGE · Une réparatrice croisée en 2046
  « Mon grand-père jetait ses écrans. Moi, je les écoute, et je leur redonne
    une voix. C'est ça, mon métier. »

  SOURCES
  Aucune source : ce souvenir du futur n'est pas encore documenté.

── Commandes ──────────────────────────────────────────────────────────────────
  ← D'où ça vient : Le prompt qui nous a envoyés ailleurs (2026)
  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/le-prompt
  Où ça mène → : La mémoire partagée (2046)
  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/memoire-partagee
  # Toute la salle
  curl -s https://p01--musee--9xkq2m4h7v.code.run/salle/numerique
```

Rules:

- Box: 78 columns wide, text wrapped at 74.
- Sources (past exhibits): one per item, `• {label}` then the URL on its own
  line and `consultée le {date}` muted. A URL longer than 76 characters is
  printed unwrapped on its own line; this is the only exception to the
  80-column rule, and the test allows it only for lines that are a bare URL.
- Witness: only if present; the transcript is quoted and wrapped.
- Navigation follows the web: `previous`/`next` inside the chain; at the end of
  a chain, "Salle suivante →" points to the next tour step; at the very end,
  "Terminer la visite →" points to `/visite`.
- Progress bar: 36 cells, filled = round(36 × step / total).

Colours: progress bar gold on `■`, muted on `□`; box frame blue; title bold
(gold for past exhibits, faint grey after 2026, with the "≈" line); badge in
status colour; "TÉMOIGNAGE" and "SOURCES" gold; nav labels default, `curl`
lines bold.

### `/visite` Visite guidée

```text
  VISITE GUIDÉE · 9 étapes, 5 salles
  ══════════════════════════════════

  ┌ Salle Numérique
  │  1. 2006  Le nuage s’ouvre à tous
  │  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/le-nuage
  │  2. 2017  Apprendre à prêter attention
  │  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/attention
  │  3. 2026  Le prompt qui nous a envoyés ailleurs
  │  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/le-prompt
  │  4. 2034  L’interface qui disparaît
  │  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/interface-invisible
  │  5. 2046  La mémoire partagée
  │  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/memoire-partagee
  ┌ Salle Santé
  │  6. 2020  Les vaccins à ARN messager
  │  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/arn-messager
  ┌ Salle Climat
  │  7. 2015  L’accord de Paris
  │  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/accord-de-paris
  ┌ Salle Espace
  │  8. 2021  Un nouvel œil dans le ciel
  │  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/regard-webb
  ┌ Salle Société
  │  9. 2038  Le jardin des voisins
  │  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/jardin-des-voisins
  └ Fin de la visite

── Commandes ──────────────────────────────────────────────────────────────────
  # Commencer à la première étape
  curl -s https://p01--musee--9xkq2m4h7v.code.run/expo/le-nuage
```

The order comes from `getTour()` in the data module (same algorithm as the
web: each room's chain, rooms in order). Colours: room headers gold, steps
after 2026 faint grey, frame blue, `curl` lines bold.

### `/ephemere` Les hasards heureux

Same frame as `/visite`: title "EXPOSITION ÉPHÉMÈRE · LES HASARDS HEUREUX", a
boxed notice "Exposition temporaire : elle s'efface avec nos souvenirs." (gold
frame), then each exhibit with origin "hasard heureux" as
`{year}  {title}  [ badge ]` and its `curl` line.

### `/aide` Commandes et astuces

Every command from the home footer with one line of explanation, then:

- the guided tour in 2 commands (`/visite`, then the first step);
- the interaction scenario: `curl -s -d "texte=..." …/verifier`, then
  `curl -s …/registre`, then "ouvrez `{site}/registre` dans un navigateur :
  le même souvenir y est";
- `--data-urlencode` for texts with `&` or `+`, `-d mode=futur` to force a
  mode;
- `?nocolor=1`, and why `NO_COLOR` cannot work over HTTP;
- Windows: use `curl.exe` (not the PowerShell `curl` alias).

### 404

```text
  404 · CETTE SALLE EST VIDE
  ══════════════════════════
  Ce souvenir s'est effacé, ou n'a jamais existé. Revenez sur vos pas.

── Commandes ──────────────────────────────────────────────────────────────────
  # L'accueil
  curl -s https://p01--musee--9xkq2m4h7v.code.run/
  # Toutes les commandes
  curl -s https://p01--musee--9xkq2m4h7v.code.run/aide
```

Status 404 for unknown paths, rooms and exhibits. For an unknown room, the
footer lists the 5 room commands.

### Host length

The longest command line is `  │  curl -s {site}/expo/interface-invisible`
(13 + host + 25 characters), so the production base URL must be **42
characters or less** (`https://` included). A test renders every screen with
the real production host (`PUBLIC_URL`). If the host is longer, use a custom
domain or shorter exhibit ids (question 1).

## Data

- Every screen reads rooms and exhibits only from `apps/api/src/data.ts`
  (Vérificateur task 7). If task 7 is not done when curl work starts, it is
  curl task 1.
- Added to `data.ts` for curl: `getTour()` (same algorithm as Nour's
  `museum.ts`), `getRoomSummaries()` (period and count), `getEphemeral()`.
  The tour could later be served as `GET /api/tour` so the web stops
  computing its own.
- Shared copy (story, room blurbs, status and origin labels): see question 3.
  Terminal-only copy (screen titles, footers, tips) lives in
  `apps/api/src/curl/strings.ts`.

## Renderers (pure functions, `apps/api/src/curl/`)

`ctx = { base: string; color: boolean; width: 80 }`. Every renderer returns
a string ending with `\n`.

`ansi.ts`, the kit:

- `paint(ctx, style, text)`: wraps in ANSI codes, or returns `text` when
  `ctx.color` is false.
- `stripAnsi(s)`, `visibleWidth(s)` (NFC code points after stripping ANSI).
- `padVisible(s, n)`, `truncateVisible(s, n)` (adds `…`).
- `wrapVisible(text, width)`: ANSI-safe wrap built on `wrap()` from
  `render-text.ts`.
- `rule(ctx, title?)`, `box(ctx, lines, { title, width, frame })`,
  `table(ctx, columns, rows)`, `progress(ctx, step, total, cells)`.
- `footer(ctx, commands: { label: string; path: string; flags?: string }[])`.

`screens.ts`:

- `renderHome(ctx, rooms)`
- `renderAide(ctx)`
- `renderSalles(ctx, roomSummaries)`
- `renderSalle(ctx, room, exhibits, nextRoom)`
- `renderExpo(ctx, exhibit, room, step, previous, next)`
- `renderVisite(ctx, tour, rooms)`
- `renderEphemere(ctx, exhibits)`
- `renderNotFound(ctx, kind: 'page' | 'room' | 'exhibit')`

Vérificateur screens (spec: `verificateur.md`), restyled with the kit:
`renderVerdictText`, `renderVerifierUsage`, `renderRegistre`,
`renderMethodeText`.

`routes.ts`: `wantsText(req)`, `baseUrl(req)`, `colorFrom(req)`,
`registerCurlRoutes(app, deps)`.

## Tests

`apps/api/src/curl/*.test.ts`, plus route tests in the `app.test.ts` style.
Every route and screen is tested **with and without colour**, and with both
the 40-character example host and `PUBLIC_URL`.

1. **80 columns**: every line has `visibleWidth ≤ 80` after stripping ANSI;
   the only allowed exception is a line that is a bare source URL. Covers
   every room, every exhibit, the tour, the 404 screens, `/aide`,
   `/ephemere`, the 4 Vérificateur demo verdicts, `/registre` with 3
   entries, `/methode`.
2. **Characters**: NFC, no tab, no emoji or wide character
   (`\p{Extended_Pictographic}`, East Asian Wide ranges), no trailing spaces.
3. **No HTML tag**: no match for `/<\/?[a-z!][^>]*>/i` on any text body.
4. **Negotiation**: curl User-Agent → text even with `Accept: text/html`;
   a browser `Accept` → `index.html`; `?format=texte` → text; headers
   `text/plain; charset=utf-8` and `Vary`. Browser `/visite` → 302 to the
   first tour step; browser `/aide` → 302 to `/`.
5. **Footers work**: parse every `curl` line on every screen; each GET path
   answers 200 as text, each `-d` command answers 200.
6. **Same content as the API**: for each exhibit, `/expo/:id` (ANSI
   stripped, lines joined, spaces collapsed) contains the title, year, status
   label, origin label, full text, every source URL and the witness
   transcript from `getExhibit(id)`; `/salles` counts match `/api/rooms`.
7. **404**: unknown path, room and exhibit → status 404, text, commands
   present.
8. **Interaction**: `POST /verifier` (curl UA) then `GET /registre` (text)
   shows the excerpt, and `GET /api/registre` (what the web page reads)
   contains it.
9. **Colours**: `?nocolor=1` → no `\x1b`; exhibits after 2026 carry the
   faint code and `○`; each badge carries its text.
10. **Timing**: each route answers in under 300 ms in the test server; on
    the deployed URL, `curl -w "%{time_total}"` stays under 2 s for every
    command of the jury list.
11. **Level 1**: `/` contains the app name, the 3 story lines and at least 6
    commands.

## Jury README section (to submit with the "rendu")

To add to `README.md` once the production URL is known (`{site}` replaced
everywhere):

````markdown
## curl-moi ça : visiter le musée dans un terminal

Sous Windows, utilisez `curl.exe`. Ajoutez `?nocolor=1` pour un texte sans
couleurs.

```sh
# Accueil : l'histoire, le plan, toutes les commandes
curl -sL --max-time 10 https://{site}

# Parcours
curl -s https://{site}/salles                  # le plan du musée
curl -s https://{site}/salle/numerique         # un fil du temps 2006 → 2046
curl -s https://{site}/expo/le-nuage           # une œuvre, puis suivez « Où ça mène → »
curl -s https://{site}/visite                  # la visite guidée complète
curl -s https://{site}/ephemere                # l'exposition éphémère

# Interaction : vérifier un souvenir, puis le retrouver au registre
curl -s --data-urlencode "texte=Selon une étude publiée en 2023 par l'Université de Lyon, 40 % des étudiants utilisent une IA pour réviser." https://{site}/verifier
curl -s https://{site}/registre                # il est là…
# … et aussi sur https://{site}/registre dans un navigateur

# Comment ça marche
curl -s https://{site}/methode
curl -s https://{site}/aide
```
````

## Tasks (after the Vérificateur MVP and its task 7)

1. **Server data ready** (10 min; 30 min if Vérificateur task 7 is not done,
   then do task 7 first): `getTour()`, `getRoomSummaries()`,
   `getEphemeral()` in `data.ts`. *Done when* tests show the tour order
   matches the web (Numérique first, 9 steps).
2. **ANSI kit** (15 min): `ansi.ts` as listed. *Done when* unit tests cover
   `visibleWidth` with accents and ANSI, `wrapVisible`, `box`, `table`,
   `progress`, and colour on/off.
3. **Negotiation and routing** (15 min): `wantsText`, `baseUrl`,
   `colorFrom`, `registerCurlRoutes` with the route table, `/visite` and
   `/aide` browser redirects, text 404. *Done when* the negotiation and 404
   tests (4, 7) pass.
4. **Home, aide, 404** (15 min): `GET /` switches to `renderHome` (update the
   existing `app.test.ts` expectation and the `AGENTS.md` structure line, in a
   separate small commit). *Done when* the level 1 test (11) and the 80-column
   test pass for these screens.
5. **Salles and salle** (15 min): table and timeline. *Done when* every room
   renders within 80 columns, with the 2026 line in the right place and the
   future rows faint.
6. **Expo, visite, ephemere** (20 min). *Done when* the same-content test (6)
   passes for all 9 exhibits and the whole tour can be followed by footer
   commands alone.
7. **Vérificateur screens restyled** (10 min): `renderVerdictText`,
   `renderVerifierUsage`, `renderRegistre`, `renderMethodeText` use the kit.
   *Done when* the interaction test (8) passes, in colour and without.
8. **Whole-site checks and README** (15 min): footers test (5), characters
   test (2), timing; README section; real check on the deployed URL with
   `curl.exe` from another network (phone hotspot), output saved to
   `docs/curl-transcript.txt` for the team. *Done when* every jury command
   works on the deployed URL in under 2 s.

Total ≈ 1 h 55 (2 h 15 if task 7 is not done), over the 1 h 30 budget. The
cut list covers the gap.

## Cut list (cut in this order)

1. The small ASCII "plan du musée" on the home screen (the command list stays).
2. The horizontal scale bar on `/salle/:room` (the vertical list stays).
3. Task 7: the Vérificateur screens keep their plain 80-column output.
4. `/ephemere` as text (the 404 footer and `/aide` point to the web page).
5. The temple: replaced by a one-line boxed title.

Never cut: level 1 (`/`), `/salles`, `/salle/:room`, `/expo/:id` with its
navigation commands, the interaction (`/verifier` + `/registre`), the
80-column and no-HTML tests, the README section.

## Risks

- **Box-drawing and ●○■□ are "ambiguous width"** characters: narrow in
  Western terminals, wide in some East Asian setups. We accept it (the jury
  uses a standard terminal and a recording) and avoid emoji entirely.
- **Long production host** breaks the one-line commands (question 1).
- **Recorded output**: faint may not render, hence the grey colour and the
  ○ / ┆ / ≈ cues.
- **`-d` without URL encoding** turns `+` into a space and cuts at `&`. The
  footers use `-d` because it fits in 80 columns; `/aide` and the README use
  `--data-urlencode`.
- **Copy in two places** (web `fr.ts` and terminal strings) until question 3
  is settled.
