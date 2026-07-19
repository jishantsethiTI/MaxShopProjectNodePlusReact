/**
 * Express app entry point — a pure JSON REST API under /api, nothing
 * else. It does NOT serve the React frontend (see client/ instead,
 * deployed separately). This is the split-deployment model: this server
 * could be deployed on its own as e.g. api.example.com, and the built
 * frontend hosted entirely separately (Netlify/Vercel/S3/etc.) as
 * e.g. example.com — they never need to be the same process or the
 * same origin.
 * Run directly with `tsx` — there's no compile step for the backend.
 */
import 'dotenv/config';
import cors from 'cors';
import express from 'express';

import * as errorController from './controllers/error.ts';
import adminRoutes from './routes/admin.ts';
import shopRoutes from './routes/shop.ts';
import { connectMongo } from './util/mongoDb.ts';

const app = express();

// Since the frontend is a separate origin (a different port in dev, a
// different domain entirely in production), the browser will block its
// fetch() calls to this API unless the API explicitly allows that origin
// via CORS headers. CLIENT_ORIGIN is whatever origin the frontend is
// actually served from — see .env.example.
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));

// Parses incoming JSON request bodies (the React client sends JSON, not
// HTML form data) into req.body for the controllers to read.
app.use(express.json());

app.use('/api/admin', adminRoutes);
app.use('/api', shopRoutes);
// Anything under /api that didn't match a route above is a genuine 404.
// There's no catch-all beyond this — unlike a combined server, this API
// has nothing else to fall back to serving.
app.use('/api', errorController.get404);

await connectMongo();
app.listen(3000, () => {
  console.log('API listening on http://localhost:3000');
});
