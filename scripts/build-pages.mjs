import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as pause } from 'node:timers/promises';
import { gameOperation, universeIds } from '../game-api.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

// This build directory must be new so a previous partial build cannot be deployed.
export async function buildPages(out, load = path => gameOperation(path)(), delay = () => pause(1100)) {
  await mkdir(out);
  const files = await readdir(root);
  for (const file of files) {
    if (/^[a-z0-9-]+\.(?:html|css|js|png|svg|webp|ico)$/.test(file) || ['sitemap.xml','robots.txt'].includes(file)) {
      await copyFile(join(root,file), join(out,file));
    }
  }
  await writeFile(join(out,'.nojekyll'), '');
  async function snapshot(type, ids, source) {
    const dir = join(out,'game-data',type,source);
    await mkdir(dir,{recursive:true});
    let available = true;
    for (const id of ids) {
      const path = '/game-data/' + type + '/' + source + '/' + id + '.json';
      let rows = [];
      if (available) {
        await delay();
        try {
          rows = await load(path);
          if (!Array.isArray(rows) || rows.length < 4) throw new Error('Données insuffisantes');
        } catch (error) {
          console.warn(path + ' : ' + error.message);
          available = false;
          rows = [];
        }
      }
      // An empty array records an unavailable source while keeping every
      // published game URL resolvable on a strictly static host.
      await writeFile(join(dir,id+'.json'), JSON.stringify(rows));
    }
    if (!available) {
      for (const id of ids) await writeFile(join(dir,id+'.json'), '[]');
    }
    return available;
  }
  async function snapshotSources(type, ids) {
    const primary = await snapshot(type, ids, 'anilist');
    const backup = await snapshot(type, ids, 'jikan');
    if (!primary && !backup) throw new Error('Aucun catalogue complet disponible pour ' + type + '/' + ids.join(','));
  }
  await snapshotSources('catalog', [1,2,3]);
  for (const id of universeIds) await snapshotSources('characters', [id]);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await buildPages(process.argv[2] || join(root,'dist'));
}
