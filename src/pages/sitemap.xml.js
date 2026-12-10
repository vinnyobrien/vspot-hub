import previousSitemap from '../data/sitemap.xml?raw';
import { published } from '../data/publishing.js';
import { episodes, news } from '../data/editorial.js';

export function GET({ site }) {
  const routes = [
    ...new Set(published.flatMap(item => [`/${item.collection}/`, item.href])),
    '/network/', '/mallratts/', '/news/', '/shows/', '/ask/', '/contribute/', '/diagnostic/',
    ...news.map((entry) => `/news/${entry.slug}/`),
    ...episodes.map((entry) => `/shows/episode/${entry.slug}/`),
  ];
  const additions = routes.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n');
  return new Response(previousSitemap.replace('</urlset>', `${additions}\n</urlset>`), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
