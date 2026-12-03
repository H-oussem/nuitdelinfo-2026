import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { fr } from '../i18n/fr';
import { quizPath } from '../routes';
import { CROSSING_DURATION_MS } from '../traversee/engine';
import { useTraversee } from '../traversee/TraverseeContext';

function formatElapsed(ms: number): string {
  const clamped = Math.max(0, Math.min(CROSSING_DURATION_MS, ms));
  const totalSeconds = Math.floor(clamped / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function TraverseePage() {
  useDocumentTitle(fr.traversee.title);
  const { state, now, start, stop, reset } = useTraversee();

  const elapsedMs =
    state.status === 'finished'
      ? CROSSING_DURATION_MS
      : state.startedAt !== null && state.status === 'running'
        ? Math.min(CROSSING_DURATION_MS, Math.max(0, now - state.startedAt))
        : 0;

  return (
    <section className="section traversee-page">
      <h1 className="page-title">{fr.traversee.title}</h1>
      <p className="section__intro">{fr.traversee.intro}</p>

      <div className="actions">
        {state.status === 'idle' ? (
          <button type="button" className="button button--primary" onClick={start}>
            {fr.traversee.start}
          </button>
        ) : state.status === 'running' ? (
          <button type="button" className="button button--ghost" onClick={stop}>
            {fr.traversee.stop}
          </button>
        ) : (
          <button type="button" className="button button--primary" onClick={reset}>
            {fr.traversee.restart}
          </button>
        )}
        <Link to={quizPath} className="button button--ghost">
          {fr.traversee.quizLink}
        </Link>
      </div>

      <div className="panel">
        <div className="traversee-progress__header">
          <label htmlFor="traversee-progress" className="traversee-progress__label">
            {fr.traversee.progressLabel}
          </label>
          <span className="traversee-progress__time">
            {formatElapsed(elapsedMs)} / 3:00
          </span>
        </div>
        <progress
          id="traversee-progress"
          className="traversee-progress__bar"
          value={elapsedMs}
          max={CROSSING_DURATION_MS}
        />
      </div>

      {state.status === 'finished' ? (
        <section className="panel">
          <h2 className="panel__title">{fr.traversee.summaryTitle}</h2>
          <p>{fr.traversee.summaryText}</p>
        </section>
      ) : null}

      <section className="panel" aria-live="polite">
        <h2 className="panel__title">{fr.traversee.logTitle}</h2>
        {state.fired.length === 0 ? (
          <p className="panel__lead">{fr.traversee.logEmpty}</p>
        ) : (
          <ul className="traversee-log">
            {state.fired.map((entry) => {
              const offsetMs =
                state.startedAt !== null ? Math.max(0, entry.at - state.startedAt) : 0;
              return (
                <li key={`${entry.id}-${entry.at}`} className="traversee-log__item">
                  <span className="traversee-log__time">{formatElapsed(offsetMs)}</span>
                  <span>{fr.traversee.events[entry.id]}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </section>
  );
}
