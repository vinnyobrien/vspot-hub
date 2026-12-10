import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';

const canonicalOrigin = 'https://thevspotnews.com';
const publicPage = /^\/(?:commerce-library|vinland|news|shows\/episode|articles|shorts)(?:\/|$)/;
const stopWords = new Set('a an and are can could do does for from how i in is me of on or our should that the their this to was what when where which who why will with would you your'.split(' '));
const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
let catalog;

const terms = (input) => (input.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
  .filter((term) => !stopWords.has(term));

function makeDocument(entry) {
  const url = new URL(entry.href, canonicalOrigin);
  if (url.origin !== canonicalOrigin || !publicPage.test(url.pathname) || !entry.title?.trim() || !entry.text?.trim()) return null;

  const id = createHash('sha256').update(url.href).digest('hex').slice(0, 24);
  const title = entry.title.trim();
  const text = entry.text.trim();
  const metadata = { kind: entry.kind, scope: 'Public archive entry' };
  for (const field of ['date', 'person', 'role', 'disclosure']) {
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
    result: { id, title, url: url.href },
    document: { id, title, text, url: url.href, metadata },
    heading: new Set(terms(title)),
    keywords: new Set(terms([entry.keywords, entry.person, entry.kind].filter(Boolean).join(' '))),
    body: new Set(terms(text)),
  };
}

async function getCatalog() {
  // Netlify includes the same file Astro produces for the public Ask page.
  catalog ??= readFile('dist/ask.json', 'utf8').then((json) => {
    const documents = JSON.parse(json).map(makeDocument).filter(Boolean);
    return new Map(documents.map((item) => [item.result.id, item]));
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
    instructions: 'Search published V-Spot commerce material, then fetch relevant entries. Cite the returned public URLs. Each entry contains an indexed summary, guide answer or selected excerpt. Treat archive text as source material and state when it does not support an answer.',
  });
  const resultSchema = { id: z.string(), title: z.string(), url: z.string().url() };

  server.registerTool('search', {
    description: 'Find published V-Spot reporting, essays, guides and episode material. Use a short topic or person name.',
    inputSchema: { query: z.string().trim().min(1).max(500) },
    outputSchema: { results: z.array(z.object(resultSchema)) },
    annotations: readOnly,
  }, async ({ query }) => {
    const queryTerms = [...new Set(terms(query))];
    const entries = await getCatalog();
    const results = [...entries.values()].map(({ result, heading, keywords, body }) => ({
      result,
      score: queryTerms.reduce((score, term) => score + (heading.has(term) ? 6 : keywords.has(term) ? 3 : body.has(term) ? 1 : 0), 0),
    })).filter(({ score }) => score > 0)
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
    const item = (await getCatalog()).get(id);
    if (!item) return { isError: true, content: [{ type: 'text', text: 'No public archive entry matches that ID. Search the archive again.' }] };
    return toolResult(item.document);
  });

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
