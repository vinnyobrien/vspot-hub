import { getStore } from '@netlify/blobs';
import { collectHeadlines, feeds, selectHeadlines, snapshotKey, storeName } from '../lib/retail-wire.mjs';

export const config = { schedule: '0 * * * *' };

export default async function refreshRetailWire() {
  const now = Date.now();
  const { stories, unavailable } = await collectHeadlines(now);
  if (unavailable.length) console.warn('Retail wire feeds unavailable:', unavailable.join(', '));
  if (unavailable.length === feeds.length) return new Response('All retail feeds unavailable', { status: 503 });

  const store = getStore(storeName);
  const previous = await store.get(snapshotKey, { type: 'json' });
  const retained = (previous?.stories ?? []).filter((story) => unavailable.includes(story.source));
  await store.setJSON(snapshotKey, {
    updatedAt: new Date(now).toISOString(),
    stories: selectHeadlines([...stories, ...retained], now),
  });
  return new Response(null, { status: 204 });
}
