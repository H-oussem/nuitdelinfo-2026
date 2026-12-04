import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { useT } from '../i18n/LanguageContext';
import { roomsPath, tourStartPath } from '../routes';

export function TourEndPage() {
  const t = useT();
  useDocumentTitle(t.tourEnd.title);
  return (
    <section className="section not-found">
      <h1 className="page-title">{t.tourEnd.title}</h1>
      {t.tourEnd.text.map((sentence) => (
        <p key={sentence} className="section__intro">
          {sentence}
        </p>
      ))}
      <p className="actions">
        <Link to={tourStartPath()} className="button button--primary">
          {t.tourEnd.again}
        </Link>
        <Link to={roomsPath} className="button">
          {t.tourEnd.map}
        </Link>
      </p>
    </section>
  );
}
