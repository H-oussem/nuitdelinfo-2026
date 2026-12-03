// Temporary home of the Vérificateur strings. Once feat/museum-ui is merged,
// they move into a "verificateur" section of apps/web/src/i18n/fr.ts.
import type { AnalysisStatus, Level, Mode } from '@app/shared';

export const strings = {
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
  registre: {
    navTitle: 'Registre',
    intro:
      'Chaque analyse non-démonstration est en attente, sous forme ' +
      "d'extrait : jamais le texte complet.",
    temporary: 'Registre temporaire (non conservé au redémarrage).',
    separate: 'Séparé des œuvres du musée : aucun lien vers /expo.',
    empty: "Aucune analyse enregistrée pour l'instant.",
    pending: 'En attente',
    channel: { web: 'web', curl: 'curl' },
    times: (count: number) => (count > 1 ? `${count} fois` : '1 fois'),
    date: (iso: string) => {
      const date = new Date(iso);
      return Number.isNaN(date.getTime()) ? iso : date.toLocaleString('fr-FR');
    },
    rules: 'Règles',
    resetHint:
      'Effacement administrateur : DELETE /api/registre avec ADMIN_TOKEN.',
    loadError: "Le registre ne répond pas pour l'instant.",
    loading: 'Chargement du registre…',
  },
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
};

export const levelLabels: Record<Level, string> = {
  low: 'faible',
  medium: 'moyen',
  high: 'élevé',
};

export const modeLabels: Record<Mode, string> = {
  past: 'passé',
  future: 'futur',
};

export const statusLabels: Record<AnalysisStatus, string> = {
  unverified: 'Non vérifié',
  projected: 'Projeté',
};
