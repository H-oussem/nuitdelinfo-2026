import { useEffect, useState } from 'react';
import type { Content } from '@app/shared';

export function App() {
  const [content, setContent] = useState<Content | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/content')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Content>;
      })
      .then(setContent)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  if (error) return <p role="alert">Error: {error}</p>;
  if (!content) return <p>Loading…</p>;

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>{content.title}</h1>
      <p>{content.tagline}</p>
      {content.sections.map((s) => (
        <section key={s.id}>
          <h2>{s.heading}</h2>
          <p>{s.body}</p>
        </section>
      ))}
    </main>
  );
}
