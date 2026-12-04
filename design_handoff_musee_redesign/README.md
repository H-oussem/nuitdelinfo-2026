# Handoff : refonte visuelle — Le Musée des Mémoires du Futur

> Pour : le développeur qui implémente dans le repo `nuitdelinfo-2026` (`apps/web`, React 19 + Vite).
> Langue de l'UI : français. Fidélité : **haute fidélité (hi-fi)** — couleurs, typo, espacements, animations sont finaux.

---

## 1. À lire en premier

- `prototype/Musee-des-Memoires-du-Futur.dc.html` est une **maquette de référence en HTML**, pas du code de production. Ouvre-la dans un navigateur (garde `support.js`, `image-slot.js` et `assets/` à côté) pour voir le rendu et les animations réelles.
- Le travail consiste à **recréer ce design dans `apps/web`** avec les patterns existants (React, `react-router-dom`, `styles.css`, i18n `fr.ts`), sans toucher au serveur.
- Toutes les valeurs (hex, tailles, durées, easings) sont dans le fichier prototype en styles inline : en cas de doute, **le fichier prototype fait foi**. Ce README les résume.
- ⚠️ `AGENTS.md` impose de suivre `docs/CONCEPT.md`. Ce redesign **change la direction visuelle** (palette, polices). Mettre à jour la section *Visual direction* de `docs/CONCEPT.md` (voir §9) **dans un commit séparé** avant d'implémenter.
- Le texte doit vivre dans `apps/web/src/i18n/fr.ts` (règle du repo : pas de texte en dur). Tous les nouveaux textes sont listés §8.

---

## 2. Vue d'ensemble

Une seule page d'accueil longue, précédée d'un **portail d'entrée**, plus les vues Salle et Œuvre (déjà existantes, restylées).

Ordre de l'accueil (de haut en bas) :

1. **Portail d'entrée** (overlay plein écran, avant tout)
2. **Chrome fixe** : règle du temps (gauche) + pilastre (droite) + header
3. **Hero** : titre qui se dissout + montre qui s'efface + reliques en orbite + ticket d'entrée
4. **Le musée en une phrase** + **L'histoire derrière le musée** (3 étapes I/II/III)
5. **Un temple pour cinq salles** (colonnade + 2 statues)
6. **Comment lire une œuvre** (3 états + cachets)
7. **Tous les fils** (frise sticky pilotée par le scroll)
8. **L'arbre des 5 défis** (branche + 5 feuilles)
9. **Les hasards heureux** (expo éphémère)
10. **Bandeau final « Le temps presse »** + footer

Entre chaque section : **séparateur à denticules** (voir §6.12).

---

## 3. Design tokens

### Couleurs
| Rôle | Hex |
|---|---|
| Fond (marbre clair) | `#F4F4EF` |
| Surface (cartes) | `#FFFFFF` |
| Encre (texte principal, fonds sombres) | `#0F1A17` |
| Texte atténué | `#4F5B55` |
| Filets / bordures | `#D3D8D1` (fins), `#C9D0CA`, `#AEB8B0` (marbre) , `#E1E5DF` (très léger) |
| **Passé / histoire** (vert malachite) | `#0F7B63` — hover `#0B5E4B` |
| **Futur** (violet) | `#6B4BDE` — texte foncé `#5B3FD0`, clair `#9B84F2`, très clair `#B7A6FF` |
| Vert clair sur fond sombre | `#7FD6BE`, `#9FE0CC` |
| Laiton (clé, anneaux du portail) | `#B8A06A`, clair `#E3CC8E`, foncé `#8A7240` |
| Statut Documenté | `#1E6B3A` |
| Statut Projeté | `#5B3FD0` |
| Statut Fiction | `#A02C8C` |
| Statut Non vérifié | `#A8531A` |

Gradient « marbre » (colonnes, socles, fronton) :
`linear-gradient(90deg,#BCC5BE,#F3F5F0 28%,#FFFFFF 44%,#DCE2DC 74%,#AEB8B0)`
Cannelures : `repeating-linear-gradient(90deg,transparent 0 9px,rgba(15,26,23,.10) 10px 11px)` posé par-dessus.

Fond de page :
`radial-gradient(ellipse 80% 50% at 50% -5%,#FFFFFF 0%,transparent 70%), repeating-linear-gradient(115deg,transparent 0 140px,rgba(15,123,99,.025) 141px 142px,transparent 143px 290px), #F4F4EF`

Règle : **vert = passé/aujourd'hui, violet = futur**. Tout élément daté > 2026 est violet et légèrement estompé (opacité/flou), mais **toujours lisible**.

### Typographie (3 polices, Google Fonts → à auto-héberger via `@fontsource`)
| Usage | Police | Notes |
|---|---|---|
| Titres, chiffres, années, numéros romains | **Young Serif** (400 uniquement) | ne jamais mettre de `font-weight` ni d'italique (faux gras) |
| Texte courant, UI | **Hanken Grotesk** 400 / 600 | corps 18px, line-height 1.6 |
| Écriture manuscrite (légendes, feuilles) | **Caveat** 500 / 600 | 17–21px |
| Terminal | `ui-monospace, Consolas, monospace` | |

Paquets : `@fontsource/young-serif`, `@fontsource/hanken-grotesk`, `@fontsource/caveat`.

Échelle : h1 hero `clamp(2.6rem,6vw,5rem)` lh 1.06 · h2 sections `clamp(2.1rem,4.6vw,3.2rem)` lh 1.05 · eyebrow 16px / 600 / letter-spacing .16em / uppercase / `#0F7B63` · corps 18px · petits textes 15–16px.

### Divers
- Coins : quasi tout est **carré** (0 radius). Exceptions : pilules de statut (999px), boutons des feuilles (999px), étiquettes de frise (24px).
- Ombres : `0 8px 18px -12px rgba(15,26,23,.45)` (cartes), `0 30px 60px -20px rgba(15,26,23,.35)` (montre).
- Liens : `a{color:#0F7B63} a:hover{color:#0B5E4B}`.
- Barre de défilement du navigateur **masquée** : `html{scrollbar-width:none} html::-webkit-scrollbar{display:none}` (la règle du temps la remplace).
- `@media (prefers-reduced-motion:reduce){*{animation:none!important}}` + chaque séquence JS a son fallback (voir §7).

---

## 4. Chrome global

### 4.1 Mise en page
Le conteneur racine a `padding-left:64px; padding-right:80px; overflow-x:clip` (pour laisser la place aux 2 bandes fixes). Contenu : `max-width:1200px; margin:0 auto; padding:0 clamp(20px,4vw,56px)`.

### 4.2 Règle du temps (bord gauche, `position:fixed`, largeur 64px)
- Fond `#F4F4EF`, filet droit `#D3D8D1`.
- Axe vertical (2px, collé à droite) : vert `#0F7B63` de 5% à 50% de la hauteur, puis violet dégradé vers transparent de 50% à 95%.
- Graduations 2006→2046 : position `top = 5% + (année-2006)/40 × 90%`. Majeures (2006, 2010, 2015… 2040, 2046 — **pas 2045**) 18×2px avec label 12px ; mineures 9×1px. Futur : violet, opacité `max(.25, 1-(année-2026)×.035)`.
- Trait pointillé horizontal (2px dashed `#0F7B63`) à 50% = 2026.
- **Curseur** : flèche (clip-path pentagone) 22px de haut, fond vert puis violet après 2026, texte blanc 13px/600 = année courante, point blanc 6px. Position = progression de scroll de la page (0→1) mappée sur 2006→2046. `transition: top .12s linear`. Mise à jour scroll via `requestAnimationFrame`.

### 4.3 Pilastre (bord droit, `position:fixed`, largeur 80px)
Chapiteau (20px, marbre, déborde de 8px à gauche) + filet vert 3px, fût cannelé marbre qui vire au violet vers le bas (`linear-gradient(180deg,transparent 40%,rgba(107,75,222,.42))` par-dessus), lignes de balayage animées sur la moitié basse (`scan` 3s linear infinite), base 22px. Inscription verticale centrée (`writing-mode:vertical-rl`) : **« Memoria futuri · MMXXVI »**, Young Serif 17px, letter-spacing .4em, `rgba(15,26,23,.38)`.

### 4.4 Header
`padding:20px clamp(20px,4vw,56px)`, filet bas `#D3D8D1`, flex wrap, space-between.
- Marque : losange 16px (rotate 45°, bordure verte, point central) + « Mémoires du Futur » Young Serif 26px, `white-space:nowrap`.
- Nav (gap 4px 18px, liens 17px `#4F5B55` → hover `#0F1A17`, nowrap) : Comprendre · Les salles · Les fils du temps · Visite guidée · Les hasards heureux. Chaque lien scrolle vers l'ancre correspondante (`#comprendre`, `#salles`, `#fils`, `#ephemere`), Visite guidée → première œuvre de la visite.
- **Bouton « Espace jury · Les 5 défis »** (à droite) : fond `#6B4BDE` → hover `#5B3FD0`, texte blanc 16px/600, min-height 44px, médaillon blanc 28px avec « J » violet. Scrolle vers `#defis`.

---

## 5. Portail d'entrée (nouveau composant `EntrancePortal`)

Overlay `position:fixed; inset:0; z-index:200`, fond `radial-gradient(ellipse 90% 70% at 50% 40%,#FFFFFF,#ECEFEA 60%,#DDE3DC)`. Le défilement de la page est **bloqué** (`document.documentElement.style.overflow='hidden'`) tant que le portail est affiché. Le site dessous est rendu normalement.

### Composition (colonne centrée)
Façade : `width:min(90vw,1080px); height:min(96vh,900px)`, flex column :
1. **Fronton** : triangle (`clip-path:polygon(0 100%,50% 0,100% 100%)`) marbre, hauteur `clamp(64px,12vh,120px)`, triangle intérieur `#ECEFEA` inset 3% / 12px, losange vert 16px au centre-bas.
2. **Architrave** : bande `#0F1A17`, texte « Museum memoriarum futuri · MMXXVI » `#F4F4EF`, 11–14px, 600, letter-spacing .32em, uppercase.
3. **Rangée centrale** (flex:1) : colonne gauche (`clamp(56px,7vw,110px)` : chapiteau 14px + fût cannelé 76% de large + base 16px) · **encadrement de porte** (marbre clair `linear-gradient(180deg,#E4E8E2,#CFD6CF)`, padding 12px 12px 0) · colonne droite.
4. **Marches** : 3 bandes de 12px `#C9D0CA`, `#B9C2BB`, `#A9B3AB`.

### L'ouverture de porte (dans l'encadrement)
- Intérieur : `radial-gradient(ellipse at 50% 55%,#2A4A40,#0C1512 60%,#050807)`, `perspective:2200px`.
- **Halo** derrière : `radial-gradient(… rgba(127,214,190,.55), rgba(155,132,242,.25) 45%, transparent 75%)`, opacité .35 au repos.
- **Deux battants** (50% chacun) en bronze vert-noir : `linear-gradient(100deg|260deg,#22342E,#15221E 45%,#0F1A17)`, 2 panneaux moulurés empilés (bordure `rgba(232,240,236,.14)`, ombres internes), **anneau en laiton** 30px (bordure 3px `#B8A06A`) + clou 10px, placés à 80% de la hauteur près de la fente.
- **Fente lumineuse** centrale : 2px, dégradé vert→violet, `box-shadow:0 0 14px 3px rgba(127,214,190,.6)`, animation `seamGlow` 3s.
- **Texte** (overlay centré, voile `radial-gradient(ellipse 60% 55% at 50% 48%,rgba(8,14,12,.82),rgba(8,14,12,.35) 70%,transparent)`) :
  - « Nuit de l'Info 2026 » — 15px, 600, letter-spacing .24em, uppercase, `#7FD6BE`, nowrap
  - « Bienvenue au » — Young Serif `clamp(1.1rem,2.2vw,1.6rem)`, `#E8EFEA`
  - « Musée des Mémoires du Futur » — Young Serif `clamp(1.9rem,4.2vw,3.4rem)`, blanc, max 14ch, text-shadow
  - « Les réussites de l'Humanité, de 2006 à 2046. » — `clamp(15px,1.5vw,18px)`, `#E1E9E4`
  - **La clé** (bouton) : clé ancienne en laiton 180×66 (anneau 62px avec trou + losange, tige 120×10, collet, 2 dents) ; légende « Tournez la clé » (Young Serif 22px) + « pour ouvrir le musée » (13px uppercase `#7FD6BE`). Au repos : `keyFloat` 3s alternate + halo doré. `aria-label="Tourner la clé pour entrer dans le musée"`.
- Lien « Entrer directement » : en haut à droite, pastille blanche translucide, 15px souligné.

### Séquence au clic (≈ 3,15 s)
| t (s) | Action |
|---|---|
| 0 → 0.8 | Clé : avance de 18px (35%), puis `scaleY(.18)` = elle « tourne » (`keyTurn`, cubic-bezier(.5,0,.3,1)) ; halo doré 8→18px |
| 0.55 → 1.0 | Texte : opacité 0 + scale .96 |
| 0.9 → 2.1 | Halo intérieur : opacité .35 → 1 ; fente s'efface |
| 0.95 → 2.65 | Battants : `rotateY(-108deg)` (gauche, origine gauche) / `rotateY(108deg)` (droite, origine droite), 1.7s cubic-bezier(.55,0,.2,1) |
| 1.1 → 3.3 | Façade : `scale(1.35)` (on « entre »), 2.2s cubic-bezier(.6,0,.3,1) |
| 2.3 → 3.1 | Overlay : opacité 0 (`portalOut`) |
| 3.15 | État `gone` : overlay démonté, scroll débloqué |

- « Entrer directement » **ou** `prefers-reduced-motion` : fondu de l'overlay en .45s puis `gone`.
- Le portail réapparaît à chaque chargement de page (pas de mémorisation). Clavier : la clé est un `<button>` (Entrée/Espace).

---

## 6. Sections de l'accueil

### 6.1 Hero
Flex wrap, gap 48px, `padding: clamp(32px,6vw,80px) 0 clamp(48px,7vw,96px)`.

**Colonne texte** (flex 1 1 380px) :
- Eyebrow avec trait 40px : « MMVI — MMXLVI · Les réussites de l'Humanité »
- h1 : « Le Musée des » (encre) **Mémoires** (`#0F7B63`) **du Futur** (`#6B4BDE`). « du Futur » est découpé lettre par lettre (`display:inline-block`), chaque lettre `dissolve` 7s ease-in-out infinite, délai `i×0.11s` (s'envole avec flou vers +26px/-18px puis revient). `aria-label="du Futur"` sur le conteneur.
- 2 paragraphes `#4F5B55` (texte existant `fr.ts → home.story`).
- Phrase « Vos souvenirs du futur s'effacent. Le temps presse. » Young Serif `clamp(1.5rem,3.4vw,2rem)` violet.
- Boutons : « Commencer la visite » (fond vert, texte `#F4F4EF`, 56px de haut, padding 0 34px, 19px/600) + « Entrer dans les salles » (bordure verte).

**Colonne objet** (flex 1 1 320px) — **la montre qui s'efface** :
- Disque `min(100%,27rem)` carré, fond `radial-gradient(circle at 50% 38%,#FFFFFF,#E8EDE7 72%)`, double liseré interne, couronne marbre 34×26 en haut.
- Le **boîtier** a un masque `linear-gradient(90deg,#000 50%,transparent 104%)` (le côté futur se dissout) ; le **cadran** un masque `linear-gradient(90deg,#000 48%,rgba(0,0,0,.28) 100%)`.
- 41 graduations 2006→2046 : angle `(année-2026)×6.75°` (2026 en haut, 2006 à -135°, 2046 à +135°), majeures tous les 5 ans. Futur violet, opacité `max(.14,1-(année-2026)×.045)`.
- Anneau pointillé interne (inset 25%), points d'œuvres sur rayon 37% au même angle (16px, vert/violet).
- Aiguille verte (2px, 44% de haut, pivot au centre) : `spin` 60s linear infinite.
- Centre : « 2026 » Young Serif `clamp(3rem,9vw,5rem)` + « aujourd'hui » 16px uppercase vert. Repère noir 2×30px en haut. Labels « 2006 » / « 2046 ».
- **22 particules** (carrés 3–7px, vert 1/3, violet 2/3) réparties sur le bord droit (angle -62°→108°, rayon 44–52%), animations `drift1/2/3` 5–10s ease-out, délais négatifs échelonnés.
- **Reliques en orbite** : anneau pointillé `inset:-6%`, 6 médaillons ronds 62px (image-slot, à remplir par des images) placés à l'angle de leur année sur rayon 56%, cartel 12px dessous (« 2006 · Le nuage », « 2015 · Accord de Paris », « 2021 · Télescope Webb », « 2034 · Interface invisible », « 2038 · Jardin des voisins », « 2046 · Mémoire partagée »). Futur : flou 1.2px, désaturé, cartel violet. Animation `bob` 3–5s alternate.
- **Ticket d'entrée** sous la montre (rotate -4°, drop-shadow) : talon principal 15.5rem (« Musée des Mémoires du Futur » / « Admission » Young Serif 34px / « Visite 2006 → 2046 » / « Valable jusqu'à l'effacement » + « N° MMXXVI·0412 » mono) + perforation pointillée + **talon vert 3.6rem** (« Entrée » vertical + code-barres). Encoches demi-cercles via `mask: radial-gradient(...)`. Survol : le talon se détache (`translate(10px,6px) rotate(12deg)`, transition .35s cubic-bezier(.3,1.6,.5,1)). Clic → visite guidée.

### 6.2 Le musée en une phrase + L'histoire derrière le musée (`#comprendre`)
- Bandeau sombre `#0F1A17`, padding `clamp(28px,4vw,56px)` : eyebrow « Le musée en une phrase » (`#7FD6BE`) + phrase Young Serif `clamp(1.7rem,3.8vw,2.9rem)` : « Un musée en ligne qui expose **les réussites de l'Humanité** (`#7FD6BE`), d'hier, d'aujourd'hui et de demain, reliées entre elles par des **fils du temps** (`#B7A6FF`). »
- Titre « Un voyage de vingt ans, rapporté en cinq salles » + sous-titre Young Serif « Nous avons voyagé. Nous avons rapporté. *Nous oublions.* » (dernier mot violet).
- **Fil du voyage** : grille 3 colonnes (`minmax(15rem,1fr)`), trait gris 3px en haut + trait coloré animé (vert→violet→vert). Chaque station : pastille 24px + date dessous (15px uppercase, nowrap) : « 2026 · La nuit du prompt », « 2046 · Le futur », « 2026 · Le retour ».
- 3 cartes :
  - **I Le saut** (fond `#0F1A17`) : terminal (`$ prompt` / `> Montre-nous 2046` tapé + curseur violet), texte avec « **un prompt** », lien « Voir l'œuvre « Le prompt » → » (`#7FD6BE`).
  - **II Le butin** (fond blanc→`#EEF2ED`) : temple miniature (fronton + architrave + 5 colonnes avec les noms des salles verticaux), lien « Entrer dans les salles → ».
  - **III L'effacement** (fond `radial-gradient(ellipse at 50% 30%,#F1ECFF,#E3DAFF 70%,#D6CAFB)`, voile blanc interne) : grand sablier 64×128 (clip-path triangles, sable violet `sandTop`/`sandBottom` 9s), lien « Commencer la visite → ».
- **Animation au scroll (rejouée à chaque entrée)** : quand le bloc entre dans 15–80% du viewport → trait coloré `scaleX(0→1)` 1.8s cubic-bezier(.6,0,.2,1) ; cartes opacité 0→1 + translateY(28→0) 0.7s, délais 0.15 / 0.75 / 1.35s ; pastilles se colorent au même rythme ; texte du terminal tapé `width:0→17ch` steps(17) 1.4s (délai .5s) ; lueur violette douce sur la carte I à 2.1s. En sortie : reset rapide (.3s, sans délai).

### 6.3 Un temple pour cinq salles (`#salles`)
- Rangée flex : **statue gauche** · **temple** (flex 1 1 520px) · **statue droite**.
- Temple : fronton marbre 110px (triangle + losange vert) → architrave sombre « Les réussites de l'Humanité · MMVI — MMXLVI » (letter-spacing .34em) → **5 colonnes sur une seule ligne** (`repeat(5,minmax(0,1fr))`, gap `clamp(8px,1.6vw,20px)`), toutes **même hauteur 17rem** → 3 marches (stylobate) → sol en damier en perspective (`conic-gradient` 56px, `perspective(380px) rotateX(52deg)`, masque fondu).
- Colonne : abaque marbre 16px → échine arrondie 84% → filet vert 5px → fût cannelé 74% (médaillon numéral romain 46px en haut ; **plaque sombre** en bas : nom `clamp(14px,1.6vw,24px)` avec `hyphens:auto` lang fr, période `#9FE0CC`, nombre d'œuvres) → tore → plinthe. Survol : `drop-shadow(0 10px 24px rgba(15,123,99,.35))`. Clic → page Salle.
- Période : si une seule année, afficher « 2020 » (pas « 2020 → 2020 »).
- **Statues** (niche arrondie 22rem, socle, cartel) :
  - Gauche — photo Victoire de Samothrace (Wikimedia Commons, **CC0** : `https://commons.wikimedia.org/wiki/File:Victoire_de_Samothrace_-_Musee_du_Louvre_-_20190812.jpg`), cartel « Victoire de Samothrace · vers 190 av. J.-C. · marbre de Paros · Passé · gardienne du temple ».
  - Droite — `assets/victoire-2046.jpeg` (version aluminium fournie par l'équipe), reflet animé (`shine` 5s, bande blanche en soft-light), cartel pointillé violet « Victoire, version 2046 · 2046 · aluminium brossé · Futur · souvenir qui s'efface ».

### 6.4 Comment lire une œuvre (`#lire`)
- 3 cartes en ligne reliées par « → » : **Passé · 2006 → 2025 / Net** (badge Documenté) · **Présent · 2026 / Aujourd'hui** (double liseré, badge Non vérifié) · **Futur · 2027 → 2046 / Estompé** (pointillés violets, opacité .78, badges Projeté + Fiction).
- 2 cartes texte : « Un fil, pas une liste » / « Honnêteté radicale ».
- **Les cachets du musée** (carte blanche) : 4 tampons ronds 128px (double cercle : plein 3px + pointillé interne), glyphe 30px + libellé 14px/700 uppercase + « MMXXVI », légèrement inclinés (-8°, 6°, -4°, 9°), phrase dessous :
  - ● Documenté `#1E6B3A` — « Arrivé et sourcé : vous pouvez le vérifier. »
  - ◐ Projeté `#5B3FD0` — « Une suite plausible de ce qui existe déjà. »
  - ✦ Fiction `#A02C8C` — « Un rêve assumé, pour ouvrir l'imagination. »
  - ? Non vérifié `#A8531A` — « Rapporté de 2046, sans preuve pour l'instant. »
  - **Animation (rejouée)** : de `scale(1.7) rotate(-24deg) opacity 0` à leur pose finale, `transform .45s cubic-bezier(.3,1.7,.5,1)`, délais `0.2 + i×0.35s` (effet coup de tampon).

### 6.5 Tous les fils (`#fils`) — frise sticky
- Section `height:300vh`. Titre + intro normaux, puis le bloc frise `position:sticky; top:max(16px, calc(50vh - 260px))` (**centré verticalement**), fond `#F4F4EF`.
- Frise : marge gauche `clamp(92px,11vw,128px)` (colonne des noms de salles, 14px uppercase 600, alignés à droite). Ligne pointillée verticale 2026 + label « 2026, aujourd'hui ».
- 5 lignes (une par salle), **hauteur 84px**, trait gris 2px à 40px + trait coloré de progression (vert jusqu'à 2026 puis violet).
- Étiquettes d'invention : pastille sur la ligne (18px) + étiquette pilule (max 10rem, 1 ligne, ellipsis, `title` = texte complet), année en couleur + titre 14px/600. Placement haut/bas calculé pour éviter les collisions (largeur estimée 0.3 de la piste). Futur : bordure pointillée `#B9A9F2`.
- **Pilotage par le scroll** : `T = 2006 + clamp(0,1, (stickyTop - rect.top - headOffset) / (rect.height - headOffset - innerHeight - 72)) × 40`, où `headOffset` = bas du paragraphe d'intro − haut de la section (ne pas utiliser `offsetTop` d'un élément sticky). Curseur vertical à T avec étiquette année (noir avant 2026, violet après).
- Une invention est visible si `année ≤ T` ; transition .5s opacité/flou/scale. Futur : flou `min(2.2, (année-2026)×.11)px`, opacité `max(.55, 1-(année-2026)×.02)`.

### 6.6 L'arbre des 5 défis (`#defis`) — les cartes SONT des feuilles
- Eyebrow « Pour le jury », titre « L'arbre des 5 défis », intro : « Chaque feuille est un défi de la Nuit de l'Info. Suivez la branche de **I** à **V** : la feuille vivante devient parchemin, fiche, écran, puis lumière. »
- Grille 6 colonnes × lignes `400px 56px 400px`. Feuilles impaires en haut (col 1-2, 3-4, 5-6), paires en bas (col 2-3, 4-5) → zigzag.
- **Branche** (ligne du milieu) : 8px arrondie, `linear-gradient(90deg,#5B4A2E,#0F7B63 30%,#0F7B63 55%,#6B4BDE 85%,rgba(107,75,222,.3))`. Légendes Caveat « commencez ici → » (début) et « → 2046 » (fin).
- **Forme de feuille** : boîte 220×380, deux couches avec `clip-path: path()` (contour coloré + remplissage), chemins :
  - extérieur `M110 0 C250 80, 265 290, 110 380 C-45 290, -30 80, 110 0 Z`
  - intérieur `M110 5 C245 83, 259 289, 110 374 C-39 289, -25 83, 110 5 Z`
  - Nervure centrale 1px (opacité .22), pétiole 3×44px vers la branche, ombre `drop-shadow(0 16px 16px rgba(15,26,23,.28))`.
- Contenu (160px de large, centré) : numéral (Young Serif 18px) · tag 11px/700 uppercase · titre Young Serif 19px · phrase 14px · bouton pilule 36px.

| # | Défi (tag) | Titre | Phrase | Bouton | Matière | Accent |
|---|---|---|---|---|---|---|
| I | Info ou intox ? | Le Vérificateur | Collez un souvenir de 2046 : des règles explicables mesurent sa fiabilité. | Tester → `/verifier` | feuille vivante `linear-gradient(160deg,#E6F2E4,#B7D9BE)` | `#0F7B63` |
| II | Getlink | La Traversée | 35 minutes sous la Manche, racontées en 3. Le musée reste ouvert hors ligne. | Lancer → `/traversee` | parchemin `#F7EFD9→#E3D0A0` + « Il était une fois… » Caveat | `#7A5A22` |
| III | Data Detective | Pourquoi ce statut ? | Sur une œuvre du musée, on rejoue les règles de preuve, pas à pas. | Enquêter → `/expo/regard-webb/enquete` | fiche lignée (lignes `#DCE3DD` tous les 22px sur blanc) | `#4F5B55` / bouton `#0F1A17` |
| IV | Bug dans la matrice | Les anomalies de 2046 | Des failles se cachent dans le musée. Trouvez-les toutes. | Ouvrir le carnet → `/carnet` | écran pixelisé (grille 12px violette) + 2 barres `glitch` aux pointes | `#5B3FD0` |
| V | curl-moi ça | Le musée en texte brut | `curl <site>` : tout le musée se visite depuis un terminal. | Voir en curl | lumière : `radial-gradient(#1B2B26,#0A1310)`, contour pointillé `#7FD6BE` + halo | `#7FD6BE` |

- **Animations** :
  - Balancement permanent : `sway` (±1.2°) 5–8s alternate, origine au pétiole.
  - **Au scroll (rejoué à chaque entrée)** : (1) la branche pousse `scaleX(0→1)` origine gauche, 1.8s cubic-bezier(.65,0,.25,1), délai .1s ; (2) chaque feuille éclot `scale(.12→1)` + opacité, 0.75s cubic-bezier(.3,1.45,.5,1), délais **.4 / .7 / 1.0 / 1.3 / 1.6s** (synchronisés avec la branche), origine à la tige ; texte opacité + translateY(8→0) à délai+0.5s ; (3) feuilles II→V naissent **vert tendre** puis un calque vert s'efface en 1.1s (délai+0.75s) révélant leur matière. Sortie : reset en .2s.

### 6.7 Les hasards heureux (`#ephemere`)
Cadre pointillé vert, fond `linear-gradient(135deg,rgba(15,123,99,.1),rgba(107,75,222,.04))`, titre + texte à gauche, liste des œuvres `origin === 'hasard-heureux'` (année Young Serif 32px + titre 24px) à droite.

### 6.8 Bandeau « Le temps presse » + footer
Bandeau `#0F1A17` : grand sablier (70×140, sable `#9B84F2`) + « Le temps presse. » + texte + bouton `#9B84F2` « Commencer la visite ». Footer : trait 56px vert, « Vos souvenirs du futur s'effacent. Le temps presse. » Young Serif 28px, « Nuit de l'Info 2026 ».

### 6.9 Séparateur à denticules (entre sections)
Filet 1px `#C9D0CA` / bande 10px `repeating-linear-gradient(90deg,#C9D0CA 0 12px,transparent 12px 22px)` / filet 1px ; losange 14px centré (fond `#F4F4EF`, bordure verte). `margin-bottom:64px`.

---

## 7. Pages Salle et Œuvre (restyle)

**Salle** : numéral romain géant `clamp(6rem,16vw,12rem)` `#D3D8D1`, eyebrow « Salle · période », titre `clamp(3rem,8vw,5.5rem)`, légende passé/futur, **frise horizontale** (min-width 1500px, scroll horizontal, 520px de haut) : axe vert→violet, ligne 2026 pointillée, plaques 15.5rem alternées haut/bas (année Young Serif 42px + numéral romain, titre 25px, badge statut), futur bordure violette + opacité .82. Boutons « Suivre le fil depuis le début » / « Salle suivante : X ».

**Œuvre** : barre de progression de la visite (3px, remplissage vert→violet, repère 2026 pointillé) + « Étape n / N de la visite ». Colonne gauche : année géante `clamp(5rem,13vw,9rem)` (vert/violet), numéral romain, badge statut, **cartel** (carte blanche : « CARTEL », titre, « année · matériau » — passé : *document d'archive*, futur : *souvenir, matériau inconnu* — , « Salle X · origine : Y »), note « Un souvenir du futur : il s'estompe. » si > 2026. Colonne droite : titre, texte 21px, cartes Sources / Témoignage, navigation « ← D'où ça vient » (bordure) / « Où ça mène → » (fond vert) / « Salle suivante → ».

---

## 8. Interactions, état et accessibilité

### État (React)
| État | Usage |
|---|---|
| `portal: 'closed' \| 'opening' \| 'fading' \| 'gone'` | Portail d'entrée |
| `scrollP` (0–1) | Curseur de la règle du temps |
| `voyageOn`, `lireOn`, `defisOn` (bool) | Animations au scroll (true si le bloc est entre ~10–15% et 80–85% du viewport ; rejouées) |
| `tYear` (2006–2046) | Frise sticky « Tous les fils » |
| `torn` (bool) | Talon du ticket au survol |

Recommandation : un hook `useScrollProgress()` + `useInView(ref, {replay:true})` (IntersectionObserver) plutôt qu'un seul listener global comme dans la maquette.

### Accessibilité
- Contrastes AA vérifiés sur les couleurs principales. Tout ce qui est flou/estompé reste lisible (règle du concept).
- Éléments décoratifs : `aria-hidden="true"` (montre, particules, règle, pilastre, branche, feuilles graphiques).
- Portail : `role="dialog" aria-modal="true"`, clé = `<button>` avec `aria-label`.
- `prefers-reduced-motion` : animations CSS coupées ; portail → fondu direct ; feuilles/cartes affichées sans animation.
- Navigation clavier complète, focus visible (`outline: 3px solid` vert).

### Responsive
Fluide jusqu'à ~900px. En dessous : prévoir une version verticale de l'arbre des défis (branche verticale, feuilles empilées) et de la frise « Tous les fils » (non faite dans la maquette).

---

## 9. Mise à jour de `docs/CONCEPT.md` (Visual direction)
Remplacer la palette « marbre sombre / or / cyan » et les polices Cormorant Garamond + Source Sans 3 par :
- Fond marbre clair `#F4F4EF`, encre `#0F1A17`, passé vert malachite `#0F7B63`, futur violet `#6B4BDE`, laiton `#B8A06A` (portail uniquement), statuts §3.
- Titres **Young Serif**, texte **Hanken Grotesk**, manuscrit **Caveat**.
- Mood : musée romain lumineux (temple, colonnes cannelées, cartels, cachets), objets qui évoluent avec le temps (feuille → parchemin → fiche → écran → lumière), le futur se dissout en particules violettes.

---

## 10. Nouveaux textes (`fr.ts`)
Portail : « Nuit de l'Info 2026 », « Bienvenue au », « Musée des Mémoires du Futur », « Les réussites de l'Humanité, de 2006 à 2046. », « Tournez la clé », « pour ouvrir le musée », « Entrer directement », « Museum memoriarum futuri · MMXXVI ».
Header : « Comprendre », « Les salles », « Les fils du temps », « Espace jury · Les 5 défis ».
Hero : « MMVI — MMXLVI · Les réussites de l'Humanité », « Entrer dans les salles », ticket (« Admission », « Visite », « Valable jusqu'à l'effacement », « Entrée »).
Sections : tous les titres/phrases cités §6 (copier-coller depuis la maquette).

---

## 11. Assets
| Fichier | Usage | Source |
|---|---|---|
| `assets/victoire-2046.jpeg` | Statue droite (aluminium) | fourni par l'équipe (image générée) |
| Victoire de Samothrace (URL Wikimedia ci-dessus) | Statue gauche | Wikimedia Commons, CC0 — à télécharger dans `apps/web/public/images/` |
| 6 médaillons des reliques (hero) | images des œuvres | **à fournir** (emplacements vides dans la maquette) |

Aucune icône externe : tout est en CSS (formes, gradients, clip-path) ou caractères Unicode (● ◐ ✦ ?).

---

## 12. Points d'implémentation à ne pas oublier

- **`{{ ... }}` dans le markup** = valeurs calculées dans `renderVals()` de `reference/logique-interactions.js`. Toutes les transitions dynamiques (portail, branche, feuilles, cachets, voyage, frise, règle du temps, ticket) y sont, avec leurs durées, délais et easings exacts.
- **`<image-slot>`** (statues, reliques) est un composant de maquette : en prod, utiliser un simple `<img>` (avec `alt`) dans le même conteneur et les mêmes masques/filtres.
- **`<sc-if>` / `<sc-for>`** = rendu conditionnel / `.map()` React.
- **Un seul listener de scroll** (rAF) dans la maquette calcule `scrollP`, `voyageOn`, `lireOn`, `defisOn`, `tYear` : en prod, séparer en `useScrollProgress` + `useInView` (IntersectionObserver, rejouable).
- **Données** : la maquette embarque une copie de `mockExhibits.ts` (9 œuvres). En prod, tout passe par `data/museum.ts`.
- **Navigation** : la maquette simule les vues (`home` / `salle` / `oeuvre`) par état ; en prod, utiliser les routes existantes (`/`, `/salle/:room`, `/expo/:id`) et les ancres `#comprendre #salles #lire #fils #defis #ephemere`.
- **Portail** : bloque le scroll via `document.documentElement.style.overflow`, à restaurer au démontage.
- **Bouton « Voir en curl »** : pas de route ; afficher la commande (ex. copier dans le presse-papier) ou pointer vers `/aide`.
- **Keyframes** : tous dans `reference/keyframes-et-styles-globaux.css`, à copier tels quels dans `styles.css`.

## 13. Fichiers du paquet
- `README.md` — ce document
- `prototype/Musee-des-Memoires-du-Futur.dc.html` — la maquette complète (template + logique). Ouvrir dans un navigateur.
- `prototype/support.js`, `prototype/image-slot.js` — runtime de la maquette (ne pas porter en prod)
- `reference/template-markup.html` — tout le markup de la page, extrait de la maquette (styles inline exacts)
- `reference/logique-interactions.js` — toute la logique : état, scroll, portail, animations, styles dynamiques, données
- `reference/keyframes-et-styles-globaux.css` — toutes les `@keyframes` + resets globaux
- `PROMPT_CLAUDE_CODE.md` — le message à coller dans Claude Code
- `prototype/assets/victoire-2046.jpeg`, `assets/victoire-2046.jpeg`

### Découpage conseillé dans `apps/web/src`
`components/EntrancePortal.tsx`, `components/TimeRuler.tsx`, `components/Pilaster.tsx`, `components/Layout.tsx` (mis à jour), `home/Hero.tsx` (+ `DissolvingWatch`, `EntryTicket`, `Relics`), `home/Voyage.tsx`, `home/Temple.tsx`, `home/HowToRead.tsx` (+ `Stamps`), `home/ThreadsTimeline.tsx`, `home/ChallengeTree.tsx` (+ `Leaf`), `home/Ephemeral.tsx`, `home/TimePressesBand.tsx`, `components/DentilDivider.tsx`, styles dans `styles.css` (tokens en variables CSS §3). Une branche par bloc (`feat/ui-portal`, `feat/ui-hero`, …) selon `AGENTS.md`.
