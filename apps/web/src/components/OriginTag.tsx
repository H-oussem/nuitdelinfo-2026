import type { Origin } from '@app/shared';
import { fr } from '../i18n/fr';

export function OriginTag({ origin, withLabel = false }: { origin: Origin; withLabel?: boolean }) {
  return (
    <span className="tag">
      {withLabel && <span className="tag__label">{fr.exhibit.origin} : </span>}
      {fr.origins[origin]}
    </span>
  );
}
