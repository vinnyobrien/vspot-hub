import { GET as getAsk } from './ask.json.js';
import { episodes, news } from '../data/editorial.js';
import { published } from '../data/publishing.js';
import { regions } from '../data/vinland.js';
import { questionsFor } from '../data/operator-questions.js';
import bodies from '../data/essay-bodies.json';
import external from '../data/public-archive.json';

const markdownEntities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…' };

function articleText(html) {
  return html.replace(/<!--[^]*?-->|<(script|style|template|iframe)\b[^>]*>[^]*?<\/\1\s*>/gi, '')
    .replace(/<\/(?:p|li|h[1-6]|blockquote|div|section)\s*>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, entity) => {
      if (!entity.startsWith('#')) return markdownEntities[entity.toLowerCase()] ?? whole;
      const codePoint = entity.toLowerCase().startsWith('#x') ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : whole;
    }).split('\n').map((block) => block.trim()).filter(Boolean).join('\n\n');
}

function normalizedPublisherUrl(input) {
  if (!input) return null;
  try {
    const url = new URL(input);
    if (!['vinnyandco.com', 'www.vinnyandco.com'].includes(url.hostname) || !/^\/p\//.test(url.pathname)) return null;
    return 'https://www.vinnyandco.com' + url.pathname.replace(/\/$/, '');
  } catch {
    return null;
  }
}

export async function GET() {
  const local = await getAsk().json();
  const byHref = new Map(local.map((entry) => [entry.href, entry]));
  const syndicated = new Set();
  for (const essay of regions.flatMap((region) => region.essays)) {
    const body = bodies[essay.slug];
    if (!body?.html) continue;
    const href = '/vinland/' + essay.slug + '/';
    const original = normalizedPublisherUrl(body.sourceUrl);
    const initial = byHref.get(href) ?? byHref.get(essay.url);
    if (initial && initial.href !== href) byHref.delete(initial.href);
    const text = articleText(body.html);
    if (!text) continue;
    const links = [...(initial?.links || [])];
    if (original) {
      syndicated.add(original);
      links.push({ label: 'Original Substack publication', href: original });
    }
    byHref.set(href, {
      ...initial, href, title: essay.title, kind: 'Essay', scope: 'Published essay text',
      questions: initial?.title?.endsWith('?') ? [initial.title] : [],
      text, links,
    });
  }
  for (const story of news) {
    Object.assign(byHref.get('/news/' + story.slug + '/'), {
      scope: 'Published article text', text: story.paragraphs.join('\n\n'),
    });
  }
  for (const episode of episodes) {
    const row = byHref.get('/shows/episode/' + episode.slug + '/');
    if (!row) continue;
    row.scope = 'Published episode material';
    row.text = [...new Set([row.text, episode.summary].filter(Boolean))].join('\n\n');
  }
  for (const entry of published) {
    byHref.set(entry.href, {
      title: entry.title, href: entry.href, date: entry.date, person: entry.byline,
      text: [entry.summary, ...entry.paragraphs].join('\n\n'),
      kind: entry.track === 'essay' ? 'Essay' : 'Short video notes',
      scope: entry.track === 'essay' ? 'Published essay text' : 'Published video notes',
      links: entry.links,
    });
  }
  for (const entry of external.entries) {
    // When Vinland already provides the text, preserve it as the searchable result.
    if (!syndicated.has(entry.href) && (!byHref.has(entry.href) || entry.text)) byHref.set(entry.href, entry);
  }
  const entries = [...byHref.values()].map((entry) => ({ ...entry, questions: questionsFor(entry) }));
  const coverage = {
    ...external.coverage,
    searchableEntries: entries.length,
    entriesWithText: entries.filter((entry) => entry.text).length,
    linkOnlyEntries: entries.filter((entry) => !entry.text).length,
    operatorQuestionLabels: new Set(entries.flatMap((entry) => entry.questions)).size,
    transcripts: entries.filter((entry) => entry.kind === 'Transcript excerpt').length,
  };
  return Response.json({ coverage, entries });
}
