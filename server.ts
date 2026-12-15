import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PIN = process.env.ADMIN_PIN || ''; // set this as a secret; admin is disabled without it
const DATA_DIR = process.env.DATA_DIR || path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'prices.json');
const isProd = process.env.NODE_ENV === 'production';

type PriceData = { prices: Record<string, number | Record<string, number>>; hidden: string[] };
const EMPTY: PriceData = { prices: {}, hidden: [] };

function readData(): PriceData {
  try {
    const d = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return d && typeof d.prices === 'object' && Array.isArray(d.hidden) ? d : EMPTY;
  } catch {
    return EMPTY;
  }
}

function writeData(d: PriceData) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DATA_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(d));
  fs.renameSync(tmp, DATA_FILE);
}

const ID = /^[A-Za-z0-9_\-:.]{1,80}$/;
const validPrice = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100000;

function sanitize(body: any): PriceData | null {
  if (!body || typeof body.prices !== 'object' || !Array.isArray(body.hidden)) return null;
  const prices: PriceData['prices'] = {};
  for (const [id, v] of Object.entries(body.prices)) {
    if (!ID.test(id)) return null;
    if (validPrice(v)) prices[id] = v;
    else if (v && typeof v === 'object') {
      const sizes: Record<string, number> = {};
      for (const [sid, sv] of Object.entries(v as object)) {
        if (!ID.test(sid) || !validPrice(sv)) return null;
        sizes[sid] = sv;
      }
      prices[id] = sizes;
    } else return null;
  }
  const hidden = body.hidden.filter((x: unknown) => typeof x === 'string' && ID.test(x)).slice(0, 1000);
  return { prices, hidden };
}

// --- PIN check with lockout: 5 wrong tries per IP => 15 minute block
const fails = new Map<string, { n: number; until: number }>();
function checkPin(req: express.Request, res: express.Response): boolean {
  if (!ADMIN_PIN) {
    res.status(503).json({ error: 'admin_disabled' });
    return false;
  }
  const ip = req.ip || 'unknown';
  const rec = fails.get(ip);
  if (rec && rec.until > Date.now()) {
    res.status(429).json({ error: 'locked' });
    return false;
  }
  const given = Buffer.from(String(req.header('x-admin-pin') || ''));
  const want = Buffer.from(ADMIN_PIN);
  const ok = given.length === want.length && crypto.timingSafeEqual(given, want);
  if (!ok) {
    const n = (rec?.n ?? 0) + 1;
    fails.set(ip, { n, until: n >= 5 ? Date.now() + 15 * 60_000 : 0 });
    if (n >= 5) fails.set(ip, { n: 0, until: Date.now() + 15 * 60_000 });
    res.status(401).json({ error: 'bad_pin' });
    return false;
  }
  fails.delete(ip);
  return true;
}

async function start() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/prices', (_req, res) => {
    res.set('Cache-Control', 'no-store').json(readData());
  });
  app.post('/api/admin/check', (req, res) => {
    if (checkPin(req, res)) res.json({ ok: true });
  });
  app.post('/api/prices', (req, res) => {
    if (!checkPin(req, res)) return;
    const data = sanitize(req.body);
    if (!data) return void res.status(400).json({ error: 'invalid' });
    writeData(data);
    res.json({ ok: true });
  });

  if (isProd) {
    const dist = path.resolve(process.cwd(), 'dist');
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => console.log(`Paradise running on :${PORT}${ADMIN_PIN ? '' : ' (ADMIN_PIN not set: admin disabled)'}`));
}

start();
