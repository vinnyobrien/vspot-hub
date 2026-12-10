// Alternate ways operators ask for the same topic. These are search labels, not answers.
export const operatorQuestions = [
  ['Should I sell on a marketplace or focus on my own website?', /marketplace/i, /\b(dtc|d2c|direct.to.consumer|own (site|website|channel)|margin|profit|roi)\b/i],
  ['How do I measure marketplace profitability beyond ad spend?', /\b(tacos|acos|roas|contribution margin)\b/i, /\b(profit|margin|marketplace|amazon|incremental|ad spend)\b/i],
  ['How should I prepare my product catalogue for AI shopping?', /\b(agentic|ai shopping|shopping agents?|chatgpt|rufus)\b/i, /\b(catalogue|catalog|feeds?|product data|product discovery|metadata)\b/i],
  ['What breaks when AI agents try to check out or pay?', /\b(agentic|ai agents?|shopping agents?|autonomous shopping)\b/i, /\b(checkout|payments?|orders?|wallets?|fraud|identity)\b/i],
  ['Which commerce workflows should I automate with AI first?', /\b(ai|automation|automate)\b/i, /\b(workflows?|operations?|processes?|manual|team|customer service)\b/i],
  ['What does the digital euro mean for my payments and checkout?', /\bdigital euro\b/i, /\b(payments?|checkout|merchant|hard cap|holding limit)\b/i],
  ['How can I use customer feedback to improve product recommendations?', /\b(feedback|reviews|post.purchase)\b/i, /\b(recommendations?|personalisation|personalization|returns|product data)\b/i],
  ['What can a retailer learn from Black Friday and Cyber Week sales?', /\b(black friday|cyber week|cyber monday|bfcm)\b/i, /\b(sales|spend|discounts?|margin|forecast|conversion)\b/i],
  ['How should I use discounts without eating into margin?', /\b(discounts?|promotions?|markdowns?)\b/i, /\b(margin|profit|price|pricing|sales|revenues?)\b/i],
  ['How can I reduce the cost of fulfilment, delivery and returns?', /\b(fulfilment|fulfillment|delivery|logistics|returns)\b/i, /\b(cost|expense|margin|fees|profitable|waste)\b/i],
  ['How should I earn repeat purchases and customer loyalty?', /\b(loyalty|retention|repeat purchases?|repeat customers?)\b/i, /\b(customer|brand|experience|value)\b/i],
  ['How do tariffs and cross-border rules affect what I sell?', /\b(tariffs?|duties|customs|vat)\b/i, /\b(cross.border|import|exports?|retailers?|marketplace|merchants?)\b/i],
  ['How can I tell whether retail media is driving incremental sales?', /\b(retail media|retail advertising|ad networks?)\b/i, /\b(incremental|incrementality|attribution|measurement|roas|sales)\b/i],
  ['How do I choose a commerce platform or evaluate a vendor?', /\b(platform|vendor|saas|software)\b/i, /\b(replatform|integration|implementation|evaluation|capabilities|selecting)\b/i],
  ['How do I become a better commerce leader or build my career?', /\b(leadership|career|mentoring|hiring|teams?)\b/i, /\b(leader|career|running a team|management|mentoring|skills)\b/i],
];

export function questionsFor(entry) {
  if (!entry.text) return [];
  const evidence = [entry.title, entry.keywords, entry.text].filter(Boolean).join(' ');
  return [...new Set([
    ...(entry.questions || []),
    ...(entry.title.endsWith('?') ? [entry.title] : []),
    ...operatorQuestions.filter(([, ...checks]) => checks.every((check) => check.test(evidence)))
      .map(([question]) => question),
  ])];
}
