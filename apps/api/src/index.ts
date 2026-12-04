import { createApp } from './app.js';
import { registerVerificateurRoutes } from './verificateur/routes.js';

const port = Number(process.env.PORT) || 3000;

createApp({
  routes: (app, logs) => registerVerificateurRoutes(app, { logs }),
}).listen(port, '0.0.0.0', () => {
  console.log(`Server listening on http://localhost:${port}`);
});
