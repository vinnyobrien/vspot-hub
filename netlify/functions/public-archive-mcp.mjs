import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';

const canonicalOrigin = 'https://thevspotnews.com';
const publicPage = /^\/(?:commerce-library|vinland|news|shows\/episode|articles|shorts)(?:\/|$)/;
const publisherOrigin = 'https://www.vinnyandco.com';
const podcastOrigin = 'https://podcasters.spotify.com';
const stopWords = new Set('a an and are can could do does for from how i in is me of on or our should that the their this my me any about some tell help to was what when where which who why will with would you your'.split(' '));
const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
let catalog;

const terms = (input) => (input.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
  .filter((term) => !stopWords.has(term));

function makeDocument(entry) {
  const url = new URL(entry.href, canonicalOrigin);
  const publicSource = (url.origin === canonicalOrigin && publicPage.test(url.pathname))
    || (url.origin === publisherOrigin && /^\/p\/[a-z0-9-]+\/?$/.test(url.pathname))
    || (url.origin === podcastOrigin && /^\/pod\/show\/[^/]+\/episodes\/[^/]+/.test(url.pathname));
  if (!publicSource || !entry.title?.trim()) return null;

  const id = createHash('sha256').update(url.href).digest('hex').slice(0, 24);
  const title = entry.title.trim();
  const text = entry.text?.trim() || '';
  const questions = entry.questions || [];
  const metadata = { kind: entry.kind, scope: entry.scope || 'Public archive entry' };
  if (questions.length) metadata.operatorQuestions = questions;
  for (const field of ['date', 'person', 'role', 'disclosure', 'source']) {
    if (entry[field]) metadata[field] = entry[field];
  }
  const sources = (entry.links || []).flatMap(({ href }) => {
    if (typeof href !== 'string') return [];
    try {
      const source = new URL(href, canonicalOrigin);
      return ['https:', 'http:'].includes(source.protocol) ? [source.href] : [];
    } catch {
      return [];
    }
  });
  if (sources.length) metadata.sources = [...new Set(sources)];

  return {
    result: { id, title: text ? title : title + ' [archive listing only]', url: url.href },
    document: { id, title, text: text || 'Only the public listing URL is indexed for this item. Open the source for its contents.', url: url.href, metadata },
    evidence: Boolean(text),
    intents: questions.map((question) => new Set(terms(question))),
    heading: new Set(terms(title)),
    keywords: new Set(terms([entry.keywords, entry.person, entry.kind].filter(Boolean).join(' '))),
    body: new Set(terms(text)),
  };
}

async function getCatalog() {
  // Astro builds this separately from the compact Ask page index.
  catalog ??= readFile('dist/archive.json', 'utf8').then((json) => {
    const { entries, coverage } = JSON.parse(json);
    const documents = entries.map(makeDocument).filter(Boolean);
    return { coverage, documents: new Map(documents.map((item) => [item.result.id, item])) };
  }).catch((error) => {
    catalog = undefined;
    throw error;
  });
  return catalog;
}

const toolResult = (value) => ({
  structuredContent: value,
  content: [{ type: 'text', text: JSON.stringify(value) }],
});

function createServer() {
  const server = new McpServer({ name: 'v-spot-public-archive', version: '0.1.0' }, {
    instructions: 'Search for a specific operator question, topic or person, then fetch the relevant entries. Cite the original URLs. Treat search labels as ways to find material. Use only supported source text as evidence, and distinguish full published text, show notes, excerpts and link-only listings. State gaps when the archive cannot answer the question.',
  });
  const resultSchema = { id: z.string(), title: z.string(), url: z.string().url() };

  server.registerTool('search', {
    description: 'Find published V-Spot reporting, essays, guides and episode material. Use a short topic or person name.',
    inputSchema: { query: z.string().trim().min(1).max(500) },
    outputSchema: { results: z.array(z.object(resultSchema)) },
    annotations: readOnly,
  }, async ({ query }) => {
    const queryTerms = [...new Set(terms(query))];
    const { documents } = await getCatalog();
    const results = [...documents.values()].map(({ result, heading, keywords, body, intents, evidence }) => {
      const lexical = queryTerms.reduce((score, term) => score + (heading.has(term) ? 6 : keywords.has(term) ? 3 : body.has(term) ? 1 : 0), 0);
      if (!evidence) {
        const titleLookup = queryTerms.length >= 4 && queryTerms.every((term) => heading.has(term));
        return { result, score: titleLookup ? lexical : lexical / (queryTerms.length || 1) / 3 };
      }
      const intentMatches = Math.max(0, ...intents.map((intent) => queryTerms.filter((term) => intent.has(term)).length));
      return { result, score: lexical + (intentMatches >= 2 ? Math.min(intentMatches, 7) * 2 : 0) };
    }).filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || a.result.title.localeCompare(b.result.title))
      .slice(0, 8)
      .map(({ result }) => result);
    return toolResult({ results });
  });

  server.registerTool('fetch', {
    description: 'Read an indexed public archive entry by its search result ID, with its source link and available provenance.',
    inputSchema: { id: z.string().regex(/^[a-f0-9]{24}$/) },
    outputSchema: { ...resultSchema, text: z.string(), metadata: z.record(z.unknown()) },
    annotations: readOnly,
  }, async ({ id }) => {
    const item = (await getCatalog()).documents.get(id);
    if (!item) return { isError: true, content: [{ type: 'text', text: 'No public archive entry matches that ID. Search the archive again.' }] };
    return toolResult(item.document);
  });

  server.registerTool('archive_coverage', {
    description: 'Report archive coverage, including Substack posts, feed entries, transcripts and link-only listings.',
    inputSchema: {},
    outputSchema: { coverage: z.record(z.unknown()) },
    annotations: readOnly,
  }, async () => toolResult({ coverage: (await getCatalog()).coverage }));

  return server;
}

export const config = { path: '/mcp' };

export default async function handle(request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== canonicalOrigin && origin !== new URL(request.url).origin) {
    return new Response('Forbidden origin', { status: 403 });
  }

  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
  }

  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}
