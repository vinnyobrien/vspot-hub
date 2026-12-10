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
  assert.deepEqual(tools.map(({ name }) => name), ['search', 'fetch']);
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
