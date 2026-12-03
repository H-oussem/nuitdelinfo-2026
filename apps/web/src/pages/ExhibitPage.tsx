import { Link, useParams } from 'react-router-dom';
import { ExhibitImage } from '../components/ExhibitImage';
import { OriginTag } from '../components/OriginTag';
import { StatusBadge } from '../components/StatusBadge';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { enqueteLinkLabel, enquetePath, hasEnquete } from '../enquete/config';
import { getExhibit, getRoom, getTourStep, isFutureMemory } from '../data/museum';
import { fr } from '../i18n/fr';
import { exhibitPath, roomPath, tourEndPath } from '../routes';
import { NotFoundPage } from './NotFoundPage';

export function ExhibitPage() {
  const { id = '' } = useParams();
  const exhibit = getExhibit(id);
  useDocumentTitle(exhibit ? exhibit.title.fr : fr.notFound.title);
  if (!exhibit) return <NotFoundPage />;

  const room = getRoom(exhibit.room);
  const step = getTourStep(exhibit.id);
  const future = isFutureMemory(exhibit);
  // At the end of a chain, the tour continues in the next room.
  const nextRoomExhibit = exhibit.next === null ? (step?.next ?? null) : null;
  const nextRoom = nextRoomExhibit ? getRoom(nextRoomExhibit.room) : undefined;

  return (
    <article className={`exhibit${future ? ' exhibit--future' : ''}`} data-room={exhibit.room}>
      {step && (
        <div className="tour">
          <p className="tour__step">{fr.exhibit.tourStep(step.index, step.total)}</p>
          <div
            className="progress"
            role="progressbar"
            aria-label={fr.exhibit.tourProgress}
            aria-valuemin={0}
            aria-valuemax={step.total}
            aria-valuenow={step.index}
            aria-valuetext={fr.exhibit.tourStep(step.index, step.total)}
          >
            <span className="progress__bar" style={{ width: `${(step.index / step.total) * 100}%` }} />
          </div>
        </div>
      )}

      <header className="exhibit__header">
        <p className="eyebrow">
          <Link to={roomPath(exhibit.room)}>{fr.exhibit.room(room?.name ?? '')}</Link>
        </p>
        <p className="exhibit__year">
          <span className="sr-only">{fr.exhibit.year} : </span>
          {exhibit.year}
        </p>
        <h1 className="page-title">{exhibit.title.fr}</h1>
        <p className="exhibit__badges">
          <StatusBadge status={exhibit.status} /> <OriginTag origin={exhibit.origin} withLabel />
        </p>
        {future && <p className="exhibit__future-note">{fr.exhibit.futureNote}</p>}
      </header>

      <div className="exhibit__body">
        <div className="exhibit__text">
          <p>{exhibit.text.fr}</p>
        </div>
        <figure className="exhibit__figure">
          <ExhibitImage exhibit={exhibit} />
        </figure>
      </div>

      {exhibit.witness && (
        <section className="panel" aria-labelledby="titre-temoin">
          <h2 id="titre-temoin" className="panel__title">
            {fr.exhibit.witness}
          </h2>
          <p className="panel__lead">{fr.exhibit.witnessBy(exhibit.witness.name)}</p>
          {exhibit.witness.audio && (
            <audio controls src={exhibit.witness.audio} className="audio">
              {fr.exhibit.audioFallback}
            </audio>
          )}
          <h3 className="panel__subtitle">{fr.exhibit.transcript}</h3>
          <blockquote className="transcript">{exhibit.witness.transcript}</blockquote>
        </section>
      )}

      <section className="panel" aria-labelledby="titre-sources">
        <h2 id="titre-sources" className="panel__title">
          {fr.exhibit.sources}
        </h2>
        {exhibit.sources.length === 0 ? (
          <p>{fr.exhibit.noSources}</p>
        ) : (
          <ul className="sources">
            {exhibit.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.label}
                  <span className="sr-only"> {fr.exhibit.sourceNewTab}</span>
                </a>
                <span className="sources__meta">
                  {source.kind} · <time dateTime={source.date}>{fr.formatDate(source.date)}</time>
                </span>
              </li>
            ))}
          </ul>
        )}
        {hasEnquete(exhibit.id) && (
          <p className="sources__why">
            <Link to={enquetePath(exhibit.id)}>{enqueteLinkLabel}</Link>
          </p>
        )}
      </section>

      <nav className="exhibit-nav" aria-label={fr.exhibit.navLabel}>
        {exhibit.previous ? (
          <Link to={exhibitPath(exhibit.previous)} className="button exhibit-nav__previous" rel="prev">
            {fr.exhibit.previous}
          </Link>
        ) : (
          <span className="exhibit-nav__end">{fr.exhibit.startOfThread}</span>
        )}
        {exhibit.next ? (
          <Link to={exhibitPath(exhibit.next)} className="button button--primary exhibit-nav__next" rel="next">
            {fr.exhibit.next}
          </Link>
        ) : nextRoomExhibit ? (
          <Link
            to={exhibitPath(nextRoomExhibit.id)}
            className="button button--primary exhibit-nav__next"
            rel="next"
          >
            {fr.exhibit.nextRoom}
            <span className="button__hint">{fr.exhibit.nextRoomHint(nextRoom?.name ?? '')}</span>
          </Link>
        ) : (
          <Link to={tourEndPath} className="button button--primary exhibit-nav__next">
            {fr.exhibit.endTour}
          </Link>
        )}
      </nav>
    </article>
  );
}
