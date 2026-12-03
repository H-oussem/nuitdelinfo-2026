// /methode: the rules, thresholds, AI behaviour, data handling and limits,
// all rendered from GET /api/methode so the page cannot drift from the code.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { MethodInfo, RuleDefinition } from '@app/shared';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { fr } from '../i18n/fr';
import { verifierPath } from '../routes';

const strings = fr.verificateur;

function RuleList({ rules }: { rules: RuleDefinition[] }) {
  return (
    <ul>
      {rules.map((rule) => (
        <li key={rule.id}>
          <strong>{rule.id}</strong> {rule.label}
        </li>
      ))}
    </ul>
  );
}

export function MethodePage() {
  useDocumentTitle(strings.method.title);
  const [method, setMethod] = useState<MethodInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch('/api/methode')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MethodInfo>;
      })
      .then((info) => {
        if (live) setMethod(info);
      })
      .catch((cause: unknown) => {
        if (live) setError(cause instanceof Error ? cause.message : 'Erreur');
      });
    return () => {
      live = false;
    };
  }, []);

  if (error) {
    return (
      <section className="section verifier-page">
        <p role="alert" className="notice">
          {error}
        </p>
      </section>
    );
  }
  if (!method) {
    return (
      <section className="section verifier-page">
        <p>{strings.loading}</p>
      </section>
    );
  }

  const pastRules = method.rules.filter((rule) => rule.mode !== 'future');
  const futureRules = method.rules.filter((rule) => rule.mode !== 'past');

  return (
    <section className="section verifier-page">
      <h1 className="page-title">{strings.method.title}</h1>
      <p className="section__intro">{strings.method.intro}</p>

      <div className="panel">
        <h2 className="panel__title">{strings.method.detection}</h2>
        <p>
          Une année après 2026 = futur, quelle que soit la conjugaison. Sans
          année, seuls les marqueurs de futur comptent (sera, va, d&apos;ici,
          prévu, devrait, -ra / -ront) : le conditionnel (-rait) n&apos;en est pas
          un. Une année avant 2020 et une phrase au futur : le texte mélange les
          deux. Les années 2020–2026 comptent comme une étape d&apos;aujourd&apos;hui.
        </p>

        <h2 className="panel__title">{strings.method.rules}</h2>
        <h3 className="panel__subtitle">{strings.method.pastGroup}</h3>
        <RuleList rules={pastRules} />
        <h3 className="panel__subtitle">{strings.method.futureGroup}</h3>
        <RuleList rules={futureRules} />

        <h2 className="panel__title">{strings.method.thresholds}</h2>
        <ul>
          <li>
            Passé : faible {method.thresholds.past.low}, moyen{' '}
            {method.thresholds.past.medium}, élevé {method.thresholds.past.high}.
          </li>
          <li>
            Futur : faible {method.thresholds.future.low}, moyen{' '}
            {method.thresholds.future.medium}, élevé {method.thresholds.future.high}.
          </li>
        </ul>

        <h2 className="panel__title">{strings.method.ai}</h2>
        <p>
          L&apos;IA propose seulement des affirmations à vérifier, dans un panneau
          séparé : elle ne lit jamais le verdict et ne le change jamais. Modèle :{' '}
          {method.model ?? strings.method.noModel}. Appels par analyse :{' '}
          {method.aiCallsPerAnalysis.web} sur le web, {method.aiCallsPerAnalysis.curl}{' '}
          en curl.
        </p>

        <h2 className="panel__title">{strings.method.data}</h2>
        <ul>
          {method.dataHandling.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <h2 className="panel__title">{strings.method.curl}</h2>
        <pre className="verifier-code">
          <code>
            curl --data-urlencode "texte=..." {'<site>'}/verifier [--data
            "mode=passe|futur"]
          </code>
        </pre>

        <h2 className="panel__title">{strings.method.limits}</h2>
        <ul>
          {method.limits.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <p>{strings.warningSentence}</p>
        <p>{strings.highLevelSentence}</p>
        <p>
          <Link to={verifierPath}>{strings.verifierLink}</Link>
        </p>
      </div>
    </section>
  );
}
