/**
 * Fallback handler for any /api/* URL that didn't match a real route.
 * Only mounted under /api in app.ts — it's not a general Express error
 * handler, just a JSON-shaped 404 for the API surface specifically.
 */
import type { Request, Response } from 'express';

export const get404 = (req: Request, res: Response) => {
  res.status(404).json({ message: 'Not Found' });
};
