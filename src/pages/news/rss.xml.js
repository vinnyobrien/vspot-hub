import { beats, news } from '../../data/editorial.js';

const escape = (value) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
})[character]);

export function GET({ site }) {
  const items = [...news].sort((a, b) => b.date.localeCompare(a.date)).map((story) => {
    const href = new URL(`/news/${story.slug}/`, site).href;
    return `<item><title>${escape(story.title)}</title><link>${href}</link><guid>${href}</guid><pubDate>${new Date(story.date).toUTCString()}</pubDate><category>${escape(beats[story.beat])}</category><description>${escape(story.summary)}</description></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>The V-Spot News</title><link>${site.href}</link><description>Independent news and analysis across ecommerce, retail and marketplaces.</description>${items.join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
