import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DebloatPackage {
  pkg: string;
  note: string;
}

interface TvModelRecord {
  slug: string;
  tv: string;
  brand: string;
  os: string;
  notes: string;
  packages: DebloatPackage[];
}

const catalogPath = path.resolve(__dirname, 'data', 'tv-catalog.json');
let tvCatalog: TvModelRecord[] = [];
if (fs.existsSync(catalogPath)) {
  const raw = fs.readFileSync(catalogPath, 'utf-8');
  tvCatalog = JSON.parse(raw) as TvModelRecord[];
}

const tvBySlug = new Map<string, TvModelRecord>(
  tvCatalog.map((item) => [item.slug, item])
);

const allBrands = Array.from(
  new Set(tvCatalog.map((t) => t.brand).filter(Boolean))
).sort((a, b) => a.localeCompare(b));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // List & filter TV models (lightweight index without full package arrays)
  app.get('/api/tvs', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const brand = typeof req.query.brand === 'string' ? req.query.brand.trim() : '';
    const limitParam = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 60;
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 600) : 60;

    let filtered = tvCatalog;
    if (brand && brand !== 'All') {
      filtered = filtered.filter((t) => t.brand.toLowerCase() === brand.toLowerCase());
    }
    if (q) {
      filtered = filtered.filter(
        (t) =>
          t.tv.toLowerCase().includes(q) ||
          t.brand.toLowerCase().includes(q) ||
          t.slug.toLowerCase().includes(q) ||
          t.os.toLowerCase().includes(q)
      );
    }

    const results = filtered.slice(0, limit).map((t) => ({
      slug: t.slug,
      tv: t.tv,
      brand: t.brand,
      os: t.os,
      packageCount: t.packages.length,
    }));

    res.json({
      total: filtered.length,
      totalCatalog: tvCatalog.length,
      brands: allBrands,
      items: results,
    });
  });

  // Get full details & debloat package list for a specific TV model
  app.get('/api/tvs/:slug', (req, res) => {
    const item = tvBySlug.get(req.params.slug);
    if (!item) {
      res.status(404).json({ error: 'TV model not found' });
      return;
    }
    res.json(item);
  });

  // Machine-readable project summary for AI tools
  app.get('/llms.txt', (_req, res) => {
    const readmePath = path.resolve(__dirname, 'README.md');
    if (fs.existsSync(readmePath)) {
      res.type('text/plain; charset=utf-8').send(fs.readFileSync(readmePath, 'utf-8'));
      return;
    }
    res.type('text/plain; charset=utf-8').send(
      `CleanYourTV Studio\nCatalog size: ${tvCatalog.length} TV models across ${allBrands.length} brands.\nEndpoints: GET /api/tvs, GET /api/tvs/:slug\n`
    );
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CleanYourTV Studio server running on http://localhost:${PORT}`);
  });
}

startServer();
