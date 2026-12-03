// /registre: the pending analyses, excerpt only, in memory for now. A new
// file: Nour's files are never edited. The route line is added after her
// merge, so the page is not reachable until then (the app already answers
// /registre with index.html through the SPA fallback).
import { useEffect, useState } from 'react';
import type { RegistreEntry } from '@app/shared';
import { levelLabels, modeLabels, statusLabels, strings } from './strings';

const page = {
  fontFamily: 'system-ui, sans-serif',
  maxWidth: 720,
  margin: '2rem auto',
  padding: '0 1rem',
  lineHeight: 1.5,
};
const panel = {
  border: '1px solid currentColor',
  borderRadius: 8,
  padding: '0.75rem 1rem',
  marginTop: '1rem',
};
const muted = { opacity: 0.8 };

export function RegistrePage() {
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
        if (live) setError(strings.registre.loadError);
      });
    return () => {
      live = false;
    };
  }, []);

  return (
    <main style={page}>
      <h1>{strings.registre.navTitle}</h1>
      <p>{strings.registre.intro}</p>
      <p style={panel} role="status">
        {strings.registre.temporary}
      </p>
      <p>{strings.registre.separate}</p>

      <div aria-live="polite">
        {error ? <p role="alert">{error}</p> : null}
        {!error && entries === null ? <p>{strings.registre.loading}</p> : null}
        {entries !== null && entries.length === 0 ? (
          <p>{strings.registre.empty}</p>
        ) : null}
        {entries !== null && entries.length > 0 ? (
          <ul>
            {entries.map((entry) => (
              <li key={entry.id} style={panel}>
                <p style={{ marginTop: 0 }}>« {entry.excerpt} »</p>
                <p style={muted}>
                  {strings.registre.date(entry.createdAt)} ·{' '}
                  {modeLabels[entry.mode]} · {levelLabels[entry.level]} ·{' '}
                  {statusLabels[entry.status]} ·{' '}
                  {strings.registre.channel[entry.channel]} ·{' '}
                  {strings.registre.times(entry.count)}
                </p>
                <p style={{ marginBottom: 0 }}>{strings.registre.pending}</p>
                {entry.ruleIds.length > 0 ? (
                  <p style={{ marginBottom: 0 }}>
                    {strings.registre.rules} : {entry.ruleIds.join(', ')}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <p style={muted}>{strings.registre.resetHint}</p>
    </main>
  );
}
