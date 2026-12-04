import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { gameOperation } from './game-api.mjs';
import { handlePageview } from './analytics.mjs';

const root = new URL('./', import.meta.url);
const publicBase = process.env.PUBLIC_BASE_URL ? new URL(process.env.PUBLIC_BASE_URL) : null;
if (publicBase && (publicBase.protocol !== 'https:' || publicBase.search || publicBase.hash ||
    publicBase.username || publicBase.password || !/^\/(?:[A-Za-z0-9._~-]+\/)*$/.test(publicBase.pathname))) {
  throw new Error('PUBLIC_BASE_URL doit être une URL HTTPS sans paramètres, terminée par /.');
}
const prefix = publicBase?.pathname.slice(0, -1) || '';
const defaultBase = 'https://rxse0.github.io/animedle-infini/';
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.txt':'text/plain; charset=utf-8', '.xml':'application/xml; charset=utf-8', '.svg':'image/svg+xml',
  '.png':'image/png', '.webp':'image/webp', '.ico':'image/x-icon'
};
const localAsset = /^\/(?:assets\/)?[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:css|js|svg|png|webp|ico)$/;
const pages = /^\/[a-z][a-z0-9-]*\.html$/;
const server = http.createServer({ requestTimeout: 10_000, headersTimeout: 10_000 }, async (req, res) => {
  const raw = req.url || '/';
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (publicBase) {
    if (req.headers['x-forwarded-proto'] !== 'https' || req.headers.host !== publicBase.host) {
      res.writeHead(308, { Location: publicBase.origin + (raw.startsWith('/') ? raw : '/') });
      return res.end();
    }
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  }
  const path = raw.split('?')[0];
  if (prefix && path === prefix) {
    res.writeHead(308, { Location: prefix + '/' });
    return res.end();
  }
  const route = path === '/robots.txt' ? path : path.startsWith(prefix + '/') ? path.slice(prefix.length) : null;
  try {
    if (route === '/api/pageview' && req.method === 'POST') return await handlePageview(req, res);
    if (!['GET','HEAD'].includes(req.method) || route === '/api/pageview') {
      res.writeHead(405, { Allow: route === '/api/pageview' ? 'POST' : 'GET, HEAD' });
      return res.end();
    }
    const operation = route && gameOperation(route);
    if (operation) {
      let body;
      try { body = JSON.stringify(await operation()); }
      catch {
        res.writeHead(503, { 'Content-Type':'application/json', 'Cache-Control':'no-store', 'Retry-After':'30' });
        return res.end(req.method === 'HEAD' ? undefined : '{"error":"Source temporairement indisponible"}');
      }
      res.writeHead(200, { 'Content-Type':'application/json', 'Cache-Control':'public, max-age=3600' });
      return res.end(req.method === 'HEAD' ? undefined : body);
    }
    let file = route === '/' ? '/index.html' : route;
    let status = 200;
    if (!file || !(pages.test(file) || localAsset.test(file) || ['/robots.txt','/sitemap.xml'].includes(file))) {
      file = '/404.html'; status = 404;
    }
    let body;
    try { body = await readFile(new URL('.' + file, root)); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      file = '/404.html'; status = 404;
      body = await readFile(new URL('./404.html', root));
    }
    const ext = extname(file);
    if (file === '/404.html' && !publicBase) {
      body = Buffer.from(body.toString('utf8').replace('<base href="' + defaultBase + '">', '<base href="/">'));
    }
    if (publicBase && ['.html','.xml','.txt'].includes(ext)) {
      body = Buffer.from(body.toString('utf8').replaceAll(defaultBase, () => publicBase.href));
    }
    if (prefix && file === '/robots.txt') body = Buffer.from(body.toString('utf8').replace('Disallow: /api/', 'Disallow: ' + prefix + '/api/'));
    if (ext === '.html') {
      body = Buffer.from(body.toString('utf8').replace('</head>', '<meta name="animedle-analytics" content="enabled">\n</head>'));
    }
    const headers = { 'Content-Type':types[ext], 'Cache-Control':status === 404 ? 'no-store' : 'no-cache' };
    if (body.length > 1024 && ['.html','.css','.js','.xml','.svg'].includes(ext)) {
      headers.Vary = 'Accept-Encoding';
      if (/\bgzip\b(?!\s*;\s*q=0(?:\.0*)?(?:\s*[,;]|$))/.test(req.headers['accept-encoding'] || '')) {
        body = gzipSync(body, { level: 4 }); headers['Content-Encoding'] = 'gzip';
      }
    }
    headers['Content-Length'] = body.length;
    res.writeHead(status, headers);
    return res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    if (!res.headersSent) res.writeHead(500, { 'Content-Type':'text/plain; charset=utf-8', 'Cache-Control':'no-store' });
    res.end('Service momentanément indisponible.');
  }
});
const port = Number(process.env.PORT || 3000);
const address = process.env.HOST || (publicBase ? '127.0.0.1' : '0.0.0.0');
server.listen(port, address, () => console.log('AnimeDle en écoute sur ' + address + ':' + server.address().port));
