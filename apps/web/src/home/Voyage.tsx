// « Le musée en une phrase » + « L'histoire derrière le musée » (Nour's
// design §6.2): three stations I / II / III. When the block enters the
// viewport the thread draws itself, the cards rise in turn and the prompt
// types itself; it replays on each entry.
import { Link } from 'react-router-dom';
import { getRooms } from '../data/museum';
import { useT } from '../i18n/LanguageContext';
import { exhibitPath, roomsPath, tourStartPath } from '../routes';
import { useInView } from './useInView';
import './home.css';

export function Voyage() {
  const t = useT();
  const v = t.home.voyage;
  const [ref, on] = useInView<HTMLDivElement>('-15% 0px -20% 0px');
  return (
    <section id="comprendre" className="voyage" aria-labelledby="titre-voyage">
      <div className="voyage__sentence">
        <p className="voyage__sentence-eyebrow">{v.sentenceEyebrow}</p>
        <p className="voyage__sentence-text">
          {v.sentenceBefore}
          <span className="voyage__green">{v.sentenceAchievements}</span>
          {v.sentenceMiddle}
          <span className="voyage__violet">{v.sentenceThreads}</span>
          {v.sentenceAfter}
        </p>
      </div>

      <div className="voyage__head">
        <p className="home-eyebrow">{v.eyebrow}</p>
        <h2 id="titre-voyage" className="home-title">
          {v.title}
        </h2>
        <p className="voyage__subtitle">
          {v.subtitle} <span className="voyage__violet-strong">{v.subtitleForget}</span>
        </p>
      </div>

      <div ref={ref} className="voyage__steps" data-on={on}>
        <div aria-hidden="true" className="voyage__rail" />
        <div aria-hidden="true" className="voyage__track" />

        <div className="voyage__card voyage__card--1">
          <div className="voyage__station">
            <span aria-hidden="true" className="voyage__dot voyage__dot--1" />
            <span className="voyage__date">{v.date1}</span>
          </div>
          <div className="voyage__panel voyage__panel--jump">
            <div className="voyage__panel-head">
              <span aria-hidden="true" className="voyage__numeral">I</span>
              <h3>{v.jumpTitle}</h3>
            </div>
            <div aria-hidden="true" className="voyage__terminal">
              <div className="voyage__terminal-bar">
                <i />
                <i />
                <i />
              </div>
              <div className="voyage__terminal-body">
                <div className="voyage__terminal-prompt">$ prompt</div>
                <div className="voyage__terminal-line">
                  <span>&gt;&nbsp;</span>
                  <span className="voyage__typed">{v.typed}</span>
                  <span className="voyage__caret" />
                </div>
              </div>
            </div>
            <div aria-hidden="true" className="voyage__flash" />
            <p>
              {v.jumpBefore}
              <strong>{v.jumpStrong}</strong>
              {v.jumpAfter}
            </p>
            <Link to={exhibitPath('le-prompt')} className="voyage__link">
              {v.jumpLink}
            </Link>
          </div>
        </div>

        <div className="voyage__card voyage__card--2">
          <div className="voyage__station">
            <span aria-hidden="true" className="voyage__dot voyage__dot--2" />
            <span className="voyage__date voyage__date--future">{v.date2}</span>
          </div>
          <div className="voyage__panel voyage__panel--loot">
            <div className="voyage__panel-head">
              <span aria-hidden="true" className="voyage__numeral">II</span>
              <h3>{v.lootTitle}</h3>
            </div>
            <div aria-hidden="true" className="mini-temple">
              <div className="mini-temple__pediment" />
              <div className="mini-temple__architrave" />
              <div className="mini-temple__columns">
                {getRooms().map((room) => (
                  <div key={room.id} className="mini-temple__column">
                    <span>{t.roomNames[room.id]}</span>
                  </div>
                ))}
              </div>
              <div className="mini-temple__step mini-temple__step--1" />
              <div className="mini-temple__step mini-temple__step--2" />
            </div>
            <p>
              {v.lootBefore}
              <strong>{v.lootStrong}</strong>
              {v.lootAfter}
            </p>
            <Link to={roomsPath} className="voyage__link">
              {v.lootLink}
            </Link>
          </div>
        </div>

        <div className="voyage__card voyage__card--3">
          <div className="voyage__station">
            <span aria-hidden="true" className="voyage__dot voyage__dot--3" />
            <span className="voyage__date">{v.date3}</span>
          </div>
          <div className="voyage__panel voyage__panel--fade">
            <div className="voyage__panel-head">
              <span aria-hidden="true" className="voyage__numeral">III</span>
              <h3>{v.fadeTitle}</h3>
            </div>
            <div aria-hidden="true" className="voyage__hourglass-wrap">
              <div className="hourglass hourglass--violet">
                <span className="hourglass__cap hourglass__cap--top" />
                <span className="hourglass__cap hourglass__cap--bottom" />
                <span className="hourglass__bulb hourglass__bulb--top">
                  <span className="hourglass__sand hourglass__sand--top" />
                </span>
                <span className="hourglass__bulb hourglass__bulb--bottom">
                  <span className="hourglass__sand hourglass__sand--bottom" />
                </span>
                <span className="hourglass__stream" />
              </div>
            </div>
            <p>
              {v.fadeBefore}
              <strong>{v.fadeStrong}</strong>
              {v.fadeAfter}
            </p>
            <Link to={tourStartPath()} className="voyage__link">
              {v.fadeLink}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
