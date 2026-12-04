# Prompt à donner à Claude Code

Copie ce dossier `design_handoff_musee_redesign/` à la racine du repo `nuitdelinfo-2026`, puis colle ce message à Claude Code :

---

Lis `AGENTS.md`, `docs/CONCEPT.md`, puis `design_handoff_musee_redesign/README.md` en entier.
Ouvre `design_handoff_musee_redesign/prototype/Musee-des-Memoires-du-Futur.dc.html` dans un navigateur : c'est la maquette de référence (haute fidélité).
Pour le code, lis les 3 fichiers de `design_handoff_musee_redesign/reference/` :
- `template-markup.html` (markup + styles inline exacts),
- `logique-interactions.js` (état, scroll, portail, toutes les transitions avec durées/délais/easings),
- `keyframes-et-styles-globaux.css` (toutes les @keyframes, à copier dans styles.css).
En cas de doute, ces fichiers font foi sur le README. Reproduis chaque animation à l'identique (README §5, §6, §12).

Objectif : recréer ce design dans `apps/web` (React 19 + Vite), sans modifier le serveur (`apps/api`).

Ordre de travail (une branche `feat/ui-<bloc>` par étape, petits commits, lint/typecheck/test/build verts) :
1. Mettre à jour la section *Visual direction* de `docs/CONCEPT.md` (README §9), commit séparé.
2. Installer `@fontsource/young-serif`, `@fontsource/hanken-grotesk`, `@fontsource/caveat` ; poser les tokens CSS (README §3) dans `apps/web/src/styles.css`.
3. Chrome global : `TimeRuler`, `Pilaster`, `Layout` (header + bouton « Espace jury »), séparateur à denticules.
4. `EntrancePortal` (README §5) avec la séquence clé → portes → entrée, fallback reduced-motion, lien « Entrer directement ».
5. Accueil, section par section dans l'ordre du README §6 : Hero, Voyage, Temple, Comment lire, Tous les fils, Arbre des 5 défis, Hasards heureux, bandeau final.
6. Restyle des pages Salle et Œuvre (README §7).
7. Tous les textes dans `apps/web/src/i18n/fr.ts` (README §10). Données uniquement via `data/museum.ts`.
8. Relier les boutons des défis : `/verifier`, `/traversee`, `/expo/regard-webb/enquete`, `/carnet`.
9. Accessibilité (README §8) : clavier, `aria-hidden` sur le décoratif, `prefers-reduced-motion`, contrastes AA.
10. Mettre `assets/victoire-2046.jpeg` et la photo Wikimedia (CC0) dans `apps/web/public/images/`.

Compare visuellement chaque bloc à la maquette avant de passer au suivant. Mets à jour `docs/STATUS.md` à la fin.
