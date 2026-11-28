# Setup and go-live checklist

One-time steps, done by Nilesh. None of this is wired to real accounts yet.

## 1. Cloudflare project
- Create a Cloudflare Workers project named `chefsnfarmers-website`.
- Connect it to this GitHub repo. Build command `npm run build`, output `dist`.
- The Worker (`worker/index.js`) serves the site and the form endpoints.

## 2. Forms email
Set these as Worker secrets in the Cloudflare dashboard (never commit them):
- `NOTIFY_TO` — where bookings go, e.g. info@chefsfarmers.ca
- `NOTIFY_FROM` — a from-address on chefsfarmers.ca
- `RESEND_API_KEY` — optional; without it the Worker uses MailChannels.

To keep submissions in a database, create a D1 database and uncomment the `[[d1_databases]]`
block in `wrangler.toml`, then run `wrangler d1 execute chefsnfarmers --file db/schema.sql`.

## 3. DNS move (GoDaddy → Cloudflare)
- Add chefsfarmers.ca to Cloudflare; let it import existing records.
- Check the email records (MX, SPF, DKIM) copied across before switching.
- At GoDaddy, change the nameservers to the two Cloudflare gives you.
- Point the site at the Worker, keep `www` redirecting to the apex.

## 4. Guardrails for prompt edits
- Protect `main`: require the "Checks" and "Content-only guard" workflows to pass.
- Add Varun as a collaborator (not admin).
- Nilesh watches the repo for email on every merged change.
- Install the Claude GitHub app so edits open as pull requests.

## 5. SEO carry-over
- Old URLs already redirect (`public/_redirects`).
- Submit the sitemap in Google Search Console.
- Update the Google Business Profile links.
