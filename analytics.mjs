import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const pages = new Set([
  'index', 'personnages', 'wordle', 'anime-mystery', 'face-reveal', 'quiz-battle',
  'imposteur-anime', 'anime-petit-bac', 'classement', 'cgu', 'confidentialite',
]);
const databasePath = process.env.ANALYTICS_DB || fileURLToPath(new URL('./.data/views.sqlite', import.meta.url));
let increment;
let minute = -1;
let received = 0;

function count(page) {
  if (!increment) {
    mkdirSync(dirname(databasePath), { recursive: true });
    const db = new DatabaseSync(databasePath);
    db.exec('CREATE TABLE IF NOT EXISTS views (page TEXT PRIMARY KEY, total INTEGER NOT NULL)');
    increment = db.prepare('INSERT INTO views (page,total) VALUES (?,1) ON CONFLICT(page) DO UPDATE SET total=total+1');
  }
  increment.run(page);
}

export async function handlePageview(req, res) {
  function finish(status) {
    res.writeHead(status, { 'Cache-Control': 'no-store' });
    res.end();
  }
  const origin = req.headers.origin;
  let site;
  try { site = new URL(origin); } catch { return finish(403); }
  if (!['https:', 'http:'].includes(site.protocol) || site.host !== req.headers.host ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) return finish(403);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return finish(415);
  if (Number(req.headers['content-length']) > 128) return finish(413);
  const window = Math.floor(Date.now() / 60000);
  if (minute !== window) { minute = window; received = 0; }
  // The endpoint never needs to remember the IP address or identify a visitor.
  if (++received > 600) { res.setHeader('Retry-After', '60'); return finish(429); }
  let body = '';
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 128) return finish(413);
    body += chunk.toString('utf8');
  }
  let event;
  try { event = JSON.parse(body); } catch { return finish(400); }
  if (!event || !pages.has(event.page) || Object.keys(event).length !== 1) return finish(400);
  count(event.page);
  finish(204);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { existsSync } = await import('node:fs');
  if (existsSync(databasePath)) {
    const db = new DatabaseSync(databasePath, { readOnly: true });
    console.table(db.prepare('SELECT page, total FROM views ORDER BY total DESC, page').all());
    db.close();
  } else console.log('Aucune vue enregistrée.');
}
