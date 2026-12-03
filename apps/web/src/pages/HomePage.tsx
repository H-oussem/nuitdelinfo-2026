import { Link } from 'react-router-dom';
import { RoomList } from '../components/RoomList';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { fr } from '../i18n/fr';
import { ephemeralPath, tourStartPath } from '../routes';

export function HomePage() {
  useDocumentTitle(fr.home.title);
  return (
    <>
      <section className="hero" aria-labelledby="titre-accueil">
        <div className="hero__copy">
          <p className="hero__eyebrow">{fr.home.eyebrow}</p>
          <h1 id="titre-accueil" className="hero__title">
            {fr.siteName}
          </h1>
          <div className="hero__story">
            {fr.home.story.map((sentence) => (
              <p key={sentence}>{sentence}</p>
            ))}
          </div>
          <p className="hero__fading">{fr.home.fading}</p>
          <Link to={tourStartPath()} className="button button--primary button--large">
            {fr.home.start}
          </Link>
        </div>
        <div className="hero__stage" aria-hidden="true">
          <img className="hero__architecture" src="/images/museum-arch.svg" alt="" />
          <div className="hero__orbit"><span /></div>
          <div className="hero__relic" />
          <div className="hero__dust"><span /><span /><span /><span /><span /></div>
        </div>
      </section>

      <section className="section" aria-labelledby="titre-plan">
        <h2 id="titre-plan" className="section__title">
          {fr.home.mapHeading}
        </h2>
        <p className="section__intro">{fr.home.mapIntro}</p>
        <RoomList headingLevel={3} />
      </section>

      <section className="banner" aria-labelledby="titre-ephemere">
        <p className="banner__kicker">{fr.home.ephemeralKicker}</p>
        <h2 id="titre-ephemere" className="banner__title">
          {fr.home.ephemeralTitle}
        </h2>
        <p>{fr.home.ephemeralText}</p>
        <Link to={ephemeralPath} className="button">
          {fr.home.ephemeralCta}
        </Link>
      </section>
    </>
  );
}
