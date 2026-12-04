// The fixed chrome of Nour's design: the time ruler on the left (its cursor
// follows the page scroll from 2006 to 2046) and the fluted pilaster on the
// right. Decoration only, hidden below 900 px.
import type { CSSProperties } from 'react';
import { TIMELINE_END, TIMELINE_START, TODAY_YEAR } from '../data/museum';
import { useScrollProgress } from '../home/useInView';
import './chrome.css';

const SPAN = TIMELINE_END - TIMELINE_START;
const YEARS = Array.from({ length: SPAN + 1 }, (_, i) => TIMELINE_START + i);

function isMajor(year: number): boolean {
  return (year % 5 === 0 && year !== 2045) || year === TIMELINE_END || year === TIMELINE_START;
}

export function TimeRuler() {
  const progress = useScrollProgress();
  const year = Math.round(TIMELINE_START + progress * SPAN);
  const future = year > TODAY_YEAR;
  return (
    <div aria-hidden="true" className="ruler">
      <div className="ruler__axis ruler__axis--past" />
      <div className="ruler__axis ruler__axis--future" />
      {YEARS.map((y) => {
        const fut = y > TODAY_YEAR;
        const big = isMajor(y);
        const style: CSSProperties = {
          top: `${5 + ((y - TIMELINE_START) / SPAN) * 90}%`,
          width: big ? 18 : 9,
          height: big ? 2 : 1,
          opacity: fut ? Math.max(0.25, 1 - (y - TODAY_YEAR) * 0.035) : 1,
        };
        return (
          <div key={y} className={`ruler__tick${fut ? ' ruler__tick--future' : ''}`} style={style}>
            {big ? <span className="ruler__label">{y}</span> : null}
          </div>
        );
      })}
      <div className="ruler__today" />
      <div
        className={`ruler__cursor${future ? ' ruler__cursor--future' : ''}`}
        style={{ top: `calc(${5 + progress * 90}% - 11px)` }}
      >
        <span className="ruler__cursor-dot" />
        <span>{year}</span>
      </div>
    </div>
  );
}

export function Pilaster() {
  return (
    <div aria-hidden="true" className="pilaster">
      <div className="pilaster__capital" />
      <div className="pilaster__echinus" />
      <div className="pilaster__shaft">
        <div className="pilaster__scan" />
        <div className="pilaster__inscription">
          <span>Memoria futuri · MMXXVI</span>
        </div>
      </div>
      <div className="pilaster__torus" />
      <div className="pilaster__plinth" />
    </div>
  );
}
