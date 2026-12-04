import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let server, origin, directory, database;
before(async () => {
  directory = await mkdtemp(join(tmpdir(), 'animedle-test-'));
  database = join(directory, 'views.sqlite');
  server = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, HOST: '127.0.0.1', PORT: '0', PUBLIC_BASE_URL: '', ANALYTICS_DB: database },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const ready = once(server.stdout, 'data').then(([chunk]) => {
    const match = /127\.0\.0\.1:(\d+)/.exec(chunk.toString());
    assert.ok(match, 'Le serveur annonce son port');
    return 'http://' + match[0];
  });
  origin = await Promise.race([ready, once(server, 'exit').then(() => Promise.reject(new Error('Démarrage interrompu')))]);
});
after(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    const closed = once(server, 'exit');
    server.kill();
    await closed;
  }
  if (directory) await rm(directory, { recursive: true, force: true });
});

test('Chaque page du sitemap est accessible avec un titre distinct et des liens de confidentialité', async () => {
  const sitemap = await (await fetch(origin + '/sitemap.xml')).text();
  const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), match => new URL(match[1]));
  assert.ok(urls.length >= 10);
  const titles = new Set();
  for (const url of urls) {
    const page = await fetch(origin + '/' + url.pathname.split('/').pop());
    assert.equal(page.status, 200);
    const html = await page.text();
    const title = /<title>(.+?)<\/title>/.exec(html)?.[1];
    assert.ok(title && !titles.has(title));
    titles.add(title);
    assert.match(html, /href="\.\/confidentialite\.html"/);
    assert.match(html, /href="\.\/cgu\.html"/);
  }
  const missing = await fetch(origin + '/ancienne/adresse/');
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /<base href="\/">/);
});

test('Le compteur enregistre uniquement les pages reconnues et les requêtes de même origine', async () => {
  async function send(event, from = origin) {
    const response = await fetch(origin + '/api/pageview', {
      method: 'POST', headers: { Origin: from, 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    return response.status;
  }
  assert.equal(await send({ page: 'index' }, 'https://example.org'), 403);
  assert.equal(await send({ page: 'inconnue' }), 400);
  assert.equal(await send({ page: 'index', pseudo: 'test' }), 400);
  assert.equal(await send({ page: 'x'.repeat(160) }), 413);
  assert.equal(await send({ page: 'index' }), 204);
  assert.equal(await send({ page: 'index' }), 204);
  const db = new DatabaseSync(database, { readOnly: true });
  try {
    assert.equal(db.prepare('SELECT total FROM views WHERE page=?').get('index').total, 2);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM views').get().n, 1);
  } finally { db.close(); }
});
