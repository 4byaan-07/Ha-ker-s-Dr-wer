import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleBooksService, redactSecrets } from './server/googleBooks.ts';
import {
  discoverOpenCyberBooks,
  EMPTY_COVER_PNG,
  resolveBookCover,
} from './server/openDiscovery.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const googleBooks = new GoogleBooksService(process.env.GOOGLE_BOOKS_API_KEY);

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Security headers for API and HTML responses
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      googleBooksKeyConfigured: googleBooks.isConfigured(),
    });
  });

  app.get('/api/books/cover', async (req, res) => {
    const ol = typeof req.query.ol === 'string' ? req.query.ol : undefined;
    const gc = typeof req.query.gc === 'string' ? req.query.gc : undefined;
    const isbn = typeof req.query.isbn === 'string' ? req.query.isbn : undefined;
    const ia = typeof req.query.ia === 'string' ? req.query.ia : undefined;

    try {
      const { buffer, contentType } = await resolveBookCover({ ol, gc, isbn, ia });
      res.setHeader('Content-Type', contentType);
      res.setHeader(
        'Cache-Control',
        buffer === EMPTY_COVER_PNG
          ? 'public, max-age=1800'
          : 'public, max-age=86400'
      );
      res.send(buffer);
    } catch {
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=600');
      res.send(EMPTY_COVER_PNG);
    }
  });

  app.get('/api/books/discover', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const pageRaw =
      typeof req.query.page === 'string'
        ? Number.parseInt(req.query.page, 10)
        : 1;
    const limitRaw =
      typeof req.query.limit === 'string'
        ? Number.parseInt(req.query.limit, 10)
        : 24;

    const result = await discoverOpenCyberBooks({
      query: q,
      page: Number.isFinite(pageRaw) ? pageRaw : 1,
      limit: Number.isFinite(limitRaw) ? limitRaw : 24,
    });
    res.json(result);
  });

  app.get('/api/books/lookup', async (req, res) => {
    const title = typeof req.query.title === 'string' ? req.query.title : '';
    const author = typeof req.query.author === 'string' ? req.query.author : '';
    const isbn = typeof req.query.isbn === 'string' ? req.query.isbn : '';
    const volumeId =
      typeof req.query.volumeId === 'string' ? req.query.volumeId : '';

    if (!title.trim() && !isbn.trim() && !volumeId.trim()) {
      res.status(400).json({
        ok: false,
        error: 'Provide title, isbn, or volumeId.',
      });
      return;
    }

    const result = await googleBooks.lookupBook({
      volumeId,
      title,
      author,
      isbn,
    });
    res.json(result);
  });

  app.get('/api/books/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const maxRaw =
      typeof req.query.maxResults === 'string'
        ? Number.parseInt(req.query.maxResults, 10)
        : 10;

    if (!q.trim()) {
      res.status(400).json({
        ok: false,
        error: 'Search query q is required.',
      });
      return;
    }

    const result = await googleBooks.searchBooks(
      q,
      Number.isFinite(maxRaw) ? maxRaw : 10
    );
    res.json(result);
  });

  const OPEN_ACCESS_PDF_SOURCES: Record<string, string> = {
    intro: 'https://hackflixbooks.vercel.app/texts/intro.pdf',
    zero: 'https://hackflixbooks.vercel.app/texts/zero.pdf',
    incident: 'https://hackflixbooks.vercel.app/texts/incident.pdf',
    containers: 'https://hackflixbooks.vercel.app/texts/containers.pdf',
    ssdf: 'https://hackflixbooks.vercel.app/texts/ssdf.pdf',
    identity: 'https://hackflixbooks.vercel.app/texts/identity.pdf',
    asvs: 'https://hackflixbooks.vercel.app/texts/asvs.pdf',
    forensic: 'https://hackflixbooks.vercel.app/texts/forensic.pdf',
    controls: 'https://hackflixbooks.vercel.app/texts/controls.pdf',
    keys: 'https://hackflixbooks.vercel.app/texts/keys.pdf',
    health: 'https://hackflixbooks.vercel.app/texts/health.pdf',
  };

  app.get('/api/books/pdf/:id', async (req, res, next) => {
    const id = req.params.id;
    const remoteUrl = Object.prototype.hasOwnProperty.call(OPEN_ACCESS_PDF_SOURCES, id)
      ? OPEN_ACCESS_PDF_SOURCES[id]
      : null;

    if (!remoteUrl) {
      res.status(404).json({ ok: false, error: 'PDF edition not found.' });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);
      const upstream = await fetch(remoteUrl, { signal: controller.signal });
      clearTimeout(timeout);

      if (!upstream.ok) {
        res.status(502).json({ ok: false, error: 'Upstream PDF unavailable.' });
        return;
      }

      const arrayBuf = await upstream.arrayBuffer();
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${id}.pdf"`);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(Buffer.from(arrayBuf));
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/books/volume/:volumeId', async (req, res) => {
    const { volumeId } = req.params;
    if (!/^[a-zA-Z0-9_-]{4,40}$/.test(volumeId)) {
      res.status(400).json({
        ok: false,
        error: 'Invalid Google Books volume identifier.',
      });
      return;
    }

    const result = await googleBooks.getVolumeById(volumeId);
    res.json(result);
  });

  // Never leak raw errors or environment secrets from API routes
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const msg = err instanceof Error ? err.message : 'Unexpected server error';
      console.error(
        '[ServerError]',
        redactSecrets(msg, process.env.GOOGLE_BOOKS_API_KEY)
      );
      res.status(500).json({
        ok: false,
        error: 'Internal server error',
      });
    }
  );

  return app;
}

const app = createApp();
export default app;

// Local / self-hosted run only. On Vercel, api/index.ts serves this app
// as a serverless function and the static build is served by the CDN.
if (!process.env.VERCEL) {
  (async () => {
    if (!IS_PROD) {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distDir = path.resolve(__dirname, 'dist');
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        const indexFile = path.join(distDir, 'index.html');
        if (fs.existsSync(indexFile)) {
          res.sendFile(indexFile);
        } else {
          res.status(404).send('Build output not found');
        }
      });
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`HackFlix server listening on http://0.0.0.0:${PORT}`);
    });
  })();
}
