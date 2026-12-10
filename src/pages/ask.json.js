import { beats, episodes, news, shows } from '../data/editorial.js';
import { libraryGuides } from '../data/library-guides.js';
import { regions } from '../data/vinland.js';
import bodies from '../data/essay-bodies.json';
import faqs from '../data/essay-faq.json';

export function GET() {
  const essays = regions.flatMap((region) => region.essays)
    .filter((essay) => bodies[essay.slug]?.html || essay.url);
  const links = Object.fromEntries(essays.map((essay) => [
    essay.slug, { label: essay.title, href: essay.url || `/vinland/${essay.slug}/` },
  ]));
  const entries = [
    ...libraryGuides.map((guide, index) => ({
      title: guide.question, text: guide.answer, kind: 'Guide', answer: true,
      links: guide.slugs.map((slug) => links[slug]).filter(Boolean),
      href: `/commerce-library/#topic-${index + 1}`,
    })),
    ...essays.map((essay) => {
      const faq = faqs[essay.slug];
      return {
        title: faq?.[0] || essay.title, text: faq?.[1] || essay.teaser, kind: 'Essay', answer: Boolean(faq),
        keywords: essay.title, links: [links[essay.slug]], href: links[essay.slug].href,
      };
    }),
    ...news.map((story) => ({
      title: story.title, text: story.paragraphs[1], kind: 'Reporting', answer: true,
      keywords: `${story.keywords} ${beats[story.beat]}`, date: story.date,
      links: story.sources, href: `/news/${story.slug}/`,
    })),
    ...episodes.flatMap((episode) => {
      const show = shows.find((entry) => entry.key === episode.show);
      const href = `/shows/episode/${episode.slug}/`;
      const links = [episode.source, episode.profile].filter(Boolean);
      return [
        {
          title: episode.question || episode.title, text: episode.answer || episode.summary,
          kind: episode.evidence, answer: Boolean(episode.question),
          keywords: `${episode.title} ${episode.keywords} ${show.title}`, date: episode.date, href, links,
          person: episode.person, role: episode.role, disclosure: episode.disclosure,
        },
        ...(episode.transcript || []).map((excerpt) => ({
          title: excerpt.topic || episode.title, text: excerpt.text, kind: 'Transcript excerpt',
          keywords: `${episode.keywords} ${excerpt.speaker}`, date: episode.date,
          href: `${href}#${excerpt.id}`, links,
          person: excerpt.speaker, role: excerpt.at && `Episode position ${excerpt.at}`, disclosure: episode.disclosure,
        })),
      ];
    }),
  ];
  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
