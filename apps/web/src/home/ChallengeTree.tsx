// « L'arbre des 5 défis »: the five Nuit de l'Info challenges as leaves on a
// branch, from a living leaf (I) to light (V). One click per challenge.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../i18n/LanguageContext';
import { carnetPath, exhibitPath, traverseePath, verifierPath } from '../routes';
import { curlCommand } from './time';
import { useInView } from './useInView';
import './home.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'] as const;

/** Where each leaf leads. The curl leaf has no page: it copies a command. */
const TARGETS: readonly (string | null)[] = [
  verifierPath,
  traverseePath,
  `${exhibitPath('regard-webb')}/enquete`,
  carnetPath,
  null,
];

export function ChallengeTree() {
  const t = useT().home.tree;
  const [copyStatus, setCopyStatus] = useState('');
  const [gridRef, on] = useInView<HTMLDivElement>();

  const copyCurl = async () => {
    const command = curlCommand(window.location.origin);
    try {
      await navigator.clipboard.writeText(command);
      setCopyStatus(t.copied);
    } catch {
      setCopyStatus(t.copyFailed(command));
    }
  };

  return (
    <section id="defis" className="tree" aria-labelledby="titre-defis">
      <p className="home-eyebrow">{t.eyebrow}</p>
      <h2 id="titre-defis" className="home-title">
        {t.title}
      </h2>
      <p className="home-intro">
        {t.introBefore}
        <strong className="tree__past">I</strong>
        {t.introMiddle}
        <strong className="tree__future">V</strong>
        {t.introAfter}
      </p>

      <div ref={gridRef} className="tree__grid" data-on={on}>
        <div aria-hidden="true" className="tree__branch">
          <span className="tree__start">{t.start}</span>
          <span className="tree__end">{t.end}</span>
        </div>
        {t.leaves.map((leaf, index) => {
          const target = TARGETS[index];
          return (
            <div key={leaf.tag} className={`leaf leaf--${index + 1}`}>
              <span aria-hidden="true" className="leaf__stem" />
              <div aria-hidden="true" className="leaf__shape">
                <div className="leaf__edge" />
                <div className="leaf__fill" />
                {index > 0 ? <div className="leaf__tint" /> : null}
              </div>
              <span aria-hidden="true" className="leaf__vein" />
              {index === 3 ? (
                <>
                  <span aria-hidden="true" className="leaf__glitch leaf__glitch--a" />
                  <span aria-hidden="true" className="leaf__glitch leaf__glitch--b" />
                </>
              ) : null}
              <article className="leaf__body">
                <span className="leaf__num">{ROMAN[index]}</span>
                <span className="leaf__tag">{leaf.tag}</span>
                <h3 className="leaf__title">{leaf.title}</h3>
                {index === 1 ? <span className="leaf__hand">{t.onceUpon}</span> : null}
                <p className="leaf__text">{leaf.text}</p>
                {target ? (
                  <Link to={target} className="leaf__cta">
                    {leaf.cta}&nbsp;→
                  </Link>
                ) : (
                  <button type="button" className="leaf__cta" onClick={() => void copyCurl()}>
                    {leaf.cta}
                  </button>
                )}
              </article>
            </div>
          );
        })}
      </div>
      <p role="status" aria-live="polite" className="tree__status">
        {copyStatus}
      </p>
    </section>
  );
}
