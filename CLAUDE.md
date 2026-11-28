# Chefs N Farmers website — house rules for Claude

This repository is the Chefs N Farmers website (a restaurant in southwest Calgary).
It is an Astro site that deploys to Cloudflare. Varun (chef, co-founder) requests most
changes by prompt from the Claude mobile app. Nilesh (co-founder) owns the code and design.

## What you may change freely (content)

Everything the restaurant updates day to day lives in `src/content/*.json`. These are safe to edit:

- `site.json` — hours, address, phone, the one-line announcement banner, social links.
- `menus.json` — dishes, prices, descriptions, diet labels, which menus show.
- `specials.json` — this week's specials on the home page.
- `events.json` — upcoming events.
- `story.json` — Varun's bio, the list of farms, the room description.
- `private-dining.json` — private dining and catering copy.
- `local.json` — the neighbourhood (Altadore / Marda Loop) SEO pages' copy.
- `site.json` also holds `ordering.squareOnlineUrl` and `giftCards.squareGiftUrl`;
  paste the Square links there and the Order / Gift card buttons use them.

Also safe: adding images to `public/` and referencing them from content.

## What needs Nilesh (do not change on a content request)

Do NOT edit these unless Nilesh explicitly asks, in this repo's own request:
`src/layouts/`, `src/components/`, `src/pages/`, `src/styles/`, `src/lib/`,
`worker/`, `astro.config.mjs`, `package.json`, `.github/`, `public/_redirects`,
`public/_headers`, `public/brand/` (the logos), or anything to do with DNS, domains,
forms wiring, analytics or payments. If a request needs one of these, say so and ask
Nilesh rather than doing it.

## House style

- Canadian spelling: flavour, neighbourhood, colour, centre.
- The name is always written "Chefs N Farmers" in body text. The apostrophe-N styling
  lives in the logo only.
- Warm, plain, first-person-plural voice. "We cook…", "Come in for…". No "culinary
  journey", "gastronomic experience" or similar.
- Prices are numbers only in `menus.json` (e.g. "18", not "$18"); the site adds the format.
- Diet labels (`"diet": ["vegetarian"]`, `"vegan"`, `"gluten-free"`) only when Varun has
  confirmed them. When unsure, leave the list empty rather than guess.
- Dates are ISO `YYYY-MM-DD`. Times are 24-hour `HH:MM` in Calgary time.

## Before you finish a change

1. Run `npm run check:content` and `npm run build`; both must pass.
2. Keep the diff to content files only, unless Nilesh asked otherwise.
3. In the pull request, say in one plain sentence what changed, e.g.
   "Added the halibut special at $28 for the weekend."

Every change is reviewed automatically and Nilesh is emailed. Keep changes small and clear.
