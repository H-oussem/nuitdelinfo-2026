import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { useT } from '../i18n/LanguageContext';
import { homePath, roomsPath } from '../routes';

export function NotFoundPage() {
  const t = useT();
  useDocumentTitle(t.notFound.title);
  return (
    <section className="section not-found">
      <p className="not-found__code" aria-hidden="true">
        404
      </p>
      <h1 className="page-title">{t.notFound.heading}</h1>
      <p className="section__intro">{t.notFound.text}</p>
      <p className="actions">
        <Link to={homePath} className="button button--primary">
          {t.notFound.home}
        </Link>
        <Link to={roomsPath} className="button">
          {t.notFound.map}
        </Link>
      </p>
    </section>
  );
}
