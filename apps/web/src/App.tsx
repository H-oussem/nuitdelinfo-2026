import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { EnquetePage } from './enquete/EnquetePage';
import { EphemeralPage } from './pages/EphemeralPage';
import { ExhibitPage } from './pages/ExhibitPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RoomPage } from './pages/RoomPage';
import { RoomsPage } from './pages/RoomsPage';
import { TourEndPage } from './pages/TourEndPage';
import { MethodePage } from './verificateur/MethodePage';
import { VerifierPage } from './verificateur/VerifierPage';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="salles" element={<RoomsPage />} />
        <Route path="salle/:room" element={<RoomPage />} />
        <Route path="expo/:id" element={<ExhibitPage />} />
        <Route path="expo/:id/enquete" element={<EnquetePage />} />
        <Route path="ephemere" element={<EphemeralPage />} />
        <Route path="visite/fin" element={<TourEndPage />} />
        <Route path="verifier" element={<VerifierPage />} />
        <Route path="methode" element={<MethodePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
