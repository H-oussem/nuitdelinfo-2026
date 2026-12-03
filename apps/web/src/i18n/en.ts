import type { Level, Mode, Origin, RoomId, Status } from '@app/shared';
import type { fr } from './fr';

export type Messages = typeof fr;

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export const en: Messages = {
  lang: 'en',
  siteName: 'Le Musée des Mémoires du Futur', // TODO-EN
  siteShort: 'Mémoires du Futur', // TODO-EN
  skipToContent: 'Aller au contenu', // TODO-EN
  pageTitle: (title: string) => `${title} · Le Musée des Mémoires du Futur`, // TODO-EN
  nav: {
    label: 'Navigation principale', // TODO-EN
    home: 'Accueil', // TODO-EN
    map: 'Plan du musée', // TODO-EN
    tour: 'Visite guidée', // TODO-EN
    ephemeral: 'Exposition éphémère', // TODO-EN
    verifier: 'Le Vérificateur', // TODO-EN
    traversee: 'La Traversée', // TODO-EN
  },
  footer: {
    line: "Vos souvenirs du futur s'effacent. Le temps presse.", // TODO-EN
    credit: 'Nuit de l\'Info 2026', // TODO-EN
  },
  network: {
    online: 'Online · The server is reachable',
    slow: 'Slow connection',
    offline: 'Offline: the museum stays open',
    simulatedSuffix: ' (simulation)',
  },
  pwa: {
    preparing: 'Preparing offline mode…',
    ready: 'Ready for offline',
    unsupported: 'Offline mode is not available in this browser',
    updateAvailable: 'A new version of the museum is available',
    reload: 'Reload',
  },
  traversee: {
    title: 'La Traversée', // TODO-EN
    intro:
      'Une famille traverse la Manche en Shuttle : 35 minutes sous la mer résumées en 3 minutes. Le tunnel est un passage dans le temps : même sans réseau, le musée reste ouvert.', // TODO-EN
    start: 'Lancer la traversée', // TODO-EN
    stop: 'Arrêter la traversée', // TODO-EN
    restart: 'Recommencer', // TODO-EN
    progressLabel: 'Progression de la traversée', // TODO-EN
    tunnelIndicator: '🌑 Tunnel mode',
    logTitle: 'Journal de bord', // TODO-EN
    logEmpty: 'Aucun événement pour l’instant. Lancez la traversée pour commencer.', // TODO-EN
    summaryTitle: 'Traversée terminée', // TODO-EN
    summaryText:
      'Vous êtes revenus en 2026. Ce que vous avez vu en 2046 dépend de ce que nous construirons dès aujourd’hui.', // TODO-EN
    quizLink: 'Play the quiz',
    pauseTitle: 'Family break',
    pauseClose: 'Fermer', // TODO-EN
    events: {
      depart:
        'The crossing begins: 35 minutes under the Channel… and twenty years of memories.',
      remous: '🌊 Rough water! Hold on: the memories are rocking.',
      tunnel:
        '🌑 Into the tunnel. The lights go down. If the network goes, the museum keeps going.',
      pause:
        '🎲 Family break! How many memories of the future do you remember?',
      controle: '🇬🇧 British border control. The museum now speaks English.',
      retour: '🇫🇷 Back on the French side. The museum speaks French again.',
      sortie:
        'Out of the tunnel. You are back in 2026: the rest is yours to build.',
    },
    demo: {
      title: 'Demo',
      events: {
        depart: 'Simulate departure',
        remous: 'Simulate rough water',
        tunnel: 'Simulate entering the tunnel',
        pause: 'Simulate the family break',
        controle: 'Simulate British border control',
        retour: 'Simulate the return to France',
        sortie: 'Simulate leaving the tunnel',
      },
      slow: 'Simulate a slow connection (simulation)',
      offline: 'Simulate offline mode (simulation)',
      real: 'Real network',
      reset: 'Reset the crossing',
      help:
        'Network simulation changes only the banner. To test real offline mode: use airplane mode or DevTools → Offline.',
    },
  },
  quiz: {
    title: 'Quiz en famille', // TODO-EN
    intro: 'Dix questions pour garder vivants les souvenirs du musée.', // TODO-EN
    back: 'Retour à La Traversée', // TODO-EN
    questionYear: (title: string) => `En quelle année situe-t-on « ${title} » ?`, // TODO-EN
    questionRoom: (title: string) => `Dans quelle salle se trouve « ${title} » ?`, // TODO-EN
    questionEra: (title: string) => `« ${title} » : déjà arrivé ou souvenir du futur ?`, // TODO-EN
    past: "Jusqu’à 2026 : déjà arrivé", // TODO-EN
    future: 'Après 2026 : souvenir du futur', // TODO-EN
    progress: (current: number, total: number) => `Question ${current} / ${total}`, // TODO-EN
    correct: 'Bravo !', // TODO-EN
    incorrect: (answer: string) => `Presque : c’était ${answer}.`, // TODO-EN
    next: 'Question suivante', // TODO-EN
    score: (score: number, total: number) => `Votre score : ${score} / ${total}`, // TODO-EN
    badgeApprentice: 'Apprenti·e du temps', // TODO-EN
    badgeKeeper: 'Gardien·ne des souvenirs', // TODO-EN
    badgeMemory: 'Mémoire du futur', // TODO-EN
    bestScore: (score: number) => `Votre meilleur score : ${score}`, // TODO-EN
    replay: 'Rejouer', // TODO-EN
    empty: 'Le musée est vide pour le moment. Revenez bientôt.', // TODO-EN
  },
  home: {
    title: 'Accueil', // TODO-EN
    eyebrow: 'Archives de l’humanité · 2006 — 2046', // TODO-EN
    story: [
      "En tapant quelques mots dans le prompt d'une IA obscure, nous avons été envoyés vingt ans dans le futur.", // TODO-EN
      "Nous y avons vu les inventions, les découvertes et les innovations de 2046, puis nous sommes revenus en 2026.", // TODO-EN
      "Ce musée partage ce que nous avons vu, pour inspirer celles et ceux qui bâtiront ce futur dès aujourd'hui.", // TODO-EN
    ],
    fading: "Vos souvenirs du futur s'effacent. Le temps presse.", // TODO-EN
    start: 'Commencer la visite', // TODO-EN
    mapHeading: 'Plan du musée', // TODO-EN
    mapIntro: 'Cinq salles, cinq fils du temps. Choisissez celui que vous voulez suivre.', // TODO-EN
    ephemeralKicker: 'Exposition éphémère', // TODO-EN
    ephemeralTitle: 'Les hasards heureux', // TODO-EN
    ephemeralText:
      "Des découvertes que personne n'avait prévues. Elles ne resteront pas longtemps : les souvenirs s'effacent.", // TODO-EN
    ephemeralCta: "Entrer dans l'exposition", // TODO-EN
  },
  rooms: {
    title: 'Plan du musée', // TODO-EN
    intro:
      "Chaque salle est un fil du temps : une œuvre vient d'une autre et mène à la suivante, de 2006 jusqu'à 2046.", // TODO-EN
    enter: 'Entrer dans la salle', // TODO-EN
    count: (n: number) => (n === 1 ? '1 œuvre' : `${n} œuvres`), // TODO-EN
    period: (from: number, to: number) => (from === to ? `${from}` : `${from} → ${to}`), // TODO-EN
    periodLabel: 'Période', // TODO-EN
    mapLabel: 'Liste des salles', // TODO-EN
  },
  roomNames: {
    sante: 'Santé', // TODO-EN
    climat: 'Climat', // TODO-EN
    espace: 'Espace', // TODO-EN
    numerique: 'Numérique', // TODO-EN
    societe: 'Société', // TODO-EN
  } satisfies Record<RoomId, string>,
  roomBlurb: {
    sante: "Soigner, comprendre le vivant, réparer les corps et les esprits.", // TODO-EN
    climat: "Habiter la Terre sans l'épuiser : les gestes, les accords, les rêves.", // TODO-EN
    espace: "Lever les yeux, repartir, remonter la lumière jusqu'à ses origines.", // TODO-EN
    numerique: "Du nuage aux machines qui parlent, jusqu'à une mémoire que l'on partage.", // TODO-EN
    societe: "Vivre ensemble autrement : voisins, villes, communs et hasards heureux.", // TODO-EN
  } satisfies Record<RoomId, string>,
  room: {
    notFoundTitle: 'Salle introuvable', // TODO-EN
    timelineLabel: (room: string) => `Fil du temps, salle ${room}`, // TODO-EN
    todayLabel: "2026, aujourd'hui", // TODO-EN
    historyLegend: 'Avant 2026 : l\'histoire, nette et documentée.', // TODO-EN
    futureLegend: "Après 2026 : des souvenirs du futur, qui s'effacent peu à peu.", // TODO-EN
    startThread: 'Suivre le fil depuis le début', // TODO-EN
    nextRoom: (name: string) => `Salle suivante : ${name}`, // TODO-EN
    backToMap: 'Retour au plan du musée', // TODO-EN
    timelineScale: 'Échelle de temps de 2006 à 2046', // TODO-EN
    openExhibit: 'Voir l\'œuvre', // TODO-EN
  },
  exhibit: {
    year: 'Année', // TODO-EN
    room: (name: string) => `Salle ${name}`, // TODO-EN
    origin: 'Origine', // TODO-EN
    sources: 'Sources', // TODO-EN
    noSources: "Aucune source : ce souvenir du futur n'est pas encore documenté.", // TODO-EN
    sourceNewTab: '(s\'ouvre dans un nouvel onglet)', // TODO-EN
    witness: 'Témoignage', // TODO-EN
    witnessBy: (name: string) => `${name} raconte`, // TODO-EN
    transcript: 'Transcription', // TODO-EN
    audioFallback: "Votre navigateur ne peut pas lire cet enregistrement. Lisez la transcription.", // TODO-EN
    placeholderAlt: (title: string) => `Illustration à venir : ${title}`, // TODO-EN
    futureNote: "Un souvenir du futur : il s'estompe.", // TODO-EN
    previous: "← D'où ça vient", // TODO-EN
    next: 'Où ça mène →', // TODO-EN
    nextRoom: 'Salle suivante →', // TODO-EN
    startOfThread: 'Début du fil du temps', // TODO-EN
    endTour: 'Terminer la visite →', // TODO-EN
    nextRoomHint: (name: string) => `Salle ${name}`, // TODO-EN
    tourStep: (index: number, total: number) => `Étape ${index} / ${total} de la visite`, // TODO-EN
    tourProgress: 'Progression de la visite', // TODO-EN
    navLabel: 'Parcourir le fil du temps', // TODO-EN
    backToRoom: 'Voir toute la salle', // TODO-EN
  },
  tourEnd: {
    title: 'Fin de la visite', // TODO-EN
    text: [
      "Vous avez suivi tous les fils du temps, du passé jusqu'en 2046.", // TODO-EN
      "Ce que nous avons vu s'efface déjà. Ce qui existera dépend de ce que vous construirez maintenant.", // TODO-EN
    ],
    again: 'Recommencer la visite', // TODO-EN
    map: 'Revoir le plan du musée', // TODO-EN
  },
  ephemeral: {
    title: 'Les hasards heureux', // TODO-EN
    badge: 'Exposition temporaire', // TODO-EN
    notice: "Cette exposition ne reste pas : elle s'efface avec nos souvenirs.", // TODO-EN
    intro:
      "Une découverte n'est pas toujours cherchée. Voici les œuvres nées d'une rencontre, d'une erreur, d'un détour.", // TODO-EN
    listLabel: 'Œuvres de l\'exposition', // TODO-EN
    empty: "Aucune œuvre pour l'instant.", // TODO-EN
  },
  notFound: {
    title: 'Page introuvable', // TODO-EN
    heading: 'Cette salle est vide', // TODO-EN
    text: "Ce souvenir s'est effacé, ou n'a jamais existé. Revenez sur vos pas.", // TODO-EN
    home: "Retour à l'accueil", // TODO-EN
    map: 'Voir le plan du musée', // TODO-EN
  },
  verificateur: {
    navTitle: 'Le Vérificateur',
    intro:
      'Certains souvenirs rapportés de 2046 sont vrais, d\'autres non. Collez ' +
      'un texte : nous cherchons les indices.',
    label: 'Le texte à vérifier',
    placeholder: 'Collez ici le souvenir à vérifier (20 à 2000 caractères).',
    submit: 'Vérifier',
    busy: 'Vérification…',
    examples: 'Exemples',
    result: 'Résultat',
    levelLabel: 'Niveau de preuve',
    modeLegend: 'Ce texte parle…',
    pastOption: 'du passé',
    futureOption: 'du futur',
    detected: 'mode détecté',
    chosen: 'mode choisi par vous',
    sources: (count: number) => `Sources citées : ${count} (non contrôlées)`,
    rules: 'Règles déclenchées',
    noRules: 'Aucune règle déclenchée.',
    toHelp: 'Ce qui aiderait',
    notChecked: "Ce que nous n'avons pas pu vérifier",
    methodLink: 'Comment marche le Vérificateur ?',
    verifierLink: 'Le Vérificateur',
    required: 'Le texte doit faire entre 20 et 2000 caractères.',
    tooMany: 'Trop de vérifications : réessayez dans une minute.',
    unavailable: 'Le serveur ne répond pas pour l\'instant. Réessayez.',
    loading: 'Chargement…',
    warningSentence:
      'Un niveau de preuve faible ne veut pas dire faux : cela veut dire que ' +
      'le texte ne donne pas de quoi le vérifier.',
    highLevelSentence:
      "Un niveau élevé ne veut pas dire vrai : nous n'ouvrons pas les liens.",
    disclaimer:
      'Évaluation fondée sur des règles, pas une probabilité de vérité.',
    method: {
      title: 'Comment marche le Vérificateur ?',
      intro:
        'Un niveau de preuve, jamais une vérité : les règles décident seules, ' +
        "l'IA n'influence jamais le résultat.",
      detection: 'Deux modes, et comment ils se détectent',
      rules: 'Règles et points',
      pastGroup: 'Règles du passé (niveau de preuve)',
      futureGroup: 'Règles du futur (plausibilité)',
      thresholds: 'Seuils',
      ai: 'Assistance IA',
      data: 'Données',
      curl: 'En curl',
      limits: 'Limites connues',
      dashboard: 'Tableau de bord',
      noModel: 'aucun pour l\'instant',
    },
    levelLabels: {
      low: 'faible',
      medium: 'moyen',
      high: 'élevé',
    } satisfies Record<Level, string>,
    modeLabels: {
      past: 'passé',
      future: 'futur',
    } satisfies Record<Mode, string>,
  },
  status: {
    documented: 'Documenté', // TODO-EN
    projected: 'Projeté', // TODO-EN
    fictional: 'Fiction', // TODO-EN
    unverified: 'Non vérifié', // TODO-EN
  } satisfies Record<Status, string>,
  origins: {
    'savant-fou': 'savant un peu fou', // TODO-EN
    'concours-lepine': 'concours Lépine', // TODO-EN
    collectif: 'collectif passionné', // TODO-EN
    equipe: 'équipe engagée', // TODO-EN
    'hasard-heureux': 'hasard heureux', // TODO-EN
  } satisfies Record<Origin, string>,
  formatDate: (iso: string) => dateFormat.format(new Date(iso)),
};
