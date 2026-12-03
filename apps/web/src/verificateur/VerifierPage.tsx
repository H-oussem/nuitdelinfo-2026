// /verifier: "Le Vérificateur". Results in an aria-live region, evidence
// level first, then the prominent two-option mode toggle. No AI here yet: the
// "Assistance IA" panel is a later task.
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Analysis, DemoExample, Level, Mode } from '@app/shared';
import { levelLabels, modeLabels, statusLabels, strings } from './strings';

const MIN_CHARS = 20;
const MAX_CHARS = 2000;
const LEVEL_STEPS: Level[] = ['low', 'medium', 'high'];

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
  marginTop: '1.5rem',
};
const row = { display: 'flex', flexWrap: 'wrap' as const, gap: '0.5rem' };

interface Source {
  texte?: string;
  exemple?: string;
}

function signed(points: number): string {
  return points > 0 ? `+${points}` : String(points);
}

function LevelMeter({ level }: { level: Level }) {
  const step = LEVEL_STEPS.indexOf(level);
  return (
    <p style={{ fontWeight: 600 }}>
      {strings.levelLabel} : {levelLabels[level]}{' '}
      <span aria-hidden="true">
        {LEVEL_STEPS.map((_, index) => (index <= step ? '●' : '○')).join(' ')}
      </span>
    </p>
  );
}

interface ResultProps {
  analysis: Analysis;
  mode: Mode | null;
  onMode: (mode: Mode) => void;
}

function Result({ analysis, mode, onMode }: ResultProps) {
  const detected = analysis.modeSource === 'auto';
  return (
    <section style={panel}>
      <h2 style={{ marginTop: 0 }}>{strings.result}</h2>
      <LevelMeter level={analysis.level} />

      <fieldset style={{ border: 'none', padding: 0, margin: '0.75rem 0' }}>
        <legend style={{ fontWeight: 600 }}>{strings.modeLegend}</legend>
        <div style={row}>
          <label>
            <input
              type="radio"
              name="verificateur-mode"
              value="past"
              checked={mode === 'past'}
              onChange={() => onMode('past')}
            />{' '}
            {strings.pastOption}
          </label>
          <label>
            <input
              type="radio"
              name="verificateur-mode"
              value="future"
              checked={mode === 'future'}
              onChange={() => onMode('future')}
            />{' '}
            {strings.futureOption}
          </label>
        </div>
        <p style={{ margin: '0.25rem 0 0' }}>
          {detected
            ? `${strings.detected} : ${modeLabels[analysis.mode]}`
            : `${strings.chosen} : ${modeLabels[analysis.mode]}`}
        </p>
      </fieldset>

      <p style={{ fontWeight: 600 }}>{statusLabels[analysis.status]}</p>
      <p>{strings.sources(analysis.citedSources)}</p>

      <h3>{strings.rules}</h3>
      {analysis.hits.length === 0 ? (
        <p>{strings.noRules}</p>
      ) : (
        <ul>
          {analysis.hits.map((hit) => (
            <li key={`${hit.id}-${hit.reason}`}>
              <strong>{signed(hit.points)}</strong> {hit.id} — {hit.reason}
            </li>
          ))}
        </ul>
      )}

      <h3>{strings.toHelp}</h3>
      <ul>
        {analysis.toHelp.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h3>{strings.notChecked}</h3>
      <ul>
        {analysis.notChecked.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <p>{analysis.explanation}</p>
      <p>{strings.warningSentence}</p>
      <p>{strings.highLevelSentence}</p>
      <p>{strings.disclaimer}</p>
      <p>
        <a href="/methode">{strings.methodLink}</a>
      </p>
    </section>
  );
}

export function VerifierPage() {
  const [text, setText] = useState('');
  const [examples, setExamples] = useState<DemoExample[]>([]);
  const [asked, setAsked] = useState<Source | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch('/api/verifier/exemples')
      .then((res) => (res.ok ? (res.json() as Promise<DemoExample[]>) : []))
      .then((list) => {
        if (live) setExamples(list);
      })
      .catch(() => {
        if (live) setExamples([]);
      });
    return () => {
      live = false;
    };
  }, []);

  const run = async (source: Source, chosen: Mode | null): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/verifier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...source, ...(chosen ? { mode: chosen } : {}) }),
      });
      if (!res.ok) {
        setError(
          res.status === 429
            ? strings.tooMany
            : res.status === 400
              ? strings.required
              : strings.unavailable,
        );
        return;
      }
      setAnalysis((await res.json()) as Analysis);
    } catch {
      setError(strings.unavailable);
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const value = text.trim();
    if (value.length < MIN_CHARS || value.length > MAX_CHARS) {
      setError(strings.required);
      return;
    }
    setAsked({ texte: value });
    void run({ texte: value }, mode);
  };

  const pick = (demo: DemoExample): void => {
    setText(demo.text);
    setAsked({ exemple: demo.id });
    void run({ exemple: demo.id }, mode);
  };

  const chooseMode = (chosen: Mode): void => {
    setMode(chosen);
    if (asked) void run(asked, chosen);
  };

  return (
    <main style={page}>
      <h1>{strings.navTitle}</h1>
      <p>{strings.intro}</p>

      <form onSubmit={submit}>
        <label htmlFor="verificateur-texte" style={{ fontWeight: 600 }}>
          {strings.label}
        </label>
        <textarea
          id="verificateur-texte"
          value={text}
          maxLength={MAX_CHARS}
          placeholder={strings.placeholder}
          onChange={(event) => setText(event.target.value)}
          rows={6}
          style={{ width: '100%', marginTop: '0.5rem', font: 'inherit' }}
        />
        <p style={{ margin: '0.25rem 0' }}>
          {text.length} / {MAX_CHARS}
        </p>
        <button type="submit" disabled={busy}>
          {busy ? strings.busy : strings.submit}
        </button>
      </form>

      <h2 style={{ fontSize: '1.1rem' }}>{strings.examples}</h2>
      <div style={row}>
        {examples.map((demo) => (
          <button
            key={demo.id}
            type="button"
            disabled={busy}
            onClick={() => pick(demo)}
          >
            {demo.label}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {error ? <p role="alert">{error}</p> : null}
        {analysis ? (
          <Result analysis={analysis} mode={mode} onMode={chooseMode} />
        ) : null}
      </div>
    </main>
  );
}
