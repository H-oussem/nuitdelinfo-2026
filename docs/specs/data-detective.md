# Spec: Data Detective · « Peut-on faire confiance à ce résultat ? »

Owner: Hedil (she owns `apps/api/src/data.ts`, the museum routes and
`apps/api/src/curl/`) · Branch: `feat/data-detective`, from `feat/curl` (see
"Branch plan") · Status: **locked (v1, 2026-12-03)**, build not started ·
Challenge: BGH Experts & Conseils (300 €)

## Goal

The museum shows a status on every exhibit. For **one** exhibit, the visitor
can open « Pourquoi ce statut ? » and see the proof: the source data, the
rule that turns it into a result, three replayed data anomalies with the
result before and after correction, and a decision with its reason, kept in
a « Journal des décisions ».

**The chosen result**: the « Indice de preuve » of the exhibit
`regard-webb` (« Un nouvel œil dans le ciel », salle Espace, 2021):
**2 sources indépendantes → Documenté**.

### What this is not

- Not **Bug dans la matrice** (narrative mysteries in the museum).
- Not **Le Vérificateur** (texts pasted by visitors, scored by rules).
- Data Detective is a **data-quality audit of one existing exhibit**: its own
  page (« Enquête »), its own words (« Indice de preuve », « anomalie »,
  « décision »), and no AI. It only **reuses** the Vérificateur's pure helpers
  `domainOf` and `countIndependentSources` (same site counted once), so
  the museum has one definition of an independent source.

## Data change (prerequisite)

Today every documented exhibit has **one** source, so no exhibit reaches
« 2 sources indépendantes ». Add one real, checked source to `regard-webb`:

```ts
{
  label: 'James Webb Space Telescope (NASA)',
  url: 'https://science.nasa.gov/mission/webb/',
  date: CONSULTED,            // '2026-12-03'
  kind: 'agence spatiale',
},
```

Checked on 2026-12-03: the page answers 200 and says Webb launched in
December 2021 (25 December 2021, also on the French Wikipédia page).

- Hedil adds it to `apps/api/src/data.ts`.
- **Nour adds the same entry** to `apps/web/src/data/mockExhibits.ts` (the
  museum data still exists in two copies; see "Risks"), so the exhibit page
  and the enquête show the same sources.

## Acceptance criteria (mapped to the jury criteria)

**Integration into the national project**

- [ ] The exhibit page `/expo/regard-webb` shows a « Pourquoi ce statut ? »
      link under its sources; it opens `/expo/regard-webb/enquete`.
- [ ] The enquête page uses the museum's look, its status words (Documenté,
      Non vérifié) and the same independent-source rule as the Vérificateur.
- [ ] `curl -s {site}/expo/regard-webb/enquete` prints the same enquête in
      80 columns (Hedil's curl kit).

**Clarity of the proof**

- [ ] The result reads in one line: « Indice de preuve : 2 sources
      indépendantes → Documenté ».
- [ ] The rule is shown in 4 plain French sentences (below).
- [ ] A source table shows, for each source: label (link), site (domain),
      date, year it gives, and its contribution (« compte » or why not).

**Correctness of the effect shown**

- [ ] 3 scenarios (Doublon, Manquante, Incohérente) replay an anomaly on a
      **copy** of the data, each showing the changed rows, the initial result
      and the result after correction, with the exact numbers in the table
      below, and the number of the rule that made the difference.
- [ ] The real data never changes: after any scenario or decision,
      `GET /api/exhibits/regard-webb` is unchanged (tested).

**The user's decision and its traceability**

- [ ] For the selected scenario: « Accepter la correction » or « Laisser à
      vérifier », with a required reason (10–200 characters after trimming).
- [ ] « Journal des décisions » on the page: time, scenario, choice, reason,
      result before → after; newest first; still there after a reload.
- [ ] The page says what a decision does: « Votre décision est enregistrée au
      journal. Les données du musée ne changent pas. »
- [ ] Admin reset with `ADMIN_TOKEN` (same pattern as the registre).

**Always**

- [ ] Keyboard and screen-reader friendly, AA contrast, changes marked with
      text (not colour only), works on a phone.
- [ ] `npm run lint`, `typecheck`, `test`, `build` pass.

## The rule (« Indice de preuve »)

Shown on the page exactly like this:

1. Une source compte si elle a une adresse valide et une date.
2. Plusieurs pages d'un même site comptent pour une seule source
   (fr.wikipedia.org et en.wikipedia.org → wikipedia.org).
3. Si les sources retenues donnent des années différentes, le résultat est
   « À vérifier ».
4. Sinon : 2 sources indépendantes ou plus → « Documenté » ; 1 → « À
   confirmer » ; 0 → « Non vérifié ».

Precise definition (pure function `evidenceIndex`):

- Input rows: `{ label, url, date: string | null, year: number }`. Built from
  `exhibit.sources`; in the museum's data each source is cited **for the
  exhibit's year**, so `year = exhibit.year` (stated in the page footnote).
  Only a scenario changes a row's year.
- Step 1: a row is kept if `domainOf(url)` is not null and `date` is a
  `YYYY-MM-DD` string. Otherwise note « adresse invalide » or « sans date ».
- Step 2: kept rows go through `countIndependentSources`; a row whose domain
  was already seen is noted « même site que la source n°{k} » and not
  counted. `independent` = number of distinct domains.
- Step 3: `years` = distinct years of the **counted** rows. More than one →
  level `to-check`.
- Step 4: otherwise `independent >= 2` → `documented`, `1` → `to-confirm`,
  `0` → `unverified`.

**Comptage naïf** (the "initial result" of each scenario): every cited
source counts, no date check, no site check, no year check; same thresholds
as step 4. On the real data both counts give 2.

Level labels: `documented` « Documenté », `to-confirm` « À confirmer »,
`to-check` « À vérifier (sources en désaccord) », `unverified` « Non
vérifié ».

## The 3 scenarios (exact numbers, on `regard-webb`)

Baseline (real data, after the data change):

| N° | Source | Site | Date | Année | Contribution |
| -- | ------ | ---- | ---- | ----- | ------------ |
| 1 | Télescope spatial James Webb (Wikipédia, en anglais) | wikipedia.org | 2026-12-03 | 2021 | compte |
| 2 | James Webb Space Telescope (NASA) | nasa.gov | 2026-12-03 | 2021 | compte |

Result: naive 2, rule **2 sources indépendantes → Documenté**.

| Scenario | Change on the copy | Initial (comptage naïf) | After correction (rule) | Rule | Proposed correction |
| -------- | ------------------ | ----------------------- | ----------------------- | ---- | ------------------- |
| **Doublon** | Adds row 3: « Télescope spatial James-Webb (Wikipédia, en français) », `https://fr.wikipedia.org/wiki/T%C3%A9lescope_spatial_James-Webb`, 2026-12-03, 2021 | 3 sources → Documenté | 2 sources indépendantes → Documenté | 2 | « Compter Wikipédia une seule fois : 3 → 2 sources. » |
| **Manquante** | Row 2 (NASA) loses its date (`null`) | 2 sources → Documenté | 1 source indépendante → **À confirmer** | 1 | « Écarter la source sans date tant qu'elle n'est pas datée. » |
| **Incohérente** | Row 2 (NASA) gives **2022** (the first images, 12 July 2022) instead of 2021 | 2 sources → Documenté | années 2021 et 2022 → **À vérifier (sources en désaccord)** | 3 | « Signaler le désaccord : 2021 (lancement) ou 2022 (premières images) ? » |

Each scenario:

- runs on `structuredClone` of the rows; the input is never mutated;
- marks the changed row in the table with a text tag (« ajoutée », « date
  supprimée », « année modifiée »);
- shows the two results side by side and the sentence « La règle n°{n} a
  changé le résultat » (for Doublon: « La règle n°2 a corrigé le nombre de
  sources ; le statut ne change pas »).

Meaning of the choice:

- « Accepter la correction »: the auditor agrees with the result after
  correction.
- « Laisser à vérifier »: the anomaly stays open for a human check.

Neither choice changes the museum's data; both are written to the journal.

## API

Shared types first, in `packages/shared/src/enquete.ts` (re-exported from
`index.ts`; log it in `docs/STATUS.md` "Shared contract changes"):

```ts
export type EvidenceLevel = 'documented' | 'to-confirm' | 'to-check' | 'unverified';
export type ScenarioId = 'doublon' | 'manquante' | 'incoherente';
export type DecisionChoice = 'accept' | 'leave';

export interface EvidenceRow {
  n: number;                 // 1-based, as shown
  label: string;
  url: string;
  domain: string | null;
  date: string | null;
  year: number;
  counted: boolean;
  note: string;              // « compte », « sans date », « même site que la source n°1 », …
  change: string | null;     // scenario tag: « ajoutée », « date supprimée », « année modifiée »
}

export interface EvidenceResult {
  count: number;             // naive: cited sources; rule: independent sources
  years: number[];
  level: EvidenceLevel;
  label: string;             // French level label
  sentence: string;          // « 2 sources indépendantes → Documenté »
}

export interface EnqueteScenario {
  id: ScenarioId;
  title: string;             // « Doublon »
  anomaly: string;           // « La même encyclopédie citée deux fois »
  rows: EvidenceRow[];
  initial: EvidenceResult;   // comptage naïf
  corrected: EvidenceResult; // la règle
  rule: 1 | 2 | 3;
  correction: string;        // proposed correction, one sentence
}

export interface Enquete {
  exhibit: { id: string; title: string; year: number; status: Status };
  rule: string[];            // the 4 sentences
  rows: EvidenceRow[];
  result: EvidenceResult;
  scenarios: EnqueteScenario[];
}

export interface EnqueteDecision {
  id: string;
  exhibitId: string;
  scenario: ScenarioId;
  choice: DecisionChoice;
  reason: string;            // trimmed, e-mails and phones masked
  at: string;                // ISO 8601
  initial: { count: number; level: EvidenceLevel };
  corrected: { count: number; level: EvidenceLevel };
}
```

Routes (`apps/api/src/enquete/routes.ts`, `registerEnqueteRoutes(app,
{ store?, adminToken? })`, registered in the `routes` hook of
`apps/api/src/index.ts`):

```
GET    /api/enquete/:id             → 200 Enquete; 404 if the exhibit has no enquête
GET    /api/enquete/:id/decisions   → 200 EnqueteDecision[] (newest first, max 50); 404 as above
POST   /api/enquete/:id/decision    → 201 EnqueteDecision
         body JSON { scenario, choice, reason }   (express.json, limit 4 kb)
         400 { error } in French: unknown scenario, unknown choice,
             reason shorter than 10 or longer than 200 characters
         404 as above
DELETE /api/enquete/decisions       → 204, header Authorization: Bearer $ADMIN_TOKEN;
                                       401 if wrong; 404 if ADMIN_TOKEN is unset
```

- Enquêtes exist only for the ids in `ENQUETES` (tonight: `regard-webb`).
  Other exhibits return 404, and their pages show no link.
- Decision store: `MemoryDecisionStore` (`add`, `list(exhibitId, limit)`,
  `reset`), at most 500 entries (oldest dropped), same pattern as the
  registre's `MemoryClaimStore`. Kept until the next redeploy.
- The reason is trimmed, then e-mails and phone numbers are masked with the
  registre's masks (`EMAIL_MASK`, `PHONE_MASK` from
  `apps/api/src/verificateur/registre.ts`, on `main` once the registre is
  merged).
- Service worker: `/api/enquete*` is **network only** (already in the Getlink
  spec). Offline, the page says « L'enquête a besoin du réseau. »

Pure modules (no I/O, no clock, no randomness):

- `apps/api/src/enquete/rule.ts`: `rowsFromExhibit`, `naiveIndex`,
  `evidenceIndex`, `RULE_TEXT`, `LEVEL_LABELS`.
- `apps/api/src/enquete/scenarios.ts`: `ENQUETES` (id → scenario
  definitions), `buildEnquete(exhibit): Enquete | null`.
- The clock and the id generator are injected into the store (tests pass
  fixed values).

## Web page (`/expo/:id/enquete`)

New files only, in `apps/web/src/enquete/`: `EnquetePage.tsx`,
`strings.ts` (French strings, its own file while Nour's i18n migration is in
progress), `api.ts` (fetch helpers with a 10 s timeout), `config.ts`
(`ENQUETE_IDS = ['regard-webb']`, `hasEnquete(id)`, `enquetePath(id)`,
`enqueteLinkLabel`). CSS: reuse the museum classes (`panel`, `button`,
`sources`); new classes in `enquete.css` imported by the page.

Layout, top to bottom (one column on a phone):

1. **Header**: « Enquête · Un nouvel œil dans le ciel (2021) »; lead « Peut-on
   faire confiance à ce statut ? Voici les preuves, la règle et trois
   anomalies rejouées sur une copie des données. »; link « ← Revenir à
   l'œuvre ».
2. **Le résultat**: a panel with « Indice de preuve : 2 sources indépendantes
   → Documenté », using the museum's `StatusBadge` look for the level.
3. **La règle**: the 4 sentences as an ordered list.
4. **Les sources**: a table (caption « Les sources de l'œuvre (données réelles
   du musée) »), columns N°, Source (link, new tab), Site, Date, Année,
   Contribution. On narrow screens it scrolls horizontally inside its panel.
   Footnote: « Chaque source est citée pour l'année de l'œuvre. »
5. **Rejouer une anomalie**: three buttons (Doublon, Manquante, Incohérente,
   `aria-pressed`). The selected scenario shows its anomaly sentence, « Copie
   de travail : les vraies données ne changent pas », the table with the
   changed row tagged, then two cards side by side: « Résultat initial
   (comptage naïf) » and « Résultat estimé après correction », then « La règle
   n°{n} a changé le résultat » and the proposed correction.
6. **Votre décision** (for the selected scenario): two radio buttons
   « Accepter la correction » / « Laisser à vérifier », a textarea « Votre
   raison (10 à 200 caractères) » with a live counter, « Enregistrer la
   décision » (disabled until valid), the sentence on what a decision does,
   and an `aria-live` confirmation. A network failure shows « L'enregistrement
   a besoin du réseau. Réessayez. » and keeps the text.
7. **Journal des décisions**: newest first: time (`HH:MM`, Europe/Paris),
   scenario, choice, reason, « 3 → 2 sources, Documenté → Documenté ».
   Empty: « Aucune décision pour l'instant. »

### Lines for Nour (she owns `App.tsx` and `ExhibitPage.tsx`)

In `apps/web/src/App.tsx`:

```tsx
import { EnquetePage } from './enquete/EnquetePage';
```

```tsx
        <Route path="expo/:id/enquete" element={<EnquetePage />} />
```

(next to `<Route path="expo/:id" … />`).

In `apps/web/src/pages/ExhibitPage.tsx`:

```tsx
import { enqueteLinkLabel, enquetePath, hasEnquete } from '../enquete/config';
```

and at the end of the sources `<section>`, just before `</section>`:

```tsx
        {hasEnquete(exhibit.id) && (
          <p className="sources__why">
            <Link to={enquetePath(exhibit.id)}>{enqueteLinkLabel}</Link>
          </p>
        )}
```

`enqueteLinkLabel` is « Pourquoi ce statut ? ». Plus the NASA source in
`mockExhibits.ts` (see "Data change"). When Nour's i18n lands, the label
moves to `fr.ts` / `en.ts`.

## curl (`/expo/:id/enquete`, Hedil's curl kit)

Same negotiation as `/expo/:id` (browsers get the page through the SPA
fallback, curl gets text). A pure renderer `renderEnquete(ctx, enquete,
decisions)` in `apps/api/src/curl/`. Checked at 80 columns with a 39-character
host:

```
  ENQUÊTE · UN NOUVEL ŒIL DANS LE CIEL (2021)
  ═══════════════════════════════════════════
  Peut-on faire confiance à ce statut ? Voici les preuves, la règle et trois
  anomalies rejouées sur une copie des données.

  INDICE DE PREUVE : 2 sources indépendantes → [ Documenté ]

  LA RÈGLE
  1. Une source compte si elle a une adresse valide et une date.
  2. Plusieurs pages d'un même site comptent pour une seule source.
  3. Si les sources retenues donnent des années différentes : À vérifier.
  4. Sinon : 2 sources ou plus, Documenté ; 1, À confirmer ; 0, Non vérifié.

  LES SOURCES (données réelles du musée)
  1. Télescope spatial James Webb (Wikipédia, en anglais)
     wikipedia.org · consultée le 03/12/2026 · année 2021 · compte
  2. James Webb Space Telescope (NASA)
     nasa.gov · consultée le 03/12/2026 · année 2021 · compte

── Rejouer une anomalie (copie : les vraies données ne changent pas) ──────────

  DOUBLON · la même encyclopédie citée deux fois
  + Télescope spatial James-Webb (Wikipédia, en français) · wikipedia.org
    Initial (comptage naïf)      3 sources                → Documenté
    Après correction (règle 2)   2 sources indépendantes  → Documenté

  MANQUANTE · la source NASA perd sa date
  ~ James Webb Space Telescope (NASA) · sans date
    Initial (comptage naïf)      2 sources                → Documenté
    Après correction (règle 1)   1 source indépendante    → À confirmer

  INCOHÉRENTE · la NASA donne 2022 (premières images) au lieu de 2021
  ~ James Webb Space Telescope (NASA) · année 2022
    Initial (comptage naïf)      2 sources                → Documenté
    Après correction (règle 3)   années 2021 et 2022      → À vérifier

  JOURNAL DES DÉCISIONS (5 dernières)
  04/12 01:12 · Manquante · Accepter la correction
    « Une source sans date ne peut pas être contrôlée dans le temps. »

── Commandes ──────────────────────────────────────────────────────────────────
  # Revenir à l'œuvre
  curl -s {site}/expo/regard-webb
  # Toutes les commandes
  curl -s {site}/aide
```

The `/expo/regard-webb` curl screen gets one more command: « # Pourquoi ce
statut ? » → `curl -s {site}/expo/regard-webb/enquete` (74 columns with the
long host). Deciding from curl is not in scope (see the cut list).

## Tests (Vitest)

1. **Baseline**: `regard-webb` → naive 2; rule 2, `documented`, sentence
   « 2 sources indépendantes → Documenté »; both rows « compte ».
2. **Doublon**: naive 3 `documented`; rule 2 `documented`; row 3 « même site
   que la source n°1 », tag « ajoutée ».
3. **Manquante**: naive 2 `documented`; rule 1 `to-confirm`; row 2 « sans
   date ».
4. **Incohérente**: naive 2 `documented`; rule `to-check`, years
   `[2021, 2022]`.
5. **No mutation**: the input rows (deep-frozen) and `getExhibit('regard-webb')`
   are identical after building all scenarios.
6. **Edges**: 0 sources → `unverified`; an invalid URL → « adresse invalide »;
   an uncounted duplicate with another year does not trigger rule 3;
   `data.gouv.fr` + `insee.gouv.fr` → 2.
7. **Decisions**: 400 on unknown scenario / choice, reason of 9 and 201
   characters (after trim); 201 stores and returns it; e-mail and phone
   masked; list newest first, max 50; 500-entry cap; reset 404 / 401 / 204.
8. **Routes**: `GET /api/enquete/regard-webb` matches the shared type;
   `GET /api/enquete/le-prompt` and an unknown id → 404.
9. **curl**: every line of the enquête screen ≤ 80 columns with the long
   host; its printed commands added to Hedil's command sweep.

## Branch plan

- Now: `feat/data-detective` from `origin/feat/curl` (it has `data.ts`, the
  museum routes and the curl kit). Never rebase.
- When the registre is on `main` (about 00:30) and again when `feat/curl` is
  merged (about 01:00): `git merge origin/main` into `feat/data-detective`.
  Task 4 needs the registre's masks, so it starts after the first merge.
- Open the PR to `main` only after `feat/curl` is merged, so it shows only
  Data Detective. Houssem merges.
- Hedil's curl task 4 (Level 3) comes first when the registre lands; Data
  Detective resumes after it.
- Shared files (`packages/shared`, `index.ts`) in small separate commits,
  logged in `docs/STATUS.md`.

## Tasks (Hedil, in order)

1. **Rule, scenarios and data** (35 min): shared types, the NASA source in
   `data.ts`, `rule.ts`, `scenarios.ts`, tests 1–6; send Nour her lines.
   *Done when* tests 1–6 pass with the exact numbers above.
2. **GET route** (10 min): `GET /api/enquete/:id`, registered in `index.ts`,
   test 8. *Done when* `curl -s localhost:3000/api/enquete/regard-webb`
   returns the enquête.
3. **Web page, read-only** (30 min): sections 1–5 of the layout, `config.ts`,
   `strings.ts`, `api.ts`. *Done when* the page shows the result, the rule, the
   sources and the 3 scenarios with their numbers, on desktop and phone.
4. **Decisions API** (20 min, after merging `main` with the registre):
   store, POST / GET / DELETE, test 7. *Done when* a POST then a GET shows
   the decision, and a reload of the server empties it.
5. **Decision form and journal** (20 min): sections 6–7. *Done when* a
   decision with its reason appears in the journal and stays after a page
   reload.
6. **curl screen** (20 min): `renderEnquete`, the route, the command on
   `/expo/regard-webb`, test 9. *Done when* the screen above prints at 80
   columns.
7. **Deployed check and docs** (10 min): on the deployed URL, run the 3
   scenarios and one decision in the browser, the curl screen, then the admin
   reset; update `docs/STATUS.md` and the `docs/CONCEPT.md` challenge row
   (owner Hedil, demo `/expo/regard-webb/enquete`). *Done when* all of it
   works on the deployed URL.

**Estimate**: about 2 h 25 for everything. The 1 h 30 budget is only reached
with cuts 1–3 below (about 1 h 50). With a start around 00:15 and curl task 4
in between, it fits before the 04:00 freeze.

## Cut list (cut in this order)

1. The journal in the curl screen (curl shows the proof and scenarios only).
2. The curl screen itself (task 6); `/aide` points to the web page.
3. The live character counter and the side-by-side layout (cards stacked).
4. The admin reset route (redeploying clears the memory store anyway).

Never cut: the rule, the source table, the 3 scenarios with exact numbers,
the decision with its reason and the journal, the copy-only guarantee and its
test.

Out of scope tonight: deciding from curl (`POST` with `scenario`, `choix`,
`raison`), enquêtes on other exhibits, persistence across redeploys, AI.

## Risks

- **Museum data in two copies** (`data.ts` and Nour's `mockExhibits.ts`): the
  NASA source must be in both, or the exhibit page and the enquête disagree.
  Fixed for good by the single-source decision planned around 01:00.
- **Other documented exhibits have one source**: the rule would call them « À
  confirmer » while the museum says « Documenté ». Tonight only `regard-webb`
  has an enquête and a link.
- **Memory store**: decisions are lost on redeploy. Do not deploy after the
  jury's decisions; reset with `ADMIN_TOKEN` just before the demo.
- **Public POST**: capped store, 200-character reasons, masked contacts. No
  rate limit tonight.
- **Branch dependency**: if `feat/curl` slips, the PR waits; tasks 1–3 do not
  depend on the registre.
- **Offline**: the enquête is network only; the page says so.

## Questions (for Houssem)

1. OK to add the NASA page as the second source of `regard-webb`, in both data
   copies? (Checked: it exists and dates the launch to December 2021.)
2. Doublon: you chose 3 → 2 sources, where the level stays « Documenté ». The
   effect is real (the count was inflated) but the status does not move. Keep
   it, or start Doublon from Wikipédia alone (naive 2 → Documenté, rule 1 → À
   confirmer) so the status visibly changes?
3. Later, should the non-devs add a second real source to the other
   documented exhibits so they can get an enquête too?
