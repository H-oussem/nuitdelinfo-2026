# Spec: Bug dans la matrice · les souvenirs de 2046 ont des failles

Owner: Nour (`apps/web`) · Content: the non-dev team (template below) ·
Branch: `feat/bug-matrice`, from `main` **after PR #4 (Getlink) is merged**
(it needs the LanguageProvider, the Traversée and the footer) · Status:
**locked (v1, 2026-12-04)**, build not started · Challenge: CESI
Saint-Nazaire (200 €) · Budget about 1 h 30, code freeze 04:00

## The official challenge (checked on the official page)

Source: https://www.nuitdelinfo.com/defis/01a1d3ab-7a58-72c4-8e3b-b460b18865f6
(public, read 2026-12-04).

**Mission**: « Intégrez volontairement dans votre application une ou
plusieurs incohérences discrètes mais identifiables. » They must:

- be woven into the project's universe, story or interface;
- take one of these forms: contradictions in displayed information, visual
  or narrative inconsistencies, or mysterious elements suggesting a
  malfunction of reality;
- spark curiosity and invite investigation, not trap the user.

**Scoring**:

| Criterion | Weight | What it means |
| --------- | ------ | ------------- |
| Pertinence des incohérences | 30 % | They fit the project and enrich the experience |
| Qualité d'intégration | 30 % | Not immediately obvious; discreet enough to need observation |
| Originalité | 20 % | Creative, surprising, thought through in the scenario or design |
| Jouabilité de l'enquête | 20 % | The clues really let users find them; engaging and accessible |

**Deliverables ("Livrables attendus")**:

1. The working project: the web application built during the night.
2. An explanatory document, **as a PDF or a dedicated README section**,
   containing:
   - a short presentation of the project;
   - the number of inconsistencies;
   - for each one: a detailed description, where or in what context it
     appears, and its intent (or narrative mechanism).

The page says the document is read **only after the evaluation**, to keep
the effect of discovery. So the explanations must never be visible to the
jury before they find the anomalies: not in the app (until found), and not in
the README that the other juries read. We submit a **PDF** and the README
only points to it (see "Explanatory document").

## Goal

The story already says that our memories of 2046 are fading. Now they also
**glitch**: the obscure AI that sent us to 2046 left faults in what we
brought back. Four small, clearly fictional anomalies hide in the museum.
A discreet « Carnet d'enquête » gives one clue per anomaly. When the visitor
reports an anomaly from the page where it appears, the carnet explains it
and reveals one fragment of a message from 2046. With all four found, the
message reads « Le futur n'est pas encore écrit. »: the museum's invitation to
build the future.

### Boundaries

- **Never a data-quality error.** That is Data Detective (one exhibit's
  sources, `/expo/regard-webb/enquete`). No glitch touches `regard-webb` or
  the Espace room.
- **Never broken UI.** Every glitch is a normal-looking element (a date, a
  card, a log line) whose content is impossible.
- **Never something that makes a real fact false.** The glitches only touch
  fiction:
  - dates outside the museum's frame;
  - a fictional witness;
  - a room that does not exist;
  - a message from the future.

  No documented exhibit, year, source or room of the real museum changes.
- **Never in the data.** `mockExhibits.ts`, `apps/api/src/data.ts` and the
  shared `Exhibit` type are untouched. The `anomaly` field stays `null`.
  Glitches are a web-only layer defined in `apps/web/src/matrice/`.

## The 4 anomalies

Four anomalies on four different pages, each a different form from the
official list. The texts below are final for French; English is given for
the i18n file. Dates use the museum's date style.

### 1. `archives-2047` · « Une date de trop » (contradiction in displayed information)

**Where**: `/salle/numerique`, under the timeline, a small muted line in the
style of an archive stamp (`room__stamp`), shown only in this room.

**What is shown**:

| FR | EN |
| -- | -- |
| « Archives de la salle scellées le 4 décembre 2047. » | "Room archives sealed on 4 December 2047." |

**Clue**:

| FR | EN |
| -- | -- |
| « Une date de la salle Numérique dépasse les limites du musée. » | "A date in the Digital room goes beyond the museum's limits." |

**Explanation**:

| FR | EN |
| -- | -- |
| « Le musée s'arrête en 2046, et nous sommes revenus en 2026. Pourtant, les archives de la salle Numérique ont été scellées en 2047 : quelqu'un a continué d'écrire nos souvenirs après notre départ. » | "The museum stops in 2046, and we came back in 2026. Yet the Digital room's archives were sealed in 2047: someone kept writing our memories after we left." |

**Fragment**: « Le futur » / "The future"

**Intent**: the museum's frame (2006–2046, the « 2026, aujourd'hui » marker)
is the most visible rule of the site. A date one year beyond it rewards
visitors who read the timeline carefully. 4 December is tonight's date.

### 2. `temoin-2019` · « Un témoin trop tôt » (narrative inconsistency)

**Where**: `/expo/interface-invisible`, in the « Témoignage » panel.

**What is shown**: both witness panels get a « recorded on » line, so the
pattern looks normal:

| Exhibit | FR | EN |
| ------- | -- | -- |
| `le-prompt` | « Témoignage recueilli le 3 décembre 2026. » | "Testimony recorded on 3 December 2026." |
| `interface-invisible` (the glitch) | « Témoignage recueilli le 12 mars 2019. » | "Testimony recorded on 12 March 2019." |

**Clue**:

| FR | EN |
| -- | -- |
| « Une voix du futur a parlé… avant d'exister. » | "A voice from the future spoke… before it existed." |

**Explanation**:

| FR | EN |
| -- | -- |
| « La réparatrice a été croisée en 2046, mais son témoignage est daté de 2019, quinze ans avant l'œuvre qu'elle raconte. Les époques se mélangent : une voix de l'avenir s'est glissée dans le passé. » | "The repairer was met in 2046, but her testimony is dated 2019, fifteen years before the exhibit she describes. The eras are mixing: a voice from the future slipped into the past." |

**Fragment**: « n'est pas » / "is not"

**Intent**: the witness says « croisée en 2046 » on the same panel. The
contradiction is there for whoever compares the two lines. The witness is
fictional (« Projeté » exhibit), so no real fact is touched.

### 3. `salle-oubli` · « La sixième salle » (visual inconsistency)

**Where**: the museum map (`RoomList`), so it appears both on `/salles` and
on the home page map. After the 5 real rooms, a sixth card.

**What is shown**:

| Field | FR | EN |
| ----- | -- | -- |
| Title (no link) | « Oubli » | "Oblivion" |
| Blurb | « Là où vont les souvenirs qui s'effacent. » | "Where fading memories go." |
| Meta | « Période inconnue · Salle fermée » | "Unknown period · Room closed" |

The card is styled like the others but faded, like future memories, with a
dashed border. Its title is not a link, and the text says « Salle fermée »,
so it never looks like a broken link. Meanwhile the text just above the map
still says « Cinq salles, cinq fils du temps. »

**Clue**:

| FR | EN |
| -- | -- |
| « Comptez les salles du plan, puis relisez la phrase juste au-dessus. » | "Count the rooms on the map, then read the sentence just above it again." |

**Explanation**:

| FR | EN |
| -- | -- |
| « Le musée compte cinq salles, mais le plan en montre six. La sixième, « Oubli », accueille les souvenirs du futur qui s'effacent. Elle n'est pas encore construite : tant que vous vous souvenez, elle reste fermée. » | "The museum has five rooms, but the map shows six. The sixth, "Oblivion", holds the memories of the future that fade away. It is not built yet: as long as you remember, it stays closed." |

**Fragment**: « encore » / "yet"

**Intent**: it turns the site's core idea, « une mémoire qui s'efface », into
a place. It is noticeable only if you compare the map with its caption.

### 4. `signal-307` · « Un message de l'après » (a malfunction of reality, in the Traversée)

**Where**: `/traversee`, in the « Journal de bord ». As soon as the `tunnel`
event is in the log (from the timeline or the demo panel), one extra line
appears right after it.

**What is shown**: the time « 3:07 » (the crossing lasts « 3:00 » and has
not ended), then:

| FR | EN |
| -- | -- |
| « 📡 Message reçu : « Gardez les lumières allumées. » » | "📡 Message received: "Keep the lights on."" |

**Clue**:

| FR | EN |
| -- | -- |
| « Le journal de bord note un message qui n'a pas encore pu arriver. » | "The logbook records a message that could not have arrived yet." |

**Explanation**:

| FR | EN |
| -- | -- |
| « La traversée dure 3:00, et ce message est daté 3:07 alors qu'elle n'est pas finie. Dans le tunnel, le passage dans le temps s'entrouvre : un message de l'après est arrivé en avance. » | "The crossing lasts 3:00, and this message is dated 3:07 while it is not over. In the tunnel, the passage through time opens a little: a message from later arrived early." |

**Fragment**: « écrit. » / "written."

**Intent**: it links Getlink's tunnel (« un passage dans le temps ») to the
glitch story. A family that reads the log during the crossing can spot it;
the jury sees it in the 3-minute demo or via « Simuler l'entrée dans le
tunnel ».

**Complete message** (all 4 found):

| FR | EN |
| -- | -- |
| « Le futur n'est pas encore écrit. » then « À vous de l'écrire. » | "The future is not yet written." then "It is yours to write." |

The fragments are assembled in the order 1 → 4. Missing ones show « … ».

## Compatibility with the other challenges

| Other feature | Why it is safe |
| ------------- | -------------- |
| curl-moi ça (same content as the web) | No data changes. curl reads `data.ts`, which is untouched, so every curl test still passes. The glitches are web-only presentation, documented as such in the explanatory document. |
| Le Vérificateur | Its rules read the API data, which is untouched. No glitch on `/verifier`, `/methode` or `/registre`. |
| Data Detective | `regard-webb` and the Espace room carry no glitch, and its data is unchanged. |
| Getlink quiz | Generated from `mockExhibits.ts` and `getRooms()`, which still return 9 exhibits and 5 rooms. The sixth room exists only in `RoomList`'s rendering. |
| Getlink event engine | `signal-307` is not an `EventId`. It is rendered by `TraverseePage` after the `tunnel` entry, so the engine, its tests and the demo panel are unchanged. Gate B testers are told the extra line is the glitch. |
| Getlink offline | Everything is in the bundle and `localStorage`; `/carnet` is covered by the service worker's navigation fallback. |

## The carnet d'enquête

### Report flow

- **Footer, every page**: a button « 🔍 Signaler une anomalie » (the emoji
  is `aria-hidden`) and next to it a link « Carnet d'enquête · {n} / 4 »
  to `/carnet`. The footer is the only entry point: discreet but always
  there.
- **The button opens a `<dialog>`**: « Qu'avez-vous remarqué sur cette
  page ? ».
  - Options: one radio button per **unfound** clue (its clue text), plus
    « Rien de précis pour l'instant ».
  - Button: « Signaler ».
  - Same focus behaviour as the Traversée pause dialog: focus moves inside,
    `Escape` closes, focus goes back to the button.
- **Results**:
  - **The clue matches a glitch that is active on the current page**: the
    dialog shows « Anomalie trouvée ! », the explanation and the fragment.
    The anomaly is saved, and the counter updates (`aria-live="polite"`).
  - **No match**: « Rien d'anormal ici… pour l'instant. Regardez encore. »
    No penalty, nothing saved.
  - **All 4 found**: the dialog only says « Vous avez trouvé les 4
    anomalies. » with a link to the carnet.

### `/carnet` page

- Title « Carnet d'enquête ».
- Intro: « Les souvenirs rapportés de 2046 ont des failles. Quatre anomalies
  se cachent dans le musée. Trouvez-les, puis signalez-les depuis la page où
  elles apparaissent. »
- Progress « {n} / 4 anomalies trouvées ».
- The message so far: found fragments in order, « … » for the missing ones.
- One item per anomaly, in order:
  - **Unfound**: « Anomalie n°{k} · À trouver », then the clue.
  - **Found**: « ✓ Trouvée · {name} », where it is (« Salle Numérique »,
    « Plan du musée », …), the explanation and the fragment.
- « Effacer mon carnet », with a confirmation dialog.

### Matching rule (pure)

`findGlitch(clueId, context)`:

- `context = { pathname, traverseeFired: EventId[] }`.
- Returns the glitch if its `pages(pathname)` is true **and** its
  `isActive(context)` is true; otherwise it returns null.

| Glitch | Pages | Active |
| ------ | ----- | ------ |
| `archives-2047` | `/salle/numerique` | always |
| `temoin-2019` | `/expo/interface-invisible` | always |
| `salle-oubli` | `/` and `/salles` | always |
| `signal-307` | `/traversee` | when `tunnel` has fired |

### Storage

- Key `matrice.found` in `localStorage`: a JSON array of glitch ids. Read
  and written in try/catch.
- If storage throws, an in-memory set takes over, so private mode still
  works for the session.
- Unknown ids are ignored; ids are deduplicated.

## Files (Nour)

- **New**:
  - `apps/web/src/matrice/glitches.ts`: the 4 definitions (id, order,
    pages, isActive, i18n keys).
  - `matrice/storage.ts`.
  - `matrice/CarnetDialog.tsx`, `matrice/CarnetPage.tsx`, `matrice/matrice.css`.
- **Changed**:
  - `Layout.tsx`: the footer controls.
  - `App.tsx`: the `/carnet` route.
  - `RoomPage.tsx`: the stamp, Numérique only.
  - `ExhibitPage.tsx`: the « recorded on » line for the 2 witnesses.
  - `RoomList.tsx`: the sixth card.
  - `TraverseePage.tsx`: the log line.
  - `fr.ts` and `en.ts`: a `matrice` section with every string of this spec.
- **Only the witness « recorded on » dates** are stored in
  `matrice/glitches.ts`, keyed by exhibit id, so `mockExhibits.ts` stays
  untouched.

## Accessibility

- Every glitch is plain text: readable by screen readers, never colour only.
  The sixth room says « Salle fermée » in words.
- The sixth room's title is a heading without a link and is not focusable,
  so keyboard users never land on a dead link.
- The report flow works with the keyboard only; the dialog follows the pause
  dialog pattern. Found and unfound states use text (« ✓ Trouvée », « À
  trouver »), not colour only.
- An optional faint flicker on glitch elements (opacity, at most 1 per 2 s)
  is off under `prefers-reduced-motion`. Nothing flashes more than 3 times
  per second.
- AA contrast for the faded card and the stamp, in the `musee`, `jour` and
  `tunnel` ambiences.

## Offline and i18n

- **Offline**: no network at all. Glitches, clues, explanations and
  progress are in the bundle and `localStorage`.
- **i18n**:
  - every string lives in the `matrice` section of `fr.ts` / `en.ts`, and
    the parity test covers it;
  - the language switch (header toggle or the Traversée's British control)
    re-renders the glitches, the carnet and the dialog;
  - the explanations follow the current language.

## Content template (for the non-dev team)

To review the texts above, or to propose a replacement glitch, fill one block
per anomaly:

```
Id (kebab-case):
Page and exact place:
What is shown, FR (max 90 characters):
What is shown, EN:
Clue, FR (max 90 characters, must not give the answer away):
Clue, EN:
Explanation, FR (max 300 characters, must make the fiction clear):
Explanation, EN:
Fragment of the final message, FR / EN:
Form (contradiction / visual / narrative / reality malfunction):
Intent (1 sentence):
Check: no real fact made false? no data changed? not on regard-webb?
```

## Tests (Vitest, pure logic, `apps/web/src/matrice/*.test.ts`)

1. **Definitions**: 4 glitches with unique ids and orders 1–4. Every string
   exists in `fr` and `en` (the parity test covers the `matrice` section).
   The fragments assemble into « Le futur n'est pas encore écrit. »
2. **Matching**:
   - each glitch is found on its page(s);
   - it is not found on another page;
   - `signal-307` needs `tunnel` in `traverseeFired`;
   - `salle-oubli` works on both `/` and `/salles`;
   - « Rien de précis » never matches.
3. **Storage**:
   - found ids persist and are deduplicated;
   - unknown ids are ignored;
   - a throwing `localStorage` falls back to memory;
   - reset empties the carnet.
4. **Progress and message**: « 2 / 4 », and missing fragments show « … ».
5. **Non-regression**:
   - `getRooms()` still returns 5 rooms and the exhibit list is unchanged
     (ids, years, rooms);
   - the existing quiz and engine tests still pass untouched.

## Explanatory document

- `docs/rendus/bug-matrice.md`, in French, ready to paste and to export as
  a **PDF** (`docs/rendus/bug-matrice.pdf`) for the submission form. It
  contains:
  - a short presentation of the museum (3 sentences);
  - the number of inconsistencies (4);
  - for each one: description, where it appears, intent;
  - the carnet;
  - the compatibility note (web-only, real data untouched).
- The README gets **only** one line: « Bug dans la matrice : document
  explicatif séparé (PDF), à lire après l'évaluation. ». The explanations
  must not appear in the README or in the other challenges' submission
  texts, because other juries and this jury may read them first.

## Tasks (Nour, in order)

1. **Glitch definitions, matching and storage** (20 min): `glitches.ts`,
   `storage.ts`, the `matrice` strings in `fr.ts` (French from this spec,
   English from the tables), tests 1–4. *Done when* the tests pass.
2. **The 4 glitches in the pages** (25 min): the stamp, the « recorded
   on » lines, the sixth card, the log line. *Done when* each one shows on
   its page in both languages and test 5 passes.
3. **Report dialog and footer** (25 min): the button, the counter, the
   dialog with its 3 outcomes. *Done when* an anomaly can be found with the
   keyboard only, and a wrong report gives the gentle message.
4. **`/carnet` page** (15 min): progress, message, clues and explanations,
   reset. *Done when* progress survives a reload and works offline.
5. **Accessibility and checks** (10 min):
   - reduced motion, AA in the 3 ambiences, dialog focus;
   - lint, typecheck, test, build;
   - open the PR (Houssem merges).

   *Done when* all checks are green and the PR is open.
6. **Explanatory document** (15 min, Nour's agent drafts, the non-devs
   review): `docs/rendus/bug-matrice.md`, the PDF and the README line.
   *Done when* the PDF is in the repo and the README line points to it.

**Estimate**: about 1 h 50 (20 + 25 + 25 + 15 + 10 + 15). The 1 h 30 budget
needs cuts 1–2 below. Start right after PR #4 is merged; with cuts, done
before 03:30.

## Cut list (cut in this order)

1. The flicker effect.
2. The `/carnet` page: the dialog shows the progress, the clues and the found
   explanations instead, and the footer link opens the dialog.
3. The assembled message: keep the counter and the explanations.
4. A fourth anomaly: drop `temoin-2019` (keep at least 3, and always keep
   `signal-307` for the Traversée link).

Never cut:

- at least 3 anomalies;
- the clues and the explanations;
- the report from the page;
- `localStorage` progress, FR/EN, keyboard access;
- the explanatory document;
- the no-data-change guarantee.

## Risks

- **Spoilers**: the explanations stay out of the README and the other
  submission texts; the PDF is read after evaluation.
- **Mistaken for real bugs**: each glitch is impossible on its face (2047,
  a 2046 witness recorded in 2019, a sixth room that says « fermée », 3:07
  out of 3:00), and the carnet invites the search, so the jury reads them as
  intentional.
- **Conflicts with other branches**:
  - Hedil's Data Detective wiring also edits `ExhibitPage.tsx` and
    `App.tsx` (a few lines, different places): whoever merges second keeps
    both sides.
  - Merge `main` into `feat/bug-matrice` before opening the PR.
- **Gate B**: Houssem's testers must know that the extra 3:07 log line is
  expected.
- **Time**: about 1 h 50 against 1 h 30; use the cut list in order.

## Questions (for Houssem)

1. A sixth room « Oubli » breaks the five-room naming rule of
   `docs/CONCEPT.md` on purpose. OK as a glitch?
2. Should curl get a glitch too, for originality (for example a stamp line on
   the curl `/salle/numerique` screen)? It would be Hedil's work and needs an
   allowed line in her same-content tests. Default: no, web only.
3. Is the final message « Le futur n'est pas encore écrit. À vous de
   l'écrire. » right for the museum's tone?
