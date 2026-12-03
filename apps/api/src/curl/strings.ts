// Terminal-only wording. Museum content (titles, texts, labels) comes from
// data.ts; only the words that exist because of the terminal live here.

export const APP_NAME = 'Le Musée des Mémoires du Futur';
export const TEMPLE_TITLE = 'LE MUSÉE DES MÉMOIRES DU FUTUR';
export const TEMPLE_CAPTION = 'Archives de l’humanité · 2006 — 2046';

/** The purpose of the app, in exactly 3 lines (Level 1). */
export const STORY_LINES = [
  "En tapant quelques mots dans le prompt d'une IA obscure, nous avons été",
  'envoyés en 2046. Nous en sommes revenus avec des souvenirs du futur.',
  'Ce musée les partage pour inspirer celles et ceux qui bâtiront ce futur.',
] as const;

export const NATIONAL_SUBJECT_LINE =
  "Sujet 2026 : le musée des réussites de l'Humanité (2006–2046). Un musée ouvert à toutes et tous : même sans navigateur, depuis un simple terminal.";

export const FADING_LINE = "Vos souvenirs du futur s'effacent. Le temps presse.";

export const TIMELINE_START = 2006;
export const TIMELINE_END = 2046;
/** Exhibits after this year are memories of the future (they fade). */
export const TODAY_YEAR = 2026;

/** The interaction example printed on the home screen and in /aide. */
export const VERIFY_EXAMPLE = 'Le premier iPhone sort en 2007.';
/** A long text for --data-urlencode (handles "&" and "+"). */
export const VERIFY_LONG_EXAMPLE =
  "Selon une étude publiée en 2023 par l'Université de Lyon, 40 % des étudiants utilisent une IA pour réviser.";
export const VERIFY_FUTURE_EXAMPLE = 'En 2040, les villes produiront leur énergie.';

export const NOT_FOUND = {
  page: { title: 'CETTE SALLE EST VIDE' },
  room: { title: "CETTE SALLE N'EXISTE PAS" },
  exhibit: { title: 'CETTE ŒUVRE S’EST EFFACÉE' },
  text: "Ce souvenir s'est effacé, ou n'a jamais existé. Revenez sur vos pas.",
} as const;
