// Data Detective routes: the enquête of an exhibit, JSON.
import type { Express } from 'express';
import { getExhibit } from '../data.js';
import { buildEnquete } from './scenarios.js';

export function registerEnqueteRoutes(app: Express): void {
  app.get('/api/enquete/:id', (req, res) => {
    const exhibit = getExhibit(req.params.id);
    const enquete = exhibit ? buildEnquete(exhibit) : null;
    if (!enquete) {
      res.status(404).json({ error: "Aucune enquête pour cette œuvre." });
      return;
    }
    res.json(enquete);
  });
}
