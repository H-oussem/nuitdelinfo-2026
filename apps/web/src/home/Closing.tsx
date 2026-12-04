// The end of the home page: the « hasards heureux » exhibition, then the
// « Le temps presse » band with its hourglass.
import { Link } from 'react-router-dom';
import { getEphemeralExhibits, TODAY_YEAR } from '../data/museum';
import { useLang, useT } from '../i18n/LanguageContext';
import { ephemeralPath, exhibitPath, tourStartPath } from '../routes';
import './home.css';

export function LuckyFinds() {
  const t = useT();
  const lang = useLang();
  const exhibits = [...getEphemeralExhibits()].sort((a, b) => a.year - b.year);
  return (
    <section id="ephemere" className="lucky" aria-labelledby="titre-ephemere">
      <div className="lucky__frame">
        <div className="lucky__copy">
          <p className="home-eyebrow">{t.home.ephemeralKicker}</p>
          <h2 id="titre-ephemere" className="home-title">
            {t.home.ephemeralTitle}
          </h2>
          <p className="lucky__text">{t.home.ephemeralText}</p>
          <Link to={ephemeralPath} className="hero2__cta">
            {t.home.ephemeralCta}
          </Link>
        </div>
        <ul className="lucky__list">
          {exhibits.map((exhibit) => (
            <li key={exhibit.id}>
              <Link
                to={exhibitPath(exhibit.id)}
                className={`lucky__item${exhibit.year > TODAY_YEAR ? ' lucky__item--future' : ''}`}
              >
                <span className="lucky__year">{exhibit.year}</span>
                <span className="lucky__title">
                  {exhibit.title[lang]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function TimePressesBand() {
  const t = useT();
  return (
    <section className="band" aria-labelledby="titre-temps">
      <div aria-hidden="true" className="hourglass">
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
      <div className="band__copy">
        <h2 id="titre-temps" className="band__title">
          {t.home.band.title}
        </h2>
        <p className="band__text">{t.home.band.text}</p>
        <Link to={tourStartPath()} className="band__cta">
          {t.home.start}
        </Link>
      </div>
    </section>
  );
}
