// « Comment lire une œuvre »: past / present / future looks, and the four
// museum stamps (one per status), always with text, never colour alone.
import type { CSSProperties } from 'react';
import type { Status } from '@app/shared';
import { StatusBadge } from '../components/StatusBadge';
import { useT } from '../i18n/LanguageContext';
import { useInView } from './useInView';
import './home.css';

const STAMPS: readonly { status: Status; glyph: string; tilt: number }[] = [
  { status: 'documented', glyph: '●', tilt: -8 },
  { status: 'projected', glyph: '◐', tilt: 6 },
  { status: 'fictional', glyph: '✦', tilt: -4 },
  { status: 'unverified', glyph: '?', tilt: 9 },
];

const STATE_BADGES: readonly Status[][] = [['documented'], ['unverified'], ['projected', 'fictional']];

export function HowToRead() {
  const t = useT();
  const r = t.home.read;
  const [stampsRef, stampsOn] = useInView<HTMLUListElement>();
  return (
    <section id="lire" className="home-section" aria-labelledby="titre-lire">
      <p className="home-eyebrow">{r.eyebrow}</p>
      <h2 id="titre-lire" className="home-title">
        {r.title}
      </h2>
      <p className="home-intro read__intro">{r.intro}</p>

      <div className="read__states">
        {r.states.map((state, index) => (
          <div key={state.period} className="read__state-wrap">
            {index > 0 ? (
              <span aria-hidden="true" className="read__arrow">
                →
              </span>
            ) : null}
            <div className={`read__state read__state--${index}`}>
              <p className="read__period">{state.period}</p>
              <p className="read__word">{state.word}</p>
              <p className="read__text">{state.text}</p>
              <p className="read__badges">
                {(STATE_BADGES[index] ?? []).map((status) => (
                  <StatusBadge key={status} status={status} />
                ))}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="read__notes">
        <div className="read__note">
          <h3>{r.threadTitle}</h3>
          <p>{r.threadText}</p>
        </div>
        <div className="read__note">
          <h3>{r.honestyTitle}</h3>
          <p>{r.honestyText}</p>
        </div>
      </div>

      <div className="stamps">
        <p className="stamps__title">{r.stampsTitle}</p>
        <p className="stamps__intro">{r.stampsIntro}</p>
        <ul ref={stampsRef} className="stamps__list" data-on={stampsOn}>
          {STAMPS.map(({ status, glyph, tilt }, index) => (
            <li key={status} className={`stamp stamp--${status}`}>
              <div
                className="stamp__seal"
                style={{ '--tilt': `${tilt}deg`, '--i': index } as CSSProperties}
              >
                <div className="stamp__inner">
                  <span aria-hidden="true" className="stamp__glyph">
                    {glyph}
                  </span>
                  <span className="stamp__label">{t.status[status]}</span>
                  <span aria-hidden="true" className="stamp__year">
                    MMXXVI
                  </span>
                </div>
              </div>
              <p className="stamp__text">{r.stamps[status]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
