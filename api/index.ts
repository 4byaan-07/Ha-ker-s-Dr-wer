// Vercel serverless entry: serves the Express API app from server.ts.
// All /api/* requests are rewritten here (see vercel.json).
import app from '../server.ts';

export default app;
