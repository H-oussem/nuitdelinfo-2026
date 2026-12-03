import { RoomList } from '../components/RoomList';
import { useDocumentTitle } from '../components/useDocumentTitle';
import { fr } from '../i18n/fr';

export function RoomsPage() {
  useDocumentTitle(fr.rooms.title);
  return (
    <section className="section">
      <h1 className="page-title">{fr.rooms.title}</h1>
      <p className="section__intro">{fr.rooms.intro}</p>
      <RoomList headingLevel={2} />
    </section>
  );
}
