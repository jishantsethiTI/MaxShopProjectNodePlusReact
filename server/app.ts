/**
 * Express app entry point. Two jobs live in this one file:
 *   1. Serve the JSON REST API under /api (see routes/ and controllers/).
 *   2. Serve the built React app (client/dist) for everything else.
 * Run directly with `tsx` — there's no compile step for the backend.
 */
import path from 'path';

import express from 'express';

import * as errorController from './controllers/error.ts';
import adminRoutes from './routes/admin.ts';
import shopRoutes from './routes/shop.ts';

const app = express();

// Parses incoming JSON request bodies (the React client sends JSON, not
// HTML form data) into req.body for the controllers to read.
app.use(express.json());

app.use('/api/admin', adminRoutes);
app.use('/api', shopRoutes);
// Anything under /api that didn't match a route above is a genuine 404.
app.use('/api', errorController.get404);

// Everything below this line is for serving the React frontend, not the API.
const clientDist = path.join(import.meta.dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
// React Router handles routes like /products/3 entirely in the browser —
// there's no matching file for that path on disk. So for any request that
// isn't a real static file and isn't an /api route, hand back index.html
// and let the React app's own router take over from there. Without this,
// a hard refresh (or a bookmark) on a client-side route would 404.
app.use((req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(3000, () => {
  console.log('API + client listening on http://localhost:3000');
});
