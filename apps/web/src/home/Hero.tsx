// Home hero: a dissolving title, the « montre qui s'efface » (2006 → 2046
// around a dial, today at the top) and an entry ticket to the guided tour.
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { getTour, TODAY_YEAR } from '../data/museum';
import { useT } from '../i18n/LanguageContext';
import { roomsPath, tourStartPath } from '../routes';
import { futureOpacity, polar, timelineYears, watchAngle } from './time';
import './home.css';

const GREEN = '#0f7b63';
const VIOLET = '#6b4bde';

/** The six relics orbiting the watch: exhibit id + year. */
const RELIC_YEARS = [2006, 2015, 2021, 2034, 2038, 2046] as const;

function DissolvingWord({ text }: { text: string }) {
  let index = 0;
  return (
    <span className="hero2__future">
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, w) => (
        <span key={`${word}-${w}`} aria-hidden="true">
          {w > 0 ? ' ' : null}
          {[...word].map((letter) => {
            const delay = index++ * 0.11;
            return (
              <span key={`${letter}-${delay}`} className="hero2__letter" style={{ animationDelay: `${delay}s` }}>
                {letter}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

function Watch({ today, relics }: { today: string; relics: readonly string[] }) {
  const exhibits = getTour();
  return (
    <div className="watch" aria-hidden="true">
      <div className="watch__crown" />
      <div className="watch__case" />
      <div className="watch__dial">
        {timelineYears().map((year) => {
          const big = year % 5 === 0;
          const future = year > TODAY_YEAR;
          const style: CSSProperties = {
            transform: `rotate(${watchAngle(year)}deg)`,
            width: big ? 3 : 2,
            background: `linear-gradient(180deg, ${future ? VIOLET : GREEN} 0 ${big ? '6.5%' : '4%'}, transparent 0)`,
            opacity: futureOpacity(year, 0.045, 0.14),
          };
          return <div key={year} className="watch__tick" style={style} />;
        })}
        <div className="watch__ring" />
        {exhibits.map((exhibit) => {
          const { left, top } = polar(exhibit.year, 37);
          const future = exhibit.year > TODAY_YEAR;
          return (
            <span
              key={exhibit.id}
              className={`watch__dot${future ? ' watch__dot--future' : ''}`}
              style={{ left: `${left}%`, top: `${top}%` }}
            />
          );
        })}
      </div>
      <div className="watch__hand" />
      <div className="watch__center">
        <div className="watch__year">{TODAY_YEAR}</div>
        <div className="watch__today">{today}</div>
      </div>
      <div className="watch__mark" />
      <div className="watch__label watch__label--past">2006</div>
      <div className="watch__label watch__label--future">2046</div>
      <div className="watch__orbit" />
      {RELIC_YEARS.map((year, i) => {
        const { left, top } = polar(year, 56);
        const future = year > TODAY_YEAR;
        return (
          <div
            key={year}
            className={`relic${future ? ' relic--future' : ''}`}
            style={{ left: `${left}%`, top: `${top}%`, animationDuration: `${3 + (year % 3)}s`, animationDelay: `${-(year % 5)}s` }}
          >
            <div className="relic__frame">
              <span className="relic__glyph">{String(year).slice(2)}</span>
            </div>
            <div className="relic__label">
              {year} · {relics[i]}
            </div>
          </div>
        );
      })}
      {Array.from({ length: 22 }, (_, i) => {
        const theta = ((-62 + i * (170 / 21) + (((i * 37) % 11) - 5)) * Math.PI) / 180;
        const radius = 44 + ((i * 53) % 9);
        const size = 3 + ((i * 7) % 5);
        const style: CSSProperties = {
          left: `${50 + radius * Math.sin(theta)}%`,
          top: `${50 - radius * Math.cos(theta)}%`,
          width: size,
          height: size,
          background: i % 3 === 0 ? GREEN : VIOLET,
          animation: `drift${1 + (i % 3)} ${5 + ((i * 13) % 6)}s ease-out ${-(i * 0.9)}s infinite`,
        };
        return <span key={i} className="watch__particle" style={style} />;
      })}
    </div>
  );
}

export function Hero() {
  const t = useT();
  const h = t.home.hero;
  return (
    <section className="hero2" aria-labelledby="titre-accueil">
      <div className="hero2__copy">
        <p className="hero2__eyebrow">
          <span aria-hidden="true" className="hero2__rule" />
          {h.eyebrow}
        </p>
        <h1 id="titre-accueil" className="hero2__title">
          {h.titleStart} <span className="hero2__memories">{h.titleMemories}</span>{' '}
          <DissolvingWord text={h.titleFuture} />
        </h1>
        {t.home.story.map((sentence) => (
          <p key={sentence} className="hero2__story">
            {sentence}
          </p>
        ))}
        <p className="hero2__fading">{t.home.fading}</p>
        <div className="hero2__actions">
          <Link to={tourStartPath()} className="hero2__cta hero2__cta--primary">
            {t.home.start}
          </Link>
          <Link to={roomsPath} className="hero2__cta">
            {h.enterRooms}
          </Link>
        </div>
      </div>

      <div className="hero2__object">
        <Watch today={h.today} relics={h.relics} />
        <Link to={tourStartPath()} className="ticket">
          <div className="ticket__main">
            <div className="ticket__museum">{h.ticketMuseum}</div>
            <div className="ticket__admission">{h.ticketAdmission}</div>
            <div className="ticket__visit">
              {h.ticketVisit} <strong className="tree__past">2006</strong> →{' '}
              <strong className="tree__future">2046</strong>
            </div>
            <div className="ticket__foot">
              <span>{h.ticketValid}</span>
              <span className="ticket__number">N° MMXXVI·0412</span>
            </div>
            <span className="sr-only"> · {h.ticketLabel}</span>
          </div>
          <div aria-hidden="true" className="ticket__perforation" />
          <div aria-hidden="true" className="ticket__stub">
            <span className="ticket__stub-label">{h.ticketStub}</span>
            <span className="ticket__barcode" />
          </div>
        </Link>
      </div>
    </section>
  );
}
