// Fixed operations keep third-party URLs and GraphQL documents under server control.
const mediaQuery = 'query($page:Int){Page(page:$page,perPage:50){media(type:ANIME,sort:POPULARITY_DESC,isAdult:false){id title{english romaji} bannerImage coverImage{large} trailer{id site thumbnail} genres seasonYear}}}';
const characterQuery = 'query($id:Int){Media(idMal:$id,type:ANIME){characters(page:1,perPage:50,sort:[FAVOURITES_DESC]){nodes{id name{full} image{large medium}}}}}';
export const universeIds = [20, 16498, 40748, 11061, 22319, 21, 38000, 31964, 1535, 5114];
const cache = new Map();
const hour = 3600_000;

async function json(url, options = {}) {
  const response = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(4500) });
  if (!response.ok) throw new Error('Données temporairement indisponibles');
  const data = await response.json();
  if (data.errors || !data.data) throw new Error('Réponse incomplète');
  return data.data;
}

function aniList(query, variables) {
  return json('https://graphql.anilist.co', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables })
  });
}

// Keys come only from the finite route combinations below. Coalesce concurrent
// refreshes and keep the last successful response through short provider outages.
async function cached(key, load) {
  const entry = cache.get(key) || {};
  cache.set(key, entry);
  if (entry.value && entry.expires > Date.now()) return entry.value;
  if (entry.retryAfter > Date.now()) {
    if (entry.value) return entry.value;
    throw new Error('Source indisponible');
  }
  if (!entry.pending) {
    entry.pending = load().then(value => {
      if (!Array.isArray(value) || !value.length) throw new Error('Liste vide');
      entry.value = value;
      entry.expires = Date.now() + 6 * hour;
      return value;
    }).catch(error => {
      entry.retryAfter = Date.now() + 30_000;
      if (entry.value) return entry.value;
      throw error;
    }).finally(() => { delete entry.pending; });
  }
  return entry.pending;
}

export function gameOperation(path) {
  const match = /^\/game-data\/(catalog|characters)\/(anilist|jikan)\/(\d{1,5})\.json$/.exec(path);
  if (!match) return null;
  const [, type, source, value] = match;
  const id = Number(value);
  if (String(id) !== value) return null;
  if (type === 'catalog' && (id < 1 || id > 3)) return null;
  if (type === 'characters' && !universeIds.includes(id)) return null;
  return () => cached(path, async () => {
    if (type === 'catalog') {
      if (source === 'anilist') return (await aniList(mediaQuery, { page: id })).Page.media;
      const media = await json('https://api.jikan.moe/v4/top/anime?filter=bypopularity&limit=25&page=' + id);
      return media.filter(item => !item.rating?.startsWith('Rx')).map(item => ({
        mal_id: item.mal_id, title: item.title, title_english: item.title_english,
        year: item.year || item.aired?.prop?.from?.year,
        genres: (item.genres || []).map(({ name }) => ({ name })),
        images: item.images, trailer: item.trailer && {
          youtube_id: item.trailer.youtube_id, images: item.trailer.images
        }
      }));
    }
    if (source === 'anilist') return (await aniList(characterQuery, { id })).Media.characters.nodes;
    const cast = await json('https://api.jikan.moe/v4/anime/' + id + '/characters');
    return cast.filter(item => item.character?.name).map(({ character }) => ({
      name: character.name, mal_id: character.mal_id, images: character.images
    }));
  });
}
