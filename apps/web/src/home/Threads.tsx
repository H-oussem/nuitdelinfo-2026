// « Tous les fils » (Nour's design §6.5): one line per room, one label per
// invention. The block is sticky inside a 300vh section and the page scroll
// drives the year from 2006 to 2046; after 2026 the labels blur. Below
// 900 px the section is not sticky: it shows every year at once and the
// timeline scrolls sideways.
import type { CSSProperties, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRoomExhibits, getRooms, TIMELINE_END, TIMELINE_START, TODAY_YEAR } from '../data/museum';
import { useLang, useT } from '../i18n/LanguageContext';
import { exhibitPath } from '../routes';
import { placeChips, yearToPct } from './time';
import './home.css';

const WIDE = '(min-width: 900px)';

function useThreadYear(sectionRef: RefObject<HTMLElement | null>, innerRef: RefObject<HTMLDivElement | null>) {
  const [year, setYear] = useState(TIMELINE_START);
  useEffect(() => {
    const wide = typeof window.matchMedia === 'function' ? window.matchMedia(WIDE) : null;
    let frame = 0;
    const update = () => {
      frame = 0;
      const section = sectionRef.current;
      const inner = innerRef.current;
      if (!section || !inner) return;
      if (wide && !wide.matches) {
        setYear(TIMELINE_END);
        return;
      }
      const rect = section.getBoundingClientRect();
      const intro = inner.previousElementSibling;
      const head = intro ? intro.getBoundingClientRect().bottom - rect.top : 0;
      const stickyTop = parseFloat(getComputedStyle(inner).top) || 16;
      const travel = Math.max(1, rect.height - head - inner.offsetHeight - 72);
      const progress = Math.min(1, Math.max(0, (stickyTop - rect.top - head) / travel));
      setYear(Math.round(TIMELINE_START + progress * (TIMELINE_END - TIMELINE_START)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sectionRef, innerRef]);
  return year;
}

export function Threads() {
  const t = useT();
  const lang = useLang();
  const th = t.home.threads;
  const sectionRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const year = useThreadYear(sectionRef, innerRef);
  const cursorPct = yearToPct(year) * 100;
  const future = year > TODAY_YEAR;
  const todayPct = yearToPct(TODAY_YEAR) * 100;

  const trackStyle: CSSProperties = {
    width: `${cursorPct}%`,
    background: future
      ? `linear-gradient(90deg, #0f7b63 0, #0f7b63 ${(todayPct / cursorPct) * 100}%, #6b4bde ${(todayPct / cursorPct) * 100}%, rgba(107,75,222,.4) 100%)`
      : '#0f7b63',
  };

  return (
    <section id="fils" ref={sectionRef} className="threads" aria-labelledby="titre-fils">
      <div className="threads__intro">
        <p className="home-eyebrow">{th.eyebrow}</p>
        <h2 id="titre-fils" className="home-title">
          {th.title}
        </h2>
        <p className="home-intro">{th.intro}</p>
      </div>
      <div ref={innerRef} className="threads__sticky">
        <div className="threads__scroller">
          <div className="threads__board">
            <div aria-hidden="true" className="threads__today" />
            <div aria-hidden="true" className="threads__today-label">
              {th.today}
            </div>
            <div
              aria-hidden="true"
              className={`threads__cursor${future ? ' threads__cursor--future' : ''}`}
              style={{ left: `${cursorPct}%` }}
            >
              <span className="threads__cursor-tag">{year}</span>
            </div>
            <ul className="threads__lanes">
              {getRooms().map((room) => {
                const exhibits = [...getRoomExhibits(room.id)].sort((a, b) => a.year - b.year);
                const placed = placeChips(exhibits.map((e) => e.year));
                return (
                  <li key={room.id} className="threads__lane">
                    <span className="threads__lane-name">{t.roomNames[room.id]}</span>
                    <div aria-hidden="true" className="threads__rail" />
                    <div aria-hidden="true" className="threads__progress" style={trackStyle} />
                    <ul className="threads__chips">
                      {exhibits.map((exhibit, index) => {
                        const fut = exhibit.year > TODAY_YEAR;
                        const shown = exhibit.year <= year;
                        const chip = placed[index];
                        const blur = fut ? Math.min(2.2, (exhibit.year - TODAY_YEAR) * 0.11) : 0;
                        const style: CSSProperties = {
                          left: `${yearToPct(exhibit.year) * 100}%`,
                          opacity: shown ? (fut ? Math.max(0.55, 1 - (exhibit.year - TODAY_YEAR) * 0.02) : 1) : 0,
                          filter: `blur(${shown ? blur : 6}px)`,
                          transform: `scale(${shown ? 1 : 0.85})`,
                          visibility: shown ? 'visible' : 'hidden',
                        };
                        const label = `${exhibit.year} · ${exhibit.title[lang]}`;
                        return (
                          <li
                            key={exhibit.id}
                            className={`chip chip--${chip?.up ? 'up' : 'down'}${fut ? ' chip--future' : ''}`}
                            style={style}
                          >
                            <span aria-hidden="true" className="chip__stem" />
                            <span aria-hidden="true" className="chip__dot" />
                            <Link
                              to={exhibitPath(exhibit.id)}
                              className="chip__card"
                              title={label}
                              style={{ transform: `translateX(${chip?.anchor ?? '-50%'})` }}
                            >
                              <span className="chip__year">{exhibit.year}</span>
                              <span className="chip__title">{exhibit.title[lang]}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ul>
            <div aria-hidden="true" className="threads__scale">
              <span style={{ left: 0 }}>2006</span>
              <span style={{ left: '25%', transform: 'translateX(-50%)' }}>2016</span>
              <span className="threads__scale--future" style={{ left: '75%', transform: 'translateX(-50%)' }}>
                2036
              </span>
              <span className="threads__scale--future" style={{ right: 0 }}>
                2046
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
