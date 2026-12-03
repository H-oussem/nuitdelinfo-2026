import type { Status } from '@app/shared';
import { fr } from '../i18n/fr';

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`badge badge--${status}`}>{fr.status[status]}</span>;
}
