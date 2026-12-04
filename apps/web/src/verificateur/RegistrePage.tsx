// /registre: the pending analyses, excerpt only, in memory for now. Separate
// from the museum works: no link to /expo, and demos are never stored.
import { useEffect, useState } from 'react';
import type { RegistreEntry } from '@app/shared';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { fr } from '../i18n/fr';

const strings = fr.verificateur;
const page = strings.registre;

export function RegistrePage() {
  useDocumentTitle(page.navTitle);
  const [entries, setEntries] = useState<RegistreEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch('/api/registre')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<RegistreEntry[]>;
      })
      .then((list) => {
        if (live) setEntries(list);
      })
      .catch(() => {
        if (live) setError(page.loadError);
      });
    return () => {
      live = false;
    };
  }, []);

  return (
    <section className="section">
      <h1 className="page-title">{page.navTitle}</h1>
      <p className="section__intro">{page.intro}</p>
      <p className="notice">{page.temporary}</p>
      <p>{page.separate}</p>

      <div aria-live="polite">
        {error ? (
          <p role="alert" className="notice">
            {error}
          </p>
        ) : null}
        {!error && entries === null ? <p>{page.loading}</p> : null}
        {entries !== null && entries.length === 0 ? <p>{page.empty}</p> : null}
        {entries !== null && entries.length > 0 ? (
          <ul className="exhibit-grid">
            {entries.map((entry) => (
              <li key={entry.id} className="panel">
                <p className="panel__lead">« {entry.excerpt} »</p>
                <p>
                  {page.date(entry.createdAt)} · {strings.modeLabels[entry.mode]}{' '}
                  · {strings.levelLabels[entry.level]} ·{' '}
                  {page.statusLabels[entry.status]} ·{' '}
                  {page.channel[entry.channel]} · {page.times(entry.count)}
                </p>
                <p>{page.pending}</p>
                {entry.ruleIds.length > 0 ? (
                  <p>
                    {page.rules} : {entry.ruleIds.join(', ')}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <p className="verifier-disclaimer">{page.resetHint}</p>
    </section>
  );
}
