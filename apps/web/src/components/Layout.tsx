import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { fr } from '../i18n/fr';
import {
  ephemeralPath,
  homePath,
  roomsPath,
  tourStartPath,
  traverseePath,
  verifierPath,
} from '../routes';
import { useTraversee } from '../traversee/TraverseeContext';
import { NetworkBanner } from './NetworkBanner';

export function Layout() {
  const { pathname } = useLocation();
  const { isShaking } = useTraversee();
  const mainRef = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);

  // On client-side navigation, restore the top of the page and move focus to
  // the content so keyboard and screen reader users start from the new page.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#contenu">
        {fr.skipToContent}
      </a>
      <header className="site-header">
        <Link to={homePath} className="site-header__brand">
          <span aria-hidden="true" className="site-header__mark" />
          <span className="site-header__name">{fr.siteName}</span>
        </Link>
        <nav aria-label={fr.nav.label} className="site-nav">
          <ul>
            <li>
              <NavLink to={homePath} end>
                {fr.nav.home}
              </NavLink>
            </li>
            <li>
              <NavLink to={roomsPath}>{fr.nav.map}</NavLink>
            </li>
            <li>
              <Link to={tourStartPath()}>{fr.nav.tour}</Link>
            </li>
            <li>
              <NavLink to={ephemeralPath}>{fr.nav.ephemeral}</NavLink>
            </li>
            <li>
              <NavLink to={traverseePath}>{fr.nav.traversee}</NavLink>
            </li>
            <li>
              <NavLink to={verifierPath}>{fr.nav.verifier}</NavLink>
            </li>
          </ul>
        </nav>
      </header>
      <NetworkBanner />
      <main
        id="contenu"
        ref={mainRef}
        tabIndex={-1}
        className={`site-main${isShaking ? ' is-shaking' : ''}`}
      >
        <Outlet />
      </main>
      <footer className="site-footer">
        <p className="site-footer__line">{fr.footer.line}</p>
        <p className="site-footer__credit">{fr.footer.credit}</p>
      </footer>
    </>
  );
}
