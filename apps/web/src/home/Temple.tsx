// « Un temple pour cinq salles »: one column per room, flanked by two statues
// (the past in marble, the future in aluminium: one photo, two finishes). A sixth, broken column stays
// at the edge: the matrix anomaly « five rooms announced, six shown ».
import { Link } from 'react-router-dom';
import { getRooms, getRoomSummary } from '../data/museum';
import { useT } from '../i18n/LanguageContext';
import { roomPath } from '../routes';
import './home.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'] as const;

export function Temple() {
  const t = useT();
  const temple = t.home.temple;
  const rooms = getRooms().map(getRoomSummary);

  return (
    <section id="salles" className="temple-section" aria-labelledby="titre-plan">
      <p className="home-eyebrow">{t.home.mapHeading}</p>
      <h2 id="titre-plan" className="home-title">
        {temple.title}
      </h2>
      <p className="home-intro temple-section__intro">{temple.intro}</p>

      <div className="temple-row">
        <figure className="statue">
          <div className="statue__niche">
            {/* Photo: Shonagon, Wikimedia Commons, CC0 (Louvre, 2019). */}
            <img className="statue__photo statue__photo--louvre" src="/images/victoire-samothrace.jpg" alt={temple.pastAlt} />
          </div>
          <div aria-hidden="true" className="statue__plinth" />
          <figcaption className="statue__cartel">
            <span className="statue__name">{temple.pastName}</span>
            <span className="statue__meta">{temple.pastMeta}</span>
            <span className="statue__role">{temple.pastRole}</span>
          </figcaption>
        </figure>

        <div className="temple">
          <div aria-hidden="true" className="temple__pediment">
            <div className="temple__tympanum" />
            <div className="temple__jewel" />
          </div>
          <div className="temple__architrave">{temple.architrave}</div>
          <ul className="temple__columns">
            {rooms.map((room, index) => (
              <li key={room.id}>
                <Link to={roomPath(room.id)} className="column">
                  <span aria-hidden="true" className="column__abacus" />
                  <span aria-hidden="true" className="column__echinus" />
                  <span aria-hidden="true" className="column__band" />
                  <span className="column__shaft">
                    <span aria-hidden="true" className="column__num">
                      {ROMAN[index]}
                    </span>
                    <span className="column__plate">
                      <span className="column__name" lang="fr">
                        {t.roomNames[room.id]}
                      </span>
                      <span className="column__period">
                        <span className="sr-only">{t.rooms.periodLabel} : </span>
                        {t.rooms.period(room.firstYear, room.lastYear)}
                      </span>
                      <span className="column__count">{t.rooms.count(room.count)}</span>
                    </span>
                  </span>
                  <span aria-hidden="true" className="column__torus" />
                  <span aria-hidden="true" className="column__plinth" />
                </Link>
              </li>
            ))}
            <li className="column column--closed">
              <span aria-hidden="true" className="column__abacus" />
              <span className="column__shaft">
                <span className="column__plate">
                  <span className="column__name">{t.matrice.closedRoom.title}</span>
                  <span className="column__count">{t.matrice.closedRoom.meta}</span>
                </span>
              </span>
              <span aria-hidden="true" className="column__plinth" />
            </li>
          </ul>
          <div aria-hidden="true" className="temple__steps">
            <span />
            <span />
            <span />
          </div>
          <div aria-hidden="true" className="temple__floor" />
        </div>

        <figure className="statue statue--future">
          <div className="statue__niche">
            <img className="statue__photo" src="/images/victoire-2046.jpg" alt={temple.futureAlt} />
            <span aria-hidden="true" className="statue__shine" />
          </div>
          <div aria-hidden="true" className="statue__plinth" />
          <figcaption className="statue__cartel">
            <span className="statue__name">{temple.futureName}</span>
            <span className="statue__meta">{temple.futureMeta}</span>
            <span className="statue__role">{temple.futureRole}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
