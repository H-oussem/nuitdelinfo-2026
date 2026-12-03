import { createApp } from './app.js';
import { registerMuseumRoutes } from './museum-routes.js';
import { registerVerificateurRoutes } from './verificateur/routes.js';

const port = Number(process.env.PORT) || 3000;

createApp({
  routes: (app) => {
    registerVerificateurRoutes(app);
    registerMuseumRoutes(app);
  },
}).listen(port, '0.0.0.0', () => {
  console.log(`Server listening on http://localhost:${port}`);
});
