import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { useT } from '../i18n/LanguageContext';
import { traverseePath } from '../routes';

export function QuizPage() {
  const t = useT();
  useDocumentTitle(t.quiz.title);

  return (
    <section className="section">
      <h1 className="page-title">{t.quiz.title}</h1>
      <p className="section__intro">{t.quiz.intro}</p>
      <div className="actions">
        <Link to={traverseePath} className="button button--primary">
          {t.quiz.back}
        </Link>
      </div>
    </section>
  );
}
