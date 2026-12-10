# The V-Spot News — thevspotnews.com

The Git-backed home of V-Spot Media and its flagship publication, The V-Spot News. Astro static site, deployed on Netlify.

- Live: https://thevspotnews.com
- Netlify project: thevspotnews (site ID cea45ed6-12ff-4adb-ae22-b0e68b97110f)
- Build: `npm run build` → publishes `dist/` (configured in netlify.toml)
- Architecture: see ARCHITECTURE.md
- Brand system: VSPOT-BRAND-BIBLE (see the vspot-network-brand Claude skill)

## Public brand names

- **V-Spot Media** is the network and publisher. Use it for the network directory, partner and contributor materials, and parent-brand credits.
- **The V-Spot News** is the flagship publication at thevspotnews.com. Its newsletter is delivered through the existing Substack.
- **Nearly News**, **The Struggle Bus** and **The Ostrich Report** are named programmes within the network. The **Commerce Library**, **Vinland** and **Ask The V-Spot** are destinations for published work and its sources.
- **Vinny & Co Consulting** is the client services name. Its site entry points sit alongside speaking and bookings in the footer.

## Publishing news and episodes

- Add a dated brief to `src/data/editorial.js` with its coverage beat, original sources and related reading. The homepage, beat archive, RSS, sitemap and Ask index pull from that file.
- Give each brief a stable slug. For continuing coverage, publish a new brief when the news changes and link to it from the previous story.
- Add an episode in the same file with its show, actual release date and original listening link. Use `chapters` for timestamped show notes. Use `transcript` only for text taken from the released recording, with a stable excerpt ID, speaker and timestamp. Disclose sponsorship when applicable.
- Ask searches published material and shows links to the evidence. It does not generate an answer or index private backstage material.
- Run `npm run build` and review the Netlify deploy preview. Check the lead story, its original sources, the latest episode links, the Substack signup and an Ask query for each source you changed.

## Map
- `src/pages/` routes · `src/pages/vinland/[slug].astro` renders essay stubs from `src/data/vinland.js`
- `src/layouts/Essay.astro` is the art-object template for migrated essays
- `public/brand/` all graded imagery · `public/llms.txt` + `robots.txt` = the AI discovery layer
- `netlify/functions/submission-created.mjs` sends the Resend welcome email (needs RESEND_API_KEY env var)

Maintained by Vinny O'Brien and Claude, his website architect. Murt Moriarty contributed nothing and claims full credit.
