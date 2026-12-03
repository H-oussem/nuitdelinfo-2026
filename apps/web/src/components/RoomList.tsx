import { Link } from 'react-router-dom';
import { getRoomSummary, getRooms } from '../data/museum';
import { fr } from '../i18n/fr';
import { roomPath } from '../routes';

/** The museum map: one card per room. `headingLevel` follows the page outline. */
export function RoomList({ headingLevel }: { headingLevel: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <ul className="room-list" aria-label={fr.rooms.mapLabel}>
      {getRooms()
        .map(getRoomSummary)
        .map((room) => (
          <li key={room.id} className="room-card" data-room={room.id}>
            <Heading className="room-card__title">
              <Link to={roomPath(room.id)} className="room-card__link">
                {room.name}
              </Link>
            </Heading>
            <p className="room-card__blurb">{fr.roomBlurb[room.id]}</p>
            <p className="room-card__meta">
              <span>
                <span className="sr-only">{fr.rooms.periodLabel} : </span>
                {fr.rooms.period(room.firstYear, room.lastYear)}
              </span>
              <span>{fr.rooms.count(room.count)}</span>
            </p>
          </li>
        ))}
    </ul>
  );
}
