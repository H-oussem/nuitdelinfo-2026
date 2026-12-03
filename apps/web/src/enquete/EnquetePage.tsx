// /expo/:id/enquete: « Pourquoi ce statut ? ». The evidence, the rule and three
// anomalies replayed on a copy of the data.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Enquete, EnqueteScenario, EvidenceRow, ScenarioId } from '@app/shared';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { NotFoundPage } from '../pages/NotFoundPage';
import { exhibitPath } from '../routes';
import { NetworkError, fetchEnquete } from './api';
import { hasEnquete } from './config';
import { EvidenceLevelBadge } from './EvidenceLevelBadge';
import { beforeArrow, isHttpLink, shortDate, statusChanged } from './format';
import { strings } from './strings';
import './enquete.css';

type Load =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; enquete: Enquete };

export function EnquetePage() {
  const { id = '' } = useParams();
  return hasEnquete(id) ? <EnqueteView id={id} /> : <NotFoundPage />;
}

function EnqueteView({ id }: { id: string }) {
  const [load, setLoad] = useState<Load>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<ScenarioId | null>(null);
  useDocumentTitle(load.kind === 'ready' ? strings.title(load.enquete.exhibit.title, load.enquete.exhibit.year) : strings.pageTitle);

  useEffect(() => {
    const controller = new AbortController();
    setLoad({ kind: 'loading' });
    fetchEnquete(id, controller.signal).then(
      (enquete) => setLoad({ kind: 'ready', enquete }),
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setLoad({
          kind: 'error',
          message: error instanceof NetworkError ? strings.needsNetwork : strings.serverError,
        });
      },
    );
    return () => controller.abort();
  }, [id, attempt]);

  if (load.kind !== 'ready') {
    return (
      <article className="enquete">
        <p className="enquete__back">
          <Link to={exhibitPath(id)}>{strings.back}</Link>
        </p>
        {load.kind === 'loading' ? (
          <p className="enquete__status" role="status">
            {strings.loading}
          </p>
        ) : (
          <div className="enquete__status" role="alert">
            <p>{load.message}</p>
            <button type="button" className="button" onClick={() => setAttempt((n) => n + 1)}>
              {strings.retry}
            </button>
          </div>
        )}
      </article>
    );
  }

  const { enquete } = load;
  const scenario = enquete.scenarios.find((s) => s.id === selected) ?? null;

  return (
    <article className="enquete">
      <header>
        <p className="enquete__back">
          <Link to={exhibitPath(enquete.exhibit.id)}>{strings.back}</Link>
        </p>
        <h1 className="page-title enquete__title">
          {strings.title(enquete.exhibit.title, enquete.exhibit.year)}
        </h1>
        <p className="enquete__lead">{strings.lead}</p>
      </header>

      <section className="panel" aria-labelledby="enquete-resultat">
        <h2 id="enquete-resultat" className="panel__title">
          {strings.resultHeading}
        </h2>
        <p className="enquete__result">
          <span className="enquete__result-label">{strings.resultLabel}</span>
          <span className="enquete__result-text">{beforeArrow(enquete.result.sentence)} →</span>
          <EvidenceLevelBadge level={enquete.result.level} />
        </p>
      </section>

      <section className="panel" aria-labelledby="enquete-regle">
        <h2 id="enquete-regle" className="panel__title">
          {strings.ruleHeading}
        </h2>
        <ol className="enquete__rule">
          {enquete.rule.map((sentence) => (
            <li key={sentence}>{sentence}</li>
          ))}
        </ol>
      </section>

      <section className="panel" aria-labelledby="enquete-sources">
        <h2 id="enquete-sources" className="panel__title">
          {strings.sourcesHeading}
        </h2>
        <EvidenceTable rows={enquete.rows} caption={strings.sourcesCaption} />
      </section>

      <section className="panel" aria-labelledby="enquete-limites">
        <h2 id="enquete-limites" className="panel__title">
          {strings.limitsHeading}
        </h2>
        <ul className="enquete__limits">
          {enquete.limits.map((sentence) => (
            <li key={sentence}>{sentence}</li>
          ))}
        </ul>
      </section>

      <section className="panel" aria-labelledby="enquete-rejouer">
        <h2 id="enquete-rejouer" className="panel__title">
          {strings.replayHeading}
        </h2>
        <ul className="enquete__scenarios">
          {enquete.scenarios.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="enquete__scenario-button"
                aria-pressed={s.id === selected}
                onClick={() => setSelected(s.id === selected ? null : s.id)}
              >
                {s.title}
              </button>
            </li>
          ))}
        </ul>
        {scenario ? <ScenarioView scenario={scenario} /> : <p>{strings.replayHint}</p>}
      </section>
    </article>
  );
}

function ScenarioView({ scenario }: { scenario: EnqueteScenario }) {
  const changed = statusChanged(scenario.initial, scenario.corrected);
  return (
    <div className="enquete__scenario">
      <p>{scenario.anomaly}</p>
      <p className="enquete__copy-note">{strings.workingCopy}</p>
      <EvidenceTable rows={scenario.rows} caption={strings.copyCaption} />
      <div className="enquete__cards">
        <section className="enquete__card" aria-labelledby={`initial-${scenario.id}`}>
          <h3 id={`initial-${scenario.id}`} className="enquete__card-title">
            {strings.initialCard}
          </h3>
          <p className="enquete__card-sentence">
            <span>{beforeArrow(scenario.initial.sentence)} →</span>
            <EvidenceLevelBadge level={scenario.initial.level} />
          </p>
        </section>
        <section className="enquete__card" aria-labelledby={`corrected-${scenario.id}`}>
          <h3 id={`corrected-${scenario.id}`} className="enquete__card-title">
            {strings.correctedCard}
          </h3>
          <p className="enquete__card-sentence">
            <span>{beforeArrow(scenario.corrected.sentence)} →</span>
            <EvidenceLevelBadge level={scenario.corrected.level} />
          </p>
        </section>
      </div>
      <p className="enquete__verdict">
        {changed ? strings.ruleChanged(scenario.rule) : strings.ruleFixedCount(scenario.rule)}
      </p>
      <p className="enquete__correction">
        <strong>{strings.proposed}</strong> {scenario.correction}
      </p>
    </div>
  );
}

function EvidenceTable({ rows, caption }: { rows: EvidenceRow[]; caption: string }) {
  return (
    // Focusable so the keyboard can scroll it on a narrow screen.
    <div className="enquete-scroll" role="region" aria-label={caption} tabIndex={0}>
      <table className="enquete-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{strings.columns.n}</th>
            <th scope="col">{strings.columns.source}</th>
            <th scope="col">{strings.columns.site}</th>
            <th scope="col">{strings.columns.checked}</th>
            <th scope="col">{strings.columns.event}</th>
            <th scope="col">{strings.columns.year}</th>
            <th scope="col">{strings.columns.contribution}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.n} className={row.change ? 'is-changed' : undefined}>
              <th scope="row">{row.n}</th>
              <td>
                {isHttpLink(row.url) ? (
                  <a href={row.url} target="_blank" rel="noopener noreferrer">
                    {row.label}
                    <span className="sr-only"> {strings.newTab}</span>
                  </a>
                ) : (
                  row.label
                )}
                {row.change && (
                  <>
                    <br />
                    <span className="enquete-tag">
                      <span className="sr-only">{strings.changeLabel}</span>
                      {row.change}
                    </span>
                  </>
                )}
              </td>
              <td>{row.domain ?? '—'}</td>
              <td>{shortDate(row.checkedAt) ?? strings.noDate}</td>
              <td>{row.event}</td>
              <td>{row.year}</td>
              <td>
                <span className="enquete-contribution__mark" aria-hidden="true">
                  {row.counted ? '✓' : '✕'}
                </span>
                {row.note}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
