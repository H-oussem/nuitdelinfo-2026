# Le Musée des Mémoires du Futur

Nuit de l'Info 2026 · équipe **Localhost_Heroes_ESSTHS**

- **Site public déployé : https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run**
- Dans un terminal : `curl -sL --max-time 10 https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run`
- Code : ce dépôt (`main` est la version en ligne).

En tapant quelques mots dans le prompt d'une IA obscure, nous avons été envoyés
vingt ans dans le futur. Nous y avons vu les inventions, les découvertes et les
innovations de 2046, puis nous sommes revenus en 2026. Ce musée partage ce que
nous avons vu pour inspirer celles et ceux qui bâtiront ce futur dès
aujourd'hui. Nos souvenirs s'effacent : le temps presse.

Cinq salles (Santé, Climat, Espace, Numérique, Société), chacune un fil du
temps de 2006 à 2046. Chaque œuvre porte un statut (Documenté, Projeté,
Fiction, Non vérifié) et ses sources. Une visite guidée suit tous les fils.

## Les défis, où les trouver

| Défi | Dans le musée | Tester |
| ---- | ------------- | ------ |
| Défi de la Nuit 2026 | tout le site | https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run |
| Getlink Eurotunnel | La Traversée | https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/traversee |
| Info ou intox ? (A2TS) | Le Vérificateur | https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/verifier |
| curl-moi ça | le musée au terminal | `curl -sL https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run` |
| Data Detective | « Pourquoi ce statut ? » | https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/expo/regard-webb/enquete |

Sur l'accueil, « L'arbre des 5 défis » (lien « Espace jury · Les 5 défis » de
l'en-tête) mène à chacun.

## La Traversée · Défi Getlink Eurotunnel

Une famille traverse la Manche en Shuttle : 35 minutes sous la mer, racontées
en 3 minutes. Le tunnel devient un passage dans le temps, et même sans réseau
le musée reste ouvert.

**Tester en 3 minutes.**
1. Ouvrir https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/traversee, attendre « Prêt pour le hors-ligne », puis
   « Lancer la traversée » : remous, tunnel, pause en famille, contrôle
   britannique (le musée passe en anglais), sortie.
2. Le panneau « Démo » déclenche chaque événement à la main et simule
   « lent » et « hors ligne ».
3. Couper le réseau (mode avion ou DevTools → Network → Offline) et recharger :
   le musée, la Traversée et le quiz marchent ; la bannière dit « Hors ligne :
   le musée reste ouvert ».

### Choix d'ergonomie

- **Un seul bouton** lance tout ; une barre de progression montre où en est la
  traversée (« / 3:00 »).
- **Un message court par événement**, dans la langue du moment, recopié dans un
  « Journal de bord » qu'on peut relire.
- **Trois ambiances** sur `<html data-ambiance>` : `musee` (par défaut), `jour`
  (clair et chaud avant le tunnel) et `tunnel` (sombre, lampe ambrée en haut,
  indicateur « 🌑 Mode tunnel »). On sait toujours où l'on est.
- **Activité familiale** : la pause ouvre un quiz bilingue de 10 questions tiré
  des œuvres du musée, avec badge et meilleur score gardé sur l'appareil.
- **Tout vit dans le musée** : même en-tête, même navigation, mêmes œuvres.

### Choix d'accessibilité

- Navigation complète au clavier, focus toujours visible ; la pause est un
  vrai `<dialog>` (focus dedans, Échap ferme).
- Contrastes WCAG AA vérifiés dans les trois ambiances ; dans le tunnel, le
  voile sombre passe derrière le texte et ne l'assombrit jamais.
- `prefers-reduced-motion` respecté : pas de secousse (un contour pulse à la
  place), pas d'animation d'entrée.
- La bannière réseau a une icône **et** un texte, avec `role="status"` et
  `aria-live="polite"` : les changements sont annoncés aux lecteurs d'écran.
- Français et anglais partout ; au contrôle britannique, l'interface passe en
  anglais, puis revient.

### Gestion du mode dégradé

- **Service worker** (Workbox, `vite-plugin-pwa`) : toute l'application, les
  données du musée (dans le bundle), les polices et les images sont mises en
  cache dès la première visite. Ensuite, accueil, salles, œuvres, Traversée et
  quiz s'ouvrent sans réseau, même les pages jamais visitées.
- **Bannière réseau** sur chaque page : sonde `GET /health` (sans cache, 8 s
  maximum). Réponse en moins de 1,2 s : en ligne ; plus lente deux fois de
  suite : « Connexion lente » ; échec : « Hors ligne : le musée reste ouvert ».
- **Ce qui a besoin du réseau le dit** : le Vérificateur et le registre ne sont
  jamais servis depuis le cache (un résultat périmé serait faux) ; hors ligne
  ils le disent clairement (« Réessayer » sur le Vérificateur).
- **Mise à jour sans surprise** : quand une nouvelle version est prête, un
  bandeau propose de recharger ; rien ne change en pleine traversée.
- **Limites honnêtes** : seule la traversée de 3 minutes existe ; les
  simulations « lent » et « hors ligne » ne changent que la bannière ; le
  hors-ligne demande une première visite en ligne (https).

## Le Vérificateur · Défi A2TS « Info ou intox ? »

Le Vérificateur (https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/verifier) applique au texte de chacun l'exigence que le
musée applique à ses œuvres. Il ne dit pas « vrai » ou « faux » : il dit quelle
**preuve** le texte donne, et ce qui aiderait à le vérifier.

- **Démonstration** (en ligne, 3 minutes) : ouvrir https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/verifier, cliquer les
  exemples (un souvenir sourcé, un texte trompeur, un texte incertain, un
  souvenir du futur), puis coller un texte libre. Le résultat montre le
  niveau, les règles déclenchées, « Ce qui aiderait » et « Ce que nous n'avons
  pas pu vérifier ». Chaque vérification rejoint le registre public :
  https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/registre.
- **Au terminal** : `curl -s --data-urlencode "texte=..." https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/verifier`
- **Présentation de la méthode** : https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/methode (aussi au terminal :
  `curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/methode`), et le résumé [docs/rendus/verificateur.md](docs/rendus/verificateur.md).

**La méthode en bref.** Des règles déterministes : le même texte donne
toujours le même résultat. Deux modes, détectés phrase par phrase : le passé
reçoit un **niveau de preuve** (sources indépendantes et dates précises
comptent ; mots absolus, ton sensationnel, sources vagues et chiffres sans
origine pénalisent) ; le futur reçoit une **plausibilité** (mécanisme expliqué,
projection nommée ; la certitude sur l'avenir pénalise). Les seuils sont
publics.

**L'IA (Groq)** découpe seulement le texte en affirmations, dans un panneau
séparé. Elle ne lit jamais le verdict et ne le change jamais ; sans IA (panne,
ou curl), le verdict est identique.

**Limites honnêtes.** Nous n'ouvrons pas les liens ; plusieurs sites ne sont
pas forcément des sources indépendantes ; les expressions régulières ratent la
négation et l'ironie ; c'est un barème, pas une probabilité de vérité.

## curl-moi ça : visiter le musée dans un terminal

Sous Windows, utilisez `curl.exe`. Sous Windows, si les accents s'affichent
mal : chcp 65001, ou utilisez Windows Terminal. Ajoutez `?nocolor=1` pour un
texte sans couleurs. En production, la variable `PUBLIC_URL` (adresse https du
site, sans chemin ni `/` final) est obligatoire : elle sert aux commandes
affichées. Le site déployé : https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run.

Les trois commandes à lancer d'abord, dans l'ordre :

```sh
curl -sL --max-time 10 https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run
curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/salle/numerique
curl -s --data-urlencode "texte=Selon une etude de 2023, 40 pour cent des etudiants utilisent une IA." https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/verifier
```

Puis `curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/registre` : la vérification y est, et aussi dans le
navigateur. Toutes les commandes :

```sh
# Accueil : l'histoire, le plan, les commandes
curl -sL --max-time 10 https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run

# Parcours
curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/salles                  # le plan du musée
curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/salle/numerique         # un fil du temps 2006 → 2046
curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/expo/le-nuage           # une œuvre, puis suivez « Où ça mène → »
curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/visite                  # la visite guidée complète

# Interaction : vérifier un souvenir, puis le retrouver au registre
curl -s --data-urlencode "texte=Selon une etude de 2023, 40 pour cent des etudiants utilisent une IA." https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/verifier
curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/registre                # il est là…
# … et aussi sur https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/registre dans un navigateur

# Comment ça marche
curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/methode
curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/aide
```

### Contrôler le site déployé

Le script lance le vrai `curl` (`curl.exe` sous Windows) avec les commandes de
cette section et de Data Detective, chacune avec `--max-time 10`. Il vérifie :
statut 200, moins de 10 s, aucune balise HTML, au plus 80 colonnes (sauf une
adresse seule et la commande `POST /verifier`). Il écrit tout dans
`docs/curl-transcript.txt` et sort avec le code 1 au moindre échec.

```sh
node scripts/curl-check.mjs https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run
node scripts/curl-check.mjs http://localhost:3000   # après npm run build && npm start
```

Attention : le `POST /verifier` ajoute une vraie entrée au registre public, à
vider avant le jury. Le script n'enregistre jamais de décision Data Detective.

## Data Detective : peut-on faire confiance à ce statut ?

Data Detective · Essayez : Un nouvel œil dans le ciel → Pourquoi ce statut ?
Une enquête sur les preuves d'une œuvre : la règle, les sources, trois
anomalies rejouées sur une copie des données, et un journal des décisions.

- Dans un navigateur : `https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/expo/regard-webb/enquete`
- Dans le terminal : `curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/expo/regard-webb/enquete`
- Les données : `curl -s https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/api/enquete/regard-webb`
- Les décisions sont gardées en mémoire jusqu'au prochain redéploiement.

**Où est le contrôle, comment rejouer le cas.**
1. Ouvrir l'œuvre « Un nouvel œil dans le ciel » (https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run/expo/regard-webb), puis
   « Pourquoi ce statut ? ».
2. Lire le résultat (Indice de preuve : 2 sites distincts → Documenté), la
   règle en 4 phrases et les 2 sources (Wikipédia, NASA).
3. Cliquer les 3 anomalies (Doublon, Manquante, Incohérente) : chacune est
   rejouée sur une **copie** des données, avec l'avant et l'après.
   Incohérente fait passer Documenté → À vérifier.
4. Choisir une décision, écrire une raison, enregistrer. La raison est
   nettoyée (e-mails et téléphones masqués) et le journal est public.
5. Recharger : la décision est toujours dans le journal.

Trois captures légendées (résultat, incohérence, décision enregistrée) :
[PDF](docs/rendus/data-detective/data-detective-captures.pdf),
[1](docs/rendus/data-detective/1-resultat.png),
[2](docs/rendus/data-detective/2-incoherence.png),
[3](docs/rendus/data-detective/3-decision.png).

## Développer

### Lancer en local

Requires Node.js >= 22.

```bash
npm install
npm run dev        # API :3000 + web :5173 (open http://localhost:5173)
```

Production-like, single service on one URL:

```bash
npm run build
npm start          # http://localhost:3000
curl http://localhost:3000/            # plain text
curl http://localhost:3000/api/logs    # in-memory error log (JSON)
```

Optional config: copy `.env.example` to `.env` (`PORT`, `NODE_ENV`).

### Docker / déploiement

The app is one always-on Node service (API + built frontend) listening on
`0.0.0.0:$PORT` (default 3000). Platforms like Northflank or Railway can build
the `Dockerfile` from the `main` branch and give an HTTPS URL.

```bash
docker build -t nuitdelinfo .
docker run --rm -p 3000:3000 nuitdelinfo
```

- Required env var in production: `PUBLIC_URL` (https address of the site, no path, no trailing `/`): the server refuses to start without it. Optional: `PORT`, `ADMIN_TOKEN` (admin resets), `AI_API_KEY` / `AI_MODEL` / `AI_BASE_URL`. See `.env.example`.
- Health check: `GET /health` returns `{"status":"ok"}`.
- Content negotiation only uses the `Accept` header, so it also works behind a
  reverse proxy (`trust proxy` is set to 1).

Test the deployed URL (plain text for curl, 10 s limit):

```powershell
curl.exe -sL --max-time 10 https://p01--nuitdelinfo-2026--886fv9fqy9qm.code.run
```

### Qualité

```bash
npm run lint
npm run typecheck
npm test           # Vitest + coverage report in ./coverage
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, test with coverage and
build on every push and PR. See `AGENTS.md` for structure and conventions, and
`docs/specs/TEMPLATE.md` to write a feature spec.
