import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { fr } from '../i18n/fr';
import { traverseePath } from '../routes';

export function QuizPage() {
  useDocumentTitle(fr.quiz.title);

  return (
    <section className="section">
      <h1 className="page-title">{fr.quiz.title}</h1>
      <p className="section__intro">{fr.quiz.intro}</p>
      <div className="actions">
        <Link to={traverseePath} className="button button--primary">
          {fr.quiz.back}
        </Link>
      </div>
    </section>
  );
}
