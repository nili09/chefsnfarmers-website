# Chefs N Farmers website

Astro site for Chefs N Farmers, a restaurant in southwest Calgary. Deploys to Cloudflare.
Day-to-day content lives in `src/content/*.json` and can be edited from the Claude mobile app;
see `CLAUDE.md` for the house rules and `docs/` for how the site is run.

## Develop

```
npm install
npm run dev          # local site
npm run check:content
npm run build        # static site into dist/
```

## Deploy

Pushes to `main` build and deploy via Cloudflare. Forms are handled by a Cloudflare Worker
(`worker/index.js`) that emails the restaurant and optionally stores submissions in D1.
