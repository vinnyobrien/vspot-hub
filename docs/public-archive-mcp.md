# V-Spot public archive MCP

One read-only endpoint for Claude and ChatGPT. The proposed production URL is `https://thevspotnews.com/mcp`. Use the assigned HTTPS preview URL for acceptance testing.

| Tool | Purpose |
|---|---|
| `search` | Find up to eight published archive entries by topic or name. |
| `fetch` | Read a result by ID with its public citation URL and available provenance. |

The Netlify function uses Streamable HTTP and the same build artifact as Ask The V-Spot. Each public entry is a summary, guide answer or indexed excerpt. Add approved material to the public Ask index to include it in a subsequent deploy. The server has no credentials, private data source, model dependency or external query forwarding. A separate authenticated connector should handle any future curated private collection, with access checked for each request.

## Verify locally and in both clients

1. Run `npm ci`, `npm run build` and `node --test test/public-archive-mcp.test.mjs`.
2. After an HTTPS preview is available, add its exact `/mcp` URL as a custom connector in Claude. Use the workspace's custom app or developer settings in ChatGPT to add the same URL. This public test corpus uses no sign-in.
3. In both clients, ask for V-Spot material on TACoS, ROAS and ACoS. Verify the cited transcript excerpt opens at the correct public URL. Ask a question outside the archive and check that the client reports the evidence gap.
4. Supplied metadata can identify the source type, speaker or author where present, and show disclosures. Confirm publication and access settings before giving the endpoint wider visibility.

## Archive reconciliation and operator search

The expanded corpus combines the public Substack sitemap and RSS content, public RSS show notes for three shows, and the site's published articles, guides, essays, clips and episode excerpts. The MCP's `archive_coverage` tool reports the inventory and the gaps. A sitemap URL without text appears as an archive listing, never as evidence for an answer. Show notes and transcript excerpts carry distinct labels. When the site's essay already supplies a syndication of a Substack post, the local result includes the original publication link.

`src/data/operator-questions.js` lists the phrasing operators use for practical decisions. The rules attach these labels only when specific terms appear together in the indexed text. Search considers labels in addition to the title, keywords and body. A label helps someone find an article. The article determines whether it answers the question.

Refresh the public sources with `python3 scripts/index-public-archive.py` before rebuilding. To backfill a Substack publisher export, use `--substack-export posts-export.zip --approved-posts approved-slugs.txt`. The latter contains public slugs confirmed by the editor. The importer intersects the list with the current public sitemap, checks published post metadata and reads only the approved post bodies. Subscriber lists and other files in the ZIP are outside the import. Keep the ZIP outside the repository. Public RSS previews are marked as excerpts. Paid or unpublished material belongs in an authenticated collection.

To include another source, reconcile a first-party export with canonical URLs and access rights. Preferred inputs are approved podcast transcripts with speaker/time markers, LinkedIn newsletter articles, YouTube captions, reports and guides. The currently published podcast feeds provide show notes. They do not prove transcript availability.
