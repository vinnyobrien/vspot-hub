import { XMLParser, XMLValidator } from 'fast-xml-parser';

export const feeds = [
  { source: 'Retail Dive', host: 'retaildive.com', url: 'https://www.retaildive.com/feeds/news/' },
  { source: 'Modern Retail', host: 'modernretail.co', url: 'https://www.modernretail.co/feed/' },
  { source: 'Retail Gazette', host: 'retailgazette.co.uk', url: 'https://www.retailgazette.co.uk/feed/' },
  { source: 'Retail Insight Network', host: 'retail-insight-network.com', url: 'https://www.retail-insight-network.com/feed/' },
  { source: 'PYMNTS', host: 'pymnts.com', url: 'https://www.pymnts.com/category/news/retail/feed/' },
];

export const storeName = 'retail-wire';
export const snapshotKey = 'headlines-v1';
const maxAge = 72 * 60 * 60 * 1000;
const maxBytes = 1024 * 1024;
const parser = new XMLParser({ parseTagValue: false, htmlEntities: true });

const stopWords = new Set('a an and as at by for from in is it of on or that the to will with says'.split(' '));
const storyWords = (title) => new Set(
  (title.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((word) => !stopWords.has(word))
);

export const isRecent = (publishedAt, now) => {
  const age = now - Date.parse(publishedAt);
  return age >= 0 && age <= maxAge;
};

function articleUrl(value, feed) {
  try {
    const url = new URL(value, feed.url);
    const host = url.hostname.replace(/^www\./, '');
    if (url.protocol !== 'https:' || host !== feed.host || url.username || url.password || url.pathname === '/') return null;
    url.hash = '';
    for (const param of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$|mc_)/i.test(param)) url.searchParams.delete(param);
    }
    return url.href;
  } catch {
    return null;
  }
}

export function parseFeed(xml, feed, now = Date.now()) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml) || XMLValidator.validate(xml) !== true) throw new Error('Invalid RSS feed');
  const channel = parser.parse(xml)?.rss?.channel;
  if (!channel || typeof channel !== 'object') throw new Error('Missing RSS channel');

  const items = channel.item ? [channel.item].flat().slice(0, 30) : [];
  return items.flatMap((item) => {
    const title = typeof item?.title === 'string' ? item.title.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() : '';
    const url = typeof item?.link === 'string' && articleUrl(item.link, feed);
    if (!title || title.length > 220 || !url || !isRecent(item.pubDate, now)) return [];
    return [{ title, url, source: feed.source, publishedAt: new Date(item.pubDate).toISOString() }];
  });
}

async function fetchFeed(feed, now) {
  const response = await fetch(feed.url, {
    headers: { Accept: 'application/rss+xml, application/xml, text/xml', 'User-Agent': 'The V-Spot News RSS Reader/1.0' },
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok || !response.body) throw new Error('Feed unavailable');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let xml = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) throw new Error('RSS feed too large');
      xml += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel();
  }
  return parseFeed(xml + decoder.decode(), feed, now);
}

export async function collectHeadlines(now) {
  const results = await Promise.allSettled(feeds.map((feed) => fetchFeed(feed, now)));
  return {
    stories: results.flatMap((result) => result.status === 'fulfilled' ? result.value : []),
    unavailable: feeds.filter((_, i) => results[i].status === 'rejected').map((feed) => feed.source),
  };
}

function sameHeadline(left, right) {
  const shared = [...left].filter((word) => right.has(word)).length;
  return shared >= 4 && shared / (left.size + right.size - shared) >= 0.7;
}

export function selectHeadlines(stories, now = Date.now()) {
  const sorted = stories.filter((story) => isRecent(story.publishedAt, now))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const distinct = [];
  for (const story of sorted) {
    const words = storyWords(story.title);
    if (!distinct.some((item) => item.story.url === story.url || sameHeadline(words, item.words))) {
      distinct.push({ story, words });
    }
  }

  const counts = new Map();
  return distinct.flatMap(({ story }) => {
    const count = counts.get(story.source) ?? 0;
    if (count === 2) return [];
    counts.set(story.source, count + 1);
    return [story];
  }).slice(0, 8);
}
