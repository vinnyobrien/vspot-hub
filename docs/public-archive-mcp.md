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
