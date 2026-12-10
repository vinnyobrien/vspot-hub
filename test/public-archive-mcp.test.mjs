import assert from 'node:assert/strict';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import handle from '../netlify/functions/public-archive-mcp.mjs';

const endpoint = 'https://thevspotnews.com/mcp';

test('initializes, lists read-only tools, searches and retrieves a cited excerpt', async (t) => {
  const client = new Client({ name: 'v-spot-smoke-test', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(new URL(endpoint), {
    fetch: (url, init) => handle(new Request(url, init)),
  });
  t.after(() => client.close());
  await client.connect(transport);

  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(({ name }) => name), ['search', 'fetch', 'archive_coverage']);
  assert.ok(tools.every(({ annotations }) => annotations.readOnlyHint));

  const matches = await client.callTool({ name: 'search', arguments: { query: 'TACoS ROAS ACoS' } });
  const [first] = matches.structuredContent.results;
  assert.match(first.title, /TACoS/);
  assert.match(first.url, /^https:\/\/thevspotnews\.com\/shows\/episode\/[^#]+#/);
  assert.deepEqual(JSON.parse(matches.content[0].text), matches.structuredContent);

  const item = await client.callTool({ name: 'fetch', arguments: { id: first.id } });
  assert.equal(item.structuredContent.url, first.url);
  assert.ok(item.structuredContent.text);
  assert.equal(item.structuredContent.metadata.kind, 'Transcript excerpt');

  const questions = await client.callTool({
    name: 'search',
    arguments: { query: 'How do I measure marketplace profitability beyond ad spend?' },
  });
  const result = questions.structuredContent.results[0];
  const evidence = await client.callTool({ name: 'fetch', arguments: { id: result.id } });
  assert.ok(evidence.structuredContent.metadata.operatorQuestions
    .includes('How do I measure marketplace profitability beyond ad spend?'));

  const substack = await client.callTool({
    name: 'search',
    arguments: { query: 'Arthur Miller Death of a Salesman Agentic Commerce Awards' },
  });
  const essay = substack.structuredContent.results.find(({ url }) => url.startsWith('https://www.vinnyandco.com/p/'));
  assert.ok(essay);
  const post = await client.callTool({ name: 'fetch', arguments: { id: essay.id } });
  assert.equal(post.structuredContent.metadata.scope, 'Public feed text');
  const coverage = await client.callTool({ name: 'archive_coverage', arguments: {} });
  assert.ok(coverage.structuredContent.coverage.substackLinkOnly > 0);
  assert.ok(coverage.structuredContent.coverage.entriesWithText > 100);

  const archiveLookup = await client.callTool({
    name: 'search',
    arguments: { query: '7 challenges for retail media' },
  });
  const historical = archiveLookup.structuredContent.results.find(({ title }) => title.endsWith('[archive listing only]'));
  assert.ok(historical, 'A direct title lookup should surface historical listings without body text');
  const listing = await client.callTool({ name: 'fetch', arguments: { id: historical.id } });
  assert.match(listing.structuredContent.metadata.scope, /^Link only/);
  assert.equal(listing.structuredContent.metadata.operatorQuestions, undefined);

  const empty = await client.callTool({ name: 'search', arguments: { query: 'qzunrelatedtestterm' } });
  assert.deepEqual(empty.structuredContent.results, []);
  const missing = await client.callTool({ name: 'fetch', arguments: { id: '000000000000000000000000' } });
  assert.equal(missing.isError, true);
});

test('rejects foreign browser origins and standalone event streams', async () => {
  const foreign = new Request(endpoint, { method: 'POST', headers: { origin: 'https://example.com' } });
  assert.equal((await handle(foreign)).status, 403);
  const eventStream = new Request(endpoint, { headers: { accept: 'text/event-stream' } });
  assert.equal((await handle(eventStream)).status, 405);
});
