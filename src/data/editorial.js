export const beats = {
  'retail': 'Retail & Ecommerce',
  'marketplaces': 'Marketplaces',
  'ai': 'AI & Commerce',
  'regulation': 'Trade & Regulation',
  'operations': 'Commerce Operations',
};

export const dateLabel = (date) => new Intl.DateTimeFormat('en-IE', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
}).format(new Date(date));

const source = (label, href) => ({ label, href });

export const news = [
  {
    slug: 'digital-euro-what-merchants-should-watch',
    beat: 'regulation',
    date: '2026-12-10',
    title: 'The digital euro’s holding limit and what it means at checkout',
    summary: 'A wallet balance and a sale are two different things. Here’s what online retailers should watch as the EU works through the proposal.',
    paragraphs: [
      'The European Central Bank published a progress report on the digital euro on 2 December. For ecommerce teams, one of the practical questions is whether a limit on the amount someone can hold would limit the size of their basket.',
      'The ECB describes a design in which a shopper could link a commercial bank account. If their digital euro balance fell short, a payment could draw the difference from that account. The holding limit governs the wallet balance. Under that design, a linked account could fund a payment above the amount held in the wallet.',
      'For merchants, the questions worth putting to payment providers are how the proposed checkout would handle authentication, refunds and reconciliation, and what happens when the buyer uses a linked account. Track the final legislation and the payment providers’ implementation details before making a roadmap decision.',
    ],
    sources: [
      source('ECB · December progress report', 'https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr261202~8d3afd2a05.en.html'),
      source('ECB · Digital euro design and linked accounts', 'https://www.ecb.europa.eu/press/key/date/2026/html/ecb.sp261006~0da978f159.en.html'),
    ],
    related: source('Cross-border growth and the tax bill', '/vinland/international-growth-is-sexy/'),
    keywords: 'digital euro wallet holding limit payment checkout ecb regulation payments cap sale 3000',
  },
  {
    slug: 'refibuy-launches-agentic-commerce-media-network',
    beat: 'ai',
    date: '2026-12-10',
    title: 'ReFiBuy puts five commerce publications behind one searchable library',
    summary: 'The new network combines five shows and publications, adds a European title and lets readers query the archive through an AI assistant.',
    paragraphs: [
      'ReFiBuy announced its media network on 8 December, bringing together Retailgentic, RetailPlaybook, The Jason & Scot Show, AdGentic and Sara Kempe’s Retailgentic EU.',
      'The company says the accompanying connector draws on more than 450 podcast transcripts and 250 articles, returning links to the original material. A commerce team can trace a claim to the show or article that made it and compare perspectives across hosts.',
      'For operators trying to separate agentic-commerce evidence from a sales pitch, those source links are the part worth testing. Ask which markets, categories or retailers a claim applies to, then inspect the underlying material before using it in a roadmap.',
    ],
    sources: [
      source('ReFiBuy · Launch announcement', 'https://refibuy.ai/articles/refibuy-media-network-launches-mcp-connector-retailgentic-eu'),
      source('ReFiBuy Media Network', 'https://media.refibuy.ai/'),
    ],
    related: source('The Agentic Sunrise', '/vinland/the-agentic-sunrise/'),
    keywords: 'media network searchable archive transcripts mcp agentic commerce evidence refibuy research',
  },
  {
    slug: 'us-cyber-week-what-48-billion-tells-us',
    beat: 'retail',
    date: '2026-12-10',
    title: 'US Cyber Week hit $48.6bn online. What should retailers take from it?',
    summary: 'Adobe recorded 9.9% year-on-year growth across five days. Retailers still need their own margin, returns and fulfilment numbers to judge peak.',
    paragraphs: [
      'Adobe Analytics reported $48.6 billion in US online spending from Thanksgiving through Cyber Monday, up 9.9% year on year. Cyber Monday accounted for $15.6 billion, up 9.5%. The figures describe US online spending across that window.',
      'Those numbers give retailers a market benchmark. To understand their own peak, operators should connect revenue to discount depth, contribution margin, returns, paid acquisition and fulfilment costs. Break out new and returning customers before using a successful weekend to justify next year’s promotional calendar.',
      'Adobe also reported growth in traffic from AI sources on Cyber Monday. Treat referral visits and completed orders as different measures when deciding where to spend.',
    ],
    sources: [source('Adobe Analytics · 2026 Cyber Week results', 'https://news.adobe.com/news/2026/12/us-cyber-monday-hits-record')],
    related: source('How to read retail growth figures', '/vinland/uk-retail-index-data-and-delusion/'),
    keywords: 'black friday cyber monday cyber week peak sales adobe ecommerce margin discount attribution',
  },
];

export const shows = [
  {
    key: 'nearly-news', title: 'Nearly News', image: '/brand/still-nearlynews.jpg',
    description: 'The weekly ecommerce headlines, delivered with questionable judgement.',
    links: [source('YouTube', 'https://www.youtube.com/@thevspotnews'), source('Apple Podcasts · V Spot feed', 'https://podcasts.apple.com/us/podcast/the-v-spot-ecommerce-nearly-news/id1708408932'), source('Spotify · V Spot feed', 'https://open.spotify.com/show/3uk88Ug2zb73cUBakkJetd')],
  },
  {
    key: 'struggle-bus', title: 'The Struggle Bus', image: '/brand/still-bus.jpg',
    description: 'The career stories people tell once the polished conference bio is out of the way.',
    links: [source('YouTube', 'https://www.youtube.com/@thevspotnews'), source('Apple Podcasts · V Spot feed', 'https://podcasts.apple.com/us/podcast/the-v-spot-ecommerce-nearly-news/id1708408932'), source('Spotify · V Spot feed', 'https://open.spotify.com/show/3uk88Ug2zb73cUBakkJetd')],
  },
  {
    key: 'ostrich-report', title: 'The Ostrich Report', image: '/brand/still-ostrich.jpg',
    description: 'Vinny O’Brien and Hendrik Laubscher on marketplaces, retail tech and whatever the industry has its head in the sand about this week.',
    links: [source('Apple Podcasts', 'https://podcasts.apple.com/gb/podcast/the-ostrich-report/id1852467196'), source('YouTube · V Spot channel', 'https://www.youtube.com/@thevspotnews')],
  },
];

export const episodes = [
  {
    slug: 'lisa-goller-putting-your-name-on-your-work', show: 'struggle-bus', date: '2026-12-02',
    title: 'Lisa Goller on putting your name on your work',
    summary: 'The Retail Evolution writer on turning technical expertise into content the audience can use.',
    source: source('Listen on Amazon Music', 'https://music.amazon.ca/podcasts/a6b52b48-d6a0-437f-a1db-af78918e186b/episodes/fc8854da-0ea0-45d0-9095-912bbd692ced/the-struggle-bus-ecomm-nearly-news-canuckle-up-putting-your-name-on-your-work'),
    person: 'Lisa Goller', role: 'Writer and publisher of Retail Evolution',
    profile: source('Read Retail Evolution', 'https://lisagoller.substack.com/'),
    question: 'Who can help explain complex retail technology to a wider audience?',
    answer: 'Lisa Goller of Retail Evolution discusses how she turns technical material into useful stories and videos. Start at 01:59 for explaining technical topics, 09:43 for building a series, and 12:05 for where audiences look for answers.',
    evidence: 'Published episode notes and chapters', keywords: 'retail technology communication explain technical ideas audience research lisa goller content storytelling ai',
    chapters: [
      { at: '01:59', label: 'Ghostwriting and explaining technical topics' },
      { at: '07:32', label: 'Making videos you would watch yourself' },
      { at: '09:43', label: 'Choosing topics and building a series' },
      { at: '12:05', label: 'Where audiences look for answers' },
      { at: '17:37', label: 'Getting buy-in for AI' },
    ],
    disclosure: 'Season Four was made in partnership with VirtualStock.',
  },
  {
    slug: 'marketplace-dtc-roi-ernesto-rojas', show: 'ostrich-report', date: '2026-10-29',
    title: 'The marketplace vs DTC ROI gap with Ernesto Rojas',
    summary: 'How to compare marketplace growth with direct sales using contribution, customer acquisition and repeat purchase.',
    source: source('Listen on Spotify', 'https://podcasters.spotify.com/pod/show/nerdinsearchof6/episodes/The-Marketplace-vs-DTC-ROI-Gap--Ernesto-Rojas--Sons-on-the-Ostrich-Report-e3rbm3v'),
    audio: 'https://anchor.fm/s/1059aeb78/podcast/play/128357951/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-9-29%2F435337611-44100-2-a43d31256c9ca.mp3',
    person: 'Ernesto Rojas', role: 'Head of Marketplaces at Sons, as introduced on the episode',
    profile: source('Ernesto Rojas on LinkedIn', 'https://uk.linkedin.com/in/ernestorojasr'),
    question: 'How should I compare marketplace ROI with direct-to-consumer sales?',
    answer: 'Define success before launch, compare the channels on the same P&L assumptions and include acquisition, payback and repeat purchases. Ernesto Rojas discusses those trade-offs at 12:00, 29:45 and 33:00.',
    evidence: 'Published episode notes and chapters', keywords: 'marketplace dtc direct consumer roi tacos roas acos profit margin customer acquisition repeat purchase',
    chapters: [{ at: '12:00', label: 'TACoS, ROAS and the P&L' }, { at: '29:45', label: 'Marketplace economics, DTC and customer acquisition' }, { at: '33:00', label: 'Repeat purchase, payback and full-funnel measurement' }],
    transcriptTitle: 'Transcript excerpt',
    transcript: [{
      id: 'ernesto-tacos-and-profit', at: '12:21', speaker: 'Ernesto Rojas',
      topic: 'Why look at TACoS alongside ROAS and ACoS?',
      text: 'Let’s focus on TACoS […] it allows you to build everything into the P&L and it allows you to measure everything quantitatively.',
    }],
    disclosure: 'This episode was sponsored by Rithum.',
  },
  {
    slug: 'anya-cheng-building-taelor', show: 'struggle-bus', date: '2026-11-18',
    title: 'Anya Cheng on building Taelor',
    summary: 'What a clothing-rental founder learned by designing around people who find choosing clothes a chore.',
    source: source('Read the episode write-up on Substack', 'https://www.vinnyandco.com/p/ai-told-me-to-do-it'),
    person: 'Anya Cheng', role: 'Founder of Taelor',
    question: 'How can retailers use post-purchase feedback to improve recommendations?',
    answer: 'Ask how the product worked in use. In the Taelor example, feedback after someone wears a garment informs future recommendations. For apparel, fit, comfort and whether the customer would choose it again are useful signals to collect alongside clicks and orders.',
    evidence: 'Episode write-up', keywords: 'ai stylist fashion rental feedback customer recommendation apparel fit',
  },
  {
    slug: 'small-gains-of-ai-gregor-kiddie', show: 'ostrich-report', date: '2026-10-22',
    title: 'The small gains of AI with Gregor Kiddie',
    audio: 'https://anchor.fm/s/1059aeb78/podcast/play/127889116/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-9-22%2F434732493-44100-2-1c1bbc861a04.mp3',
    summary: 'Returns intelligence, enterprise trust and the product data needed for agentic commerce.',
    source: source('Listen on Apple Podcasts', 'https://podcasts.apple.com/gb/podcast/the-small-gains-of-ai-how-commerce-actually/id1852467196?i=1000797623078'),
    person: 'Gregor Kiddie', role: 'Senior Engineering Manager at Rithum, as introduced on the episode',
    question: 'Where should a commerce team start when testing AI in operations?',
    answer: 'Start with a workflow the team can already measure, such as returns triage. The episode explores small improvements in familiar workflows, the trust needed to get teams using them, and how product data readiness affects agentic commerce.',
    evidence: 'Published episode notes', keywords: 'retail operations returns intelligence ai workflow product data readiness rithum marginal gains',
    disclosure: 'This episode was sponsored by Rithum.',
  },
  {
    slug: 'nearly-news-october-2026', show: 'nearly-news', date: '2026-10-09',
    title: 'Diesel crunch isn’t a cereal',
    audio: 'https://anchor.fm/s/e9980bb8/podcast/play/127581539/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-9-16%2F434314979-44100-2-27f2ce37c4053.mp3',
    summary: 'Nearly News covers TikTok’s agentic-commerce ambitions, UK retail media and virtual try-on.',
    source: source('Watch or read the edition on Substack', 'https://www.vinnyandco.com/p/the-v-spot-ecomm-nearly-news'),
    disclosure: 'This episode is commerce news satire.',
    evidence: 'Episode write-up', keywords: 'tiktok retail media google retail ai chatgpt virtual try on',
  },
  {
    slug: 'amazon-rufus-malte-karstan', show: 'ostrich-report', date: '2026-04-23',
    title: 'The ring’s name is Rufus, with Malte Karstan',
    summary: 'A discussion of Amazon’s shopping assistant, marketplace data access and how agents could change product discovery.',
    source: source('Listen on Apple Podcasts', 'https://podcasts.apple.com/gb/podcast/kiss-the-ring-the-rings-name-is-rufus-the/id1852467196?i=1000763241937'),
    person: 'Malte Karstan', role: 'Marketplace commentator and analyst',
    question: 'Who can explain how Amazon Rufus changes marketplace discovery?',
    answer: 'Marketplace analyst Malte Karstan joins Vinny O’Brien and Hendrik Laubscher to discuss Rufus, seller data access and what happens when shoppers discover products through a platform’s own assistant. The discussion offers a seller-side view of what to watch.',
    evidence: 'Published episode notes', keywords: 'amazon rufus sp-api marketplace sellers shopping agents platform malte karstan',
  },
];
