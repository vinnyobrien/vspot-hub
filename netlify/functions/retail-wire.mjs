import { getStore } from '@netlify/blobs';
import { isRecent, snapshotKey, storeName } from '../lib/retail-wire.mjs';

export const config = { path: '/api/retail-wire', method: 'GET' };

export default async function retailWire() {
  try {
    const snapshot = await getStore(storeName).get(snapshotKey, { type: 'json' });
    const stories = (snapshot?.stories ?? []).filter((story) => isRecent(story.publishedAt, Date.now()));
    return Response.json({ updatedAt: snapshot?.updatedAt ?? null, stories }, {
      headers: {
        'Cache-Control': 'public, max-age=60',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=120, stale-while-revalidate=30',
      },
    });
  } catch {
    console.error('Retail wire snapshot could not be read');
    return Response.json({ updatedAt: null, stories: [] }, {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
}
