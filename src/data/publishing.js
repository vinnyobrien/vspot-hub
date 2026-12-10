const entries = import.meta.glob('./publishing/*.json', {eager: true, import: 'default'});

export const collections = {
  articles: {track: 'essay', title: 'Essays', description: 'Arguments, observations and stories from The V-Spot.'},
  shorts: {track: 'short', title: 'Shorts', description: 'Quick cuts from the news desk and the shows.'},
};

function publicUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function playerFor(value) {
  const url = publicUrl(value);
  if (!url) return null;
  const youtube = ['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(url.hostname);
  const id = url.hostname === 'youtu.be' ? url.pathname.slice(1).split('/')[0]
    : youtube ? url.searchParams.get('v') || url.pathname.match(/^\/shorts\/([^/]+)/)?.[1] : '';
  if (/^[A-Za-z0-9_-]{11}$/.test(id || '')) return {type: 'embed', src: `https://www.youtube-nocookie.com/embed/${id}`};
  return /\.mp4$/i.test(url.pathname) ? {type: 'video', src: url.href} : null;
}

const seen = new Set();
export const published = Object.entries(entries).map(([file, entry]) => {
  const collection = Object.keys(collections).find(key => collections[key].track === entry.track);
  const player = entry.track === 'short' ? playerFor(entry.playback) : null;
  const date = new Date(entry.date);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(entry.date) && !Number.isNaN(date.valueOf()) && date.toISOString().slice(0,10) === entry.date;
  if (!collection || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug || '') || !validDate ||
      !['title','byline','summary'].every(key => typeof entry[key] === 'string' && entry[key].trim()) ||
      !Array.isArray(entry.paragraphs) || entry.paragraphs.some(paragraph => typeof paragraph !== 'string' || !paragraph.trim()) ||
      (entry.track === 'essay' && !entry.paragraphs.length) || (entry.track === 'short' && !player) ||
      !Array.isArray(entry.links) || entry.links.some(link => !link || typeof link.label !== 'string' || !publicUrl(link.href))) {
    throw new Error(`Invalid V-Spot publishing entry in ${file}`);
  }
  const href = `/${collection}/${entry.slug}/`;
  if (seen.has(href)) throw new Error(`Duplicate publishing route ${href}`);
  seen.add(href);
  return {...entry, collection, player, href};
}).sort((a,b) => b.date.localeCompare(a.date));
