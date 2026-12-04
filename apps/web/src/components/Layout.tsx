import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useT } from '../i18n/LanguageContext';
import {
  ephemeralPath,
  homePath,
  roomsPath,
  tourStartPath,
  traverseePath,
  verifierPath,
} from '../routes';
import { useTraversee } from '../traversee/TraverseeContext';
import { CarnetFooter } from '../matrice/CarnetDialog';
import { EntrancePortal } from './EntrancePortal';
import { Pilaster, TimeRuler } from './TimeChrome';
import { LanguageToggle } from './LanguageToggle';
import { NetworkBanner } from './NetworkBanner';

export function Layout() {
  const { pathname, hash } = useLocation();
  const { isShaking } = useTraversee();
  const t = useT();
  const mainRef = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);
  // The portal greets visitors who land on the home page; a deep link
  // (/verifier, /#defis…) goes straight to its content.
  const [portalOnLoad] = useState(() => pathname === homePath && !hash);

  // On client-side navigation, restore the top of the page and move focus to
  // the content so keyboard and screen reader users start from the new page.
  // A link with a hash (the « Espace jury » button → /#defis) scrolls to that
  // section instead, even when we are already on the page.
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        previousPath.current = pathname;
        target.scrollIntoView({ block: 'start' });
        return;
      }
    }
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, hash]);

  return (
    <div className="site-shell">
      <EntrancePortal show={portalOnLoad} />
      <TimeRuler />
      <Pilaster />
      <a className="skip-link" href="#contenu">
        {t.skipToContent}
      </a>
      <header className="site-header">
        <Link to={homePath} className="site-header__brand">
          <span aria-hidden="true" className="site-header__mark" />
          <span className="site-header__name">{t.siteName}</span>
        </Link>
        <nav aria-label={t.nav.label} className="site-nav">
          <ul>
            <li>
              <NavLink to={homePath} end>
                {t.nav.home}
              </NavLink>
            </li>
            <li>
              <NavLink to={roomsPath}>{t.nav.map}</NavLink>
            </li>
            <li>
              <Link to={tourStartPath()}>{t.nav.tour}</Link>
            </li>
            <li>
              <NavLink to={ephemeralPath}>{t.nav.ephemeral}</NavLink>
            </li>
            <li>
              <NavLink to={traverseePath}>{t.nav.traversee}</NavLink>
            </li>
            <li>
              <NavLink to={verifierPath}>{t.nav.verifier}</NavLink>
            </li>
          </ul>
        </nav>
        <div className="site-header__actions">
          <Link to={{ pathname: homePath, hash: '#defis' }} className="jury-button">
            <span aria-hidden="true" className="jury-button__medal">
              J
            </span>
            <span>
              {t.nav.jury}
              <span className="jury-button__hint"> · {t.nav.juryHint}</span>
            </span>
          </Link>
          <LanguageToggle />
        </div>
      </header>
      <div aria-hidden="true" className="dentil" />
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
        <p className="site-footer__line">{t.footer.line}</p>
        <p className="site-footer__credit">{t.footer.credit}</p>
        <CarnetFooter />
      </footer>
    </div>
  );
}
