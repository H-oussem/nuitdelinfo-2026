import { ExhibitCard } from '../components/ExhibitCard';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { getEphemeralExhibits, isFutureMemory } from '../data/museum';
import { useT } from '../i18n/LanguageContext';

export function EphemeralPage() {
  const t = useT();
  useDocumentTitle(t.ephemeral.title);
  const exhibits = getEphemeralExhibits();
  return (
    <section className="section ephemeral">
      <p className="eyebrow eyebrow--badge">{t.ephemeral.badge}</p>
      <h1 className="page-title">{t.ephemeral.title}</h1>
      <p className="section__intro">{t.ephemeral.intro}</p>
      <p className="notice">{t.ephemeral.notice}</p>
      {exhibits.length === 0 ? (
        <p>{t.ephemeral.empty}</p>
      ) : (
        <ul className="card-grid" aria-label={t.ephemeral.listLabel}>
          {exhibits.map((exhibit) => (
            <li key={exhibit.id} className={isFutureMemory(exhibit) ? 'is-future' : undefined}>
              <ExhibitCard exhibit={exhibit} showRoom />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
