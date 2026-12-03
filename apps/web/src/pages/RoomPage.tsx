import { Link, useParams } from 'react-router-dom';
import { Timeline } from '../components/Timeline';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { getNextRoom, getRoom, getRoomExhibits, getRoomSummary } from '../data/museum';
import { fr } from '../i18n/fr';
import { exhibitPath, roomPath, roomsPath, tourEndPath } from '../routes';
import { NotFoundPage } from './NotFoundPage';

export function RoomPage() {
  const { room: roomId = '' } = useParams();
  const room = getRoom(roomId);
  useDocumentTitle(room ? room.name : fr.room.notFoundTitle);
  if (!room) return <NotFoundPage />;

  const summary = getRoomSummary(room);
  const exhibits = getRoomExhibits(room.id);
  const nextRoom = getNextRoom(room.id);

  return (
    <section className="room" data-room={room.id}>
      <p className="eyebrow">{fr.rooms.period(summary.firstYear, summary.lastYear)}</p>
      <h1 className="page-title">{room.name}</h1>
      <p className="section__intro">{fr.roomBlurb[room.id]}</p>

      <ul className="legend">
        <li className="legend__past">{fr.room.historyLegend}</li>
        <li className="legend__future">{fr.room.futureLegend}</li>
      </ul>

      <Timeline roomName={room.name} exhibits={exhibits} />

      <p className="actions">
        <Link to={exhibitPath(room.firstExhibit)} className="button button--primary">
          {fr.room.startThread}
        </Link>
        {nextRoom ? (
          <Link to={roomPath(nextRoom.id)} className="button">
            {fr.room.nextRoom(nextRoom.name)}
          </Link>
        ) : (
          <Link to={tourEndPath} className="button">
            {fr.exhibit.endTour}
          </Link>
        )}
        <Link to={roomsPath} className="button button--ghost">
          {fr.room.backToMap}
        </Link>
      </p>
    </section>
  );
}
