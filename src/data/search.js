const ignored = new Set('about across also are assess best can compare could does for from get have how into its me more our please should tell than that the their them then there these they this through use versus want was way were what when where which who why will with would you your'.split(' '));

const equivalents = {
  marketplaces: 'marketplace', agents: 'agent', agentic: 'agent', assistants: 'assistant',
  customers: 'customer', sellers: 'seller', merchants: 'merchant', retailers: 'retailer',
  recommendations: 'recommendation', payments: 'payment', limits: 'limit',
  operations: 'operation', workflows: 'workflow', transcripts: 'transcript',
  refunds: 'refund', holds: 'holding', balance: 'holding',
};

function terms(value) {
  const words = value.toLowerCase().replace(/e[- ]commerce/g, 'ecommerce').match(/[\p{L}\p{N}]+/gu) || [];
  return [...new Set(words.filter((word) => (word.length >= 3 || ['ai', 'eu', 'uk', 'us'].includes(word)) && !ignored.has(word))
    .map((word) => equivalents[word] || word))];
}

export function searchLibrary(entries, question) {
  const query = terms(question);
  if (!query.length) return [];

  return entries.map((entry) => {
    const title = new Set(terms(entry.title));
    const keywords = new Set(terms(entry.keywords || ''));
    const body = new Set(terms(entry.text));
    const weights = query.map((word) => title.has(word) ? 5 : keywords.has(word) ? 3 : body.has(word) ? 1 : 0);
    const matches = weights.filter(Boolean).length;
    const score = weights.reduce((sum, weight) => sum + weight, 0) + (matches === query.length ? 2 : 0);
    return { entry, matches, score };
  }).filter(({ matches, score }) => matches >= Math.ceil(query.length / 2) && score >= 3)
    .sort((a, b) => b.score - a.score || Number(Boolean(b.entry.answer)) - Number(Boolean(a.entry.answer)))
    .slice(0, 5)
    .map(({ entry }) => entry);
}
