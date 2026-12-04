import { Link } from 'react-router-dom';
import { RoomList } from '../components/RoomList';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { ChallengeTree } from '../home/ChallengeTree';
import { Hero } from '../home/Hero';
import { useT } from '../i18n/LanguageContext';
import { ephemeralPath } from '../routes';

export function HomePage() {
  const t = useT();
  useDocumentTitle(t.home.title);
  return (
    <>
      <Hero />
      <div aria-hidden="true" className="dentil dentil--section" />

      <section className="section" aria-labelledby="titre-plan">
        <h2 id="titre-plan" className="section__title">
          {t.home.mapHeading}
        </h2>
        <p className="section__intro">{t.home.mapIntro}</p>
        <RoomList headingLevel={3} />
      </section>

      <div aria-hidden="true" className="dentil dentil--section" />
      <ChallengeTree />

      <section className="banner" aria-labelledby="titre-ephemere">
        <p className="banner__kicker">{t.home.ephemeralKicker}</p>
        <h2 id="titre-ephemere" className="banner__title">
          {t.home.ephemeralTitle}
        </h2>
        <p>{t.home.ephemeralText}</p>
        <Link to={ephemeralPath} className="button">
          {t.home.ephemeralCta}
        </Link>
      </section>
    </>
  );
}
