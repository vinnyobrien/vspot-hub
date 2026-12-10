import { mallratts } from './mallratts.js';

export const mediaBrand = {
  name: 'V-Spot Media',
  href: '/network/',
};

export const newsBrand = {
  name: 'The V-Spot News',
  href: '/',
};

export const channels = [
  { title: newsBrand.name, href: newsBrand.href, description: 'Commerce headlines, reporting and analysis.' },
  { title: 'Shows', href: '/shows/', description: 'Watch or listen to Nearly News, The Struggle Bus and The Ostrich Report.' },
  { title: 'Commerce Library', href: '/commerce-library/', description: 'Find essays, guides and analysis on the questions operators face.' },
  { title: 'Ask The V-Spot', href: '/ask/', description: 'Find published answers, original sources and people to learn from.' },
  { title: 'Newsletter', href: '/subscribe/', description: 'The week’s headlines and episodes, with the sat nav set to Tralee.' },
  { title: 'Field Correspondents', href: '/correspondents/', description: 'Meet Murt, Jimmy and Reagan and see what each of them covers.' },
  { title: mallratts.title, href: mallratts.href, description: mallratts.description },
];
