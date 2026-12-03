import type { EvidenceLevel } from '@app/shared';

/** Same words as LEVEL_LABELS on the server (apps/api/src/enquete/rule.ts). */
const LABELS: Record<EvidenceLevel, string> = {
  documented: 'Documenté',
  'to-confirm': 'À confirmer',
  'to-check': 'À vérifier',
  unverified: 'Non vérifié',
};

/** The level of an « Indice de preuve »: text, shape and colour, never colour alone. */
export function EvidenceLevelBadge({ level }: { level: EvidenceLevel }) {
  return <span className={`evidence-badge evidence-badge--${level}`}>{LABELS[level]}</span>;
}
