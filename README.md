# Faizan AI Works: website project ("The Edit Suite")

Astro 5 static site + Sveltia CMS + two small Cloudflare Workers. All free-tier. Nothing here deploys itself: **the live site and repository stay untouched until you copy this project into a `dev` branch and, later, approve and merge it.**

## What is in the box

| Area | Where |
|---|---|
| Pages (Home, About, Contact, 7 service pages, Portfolio, project pages, Case studies, Blog, categories, 404) | `src/pages/` |
| Content (editable through the CMS) | `src/content/{services,projects,blog,testimonials}`, `src/data/settings.json` |
| Design system, components | `src/styles/global.css`, `src/components/`, `src/layouts/Base.astro` |
| CMS (Sveltia) | `public/admin/index.html`, `public/admin/config.yml` |
| Chatbot Worker (hardened; same URL) | `workers/chatbot-worker.js` (original saved as `chatbot-worker.ORIGINAL-backup.js`) |
| Inquiry backend (Worker + D1) | `workers/inquiries/` |
| Deploy workflows | `.github/workflows/` |
| SEO checker | `scripts/check-seo.mjs` |

## 1. Run it locally

```bash
npm install
npm run dev                         # http://localhost:4321/faizan-ai-works/
npm run build && npm run preview    # production build
npm run check:seo                   # titles, descriptions, h1, canonical, JSON-LD, broken links
```
Needs Node 22 (`.nvmrc`). The default base path is `/faizan-ai-works` (GitHub Pages project site). For a root-domain build use `SITE_URL=https://x.pages.dev BASE_PATH=/ npm run build`.

## 2. Safe migration (nothing live changes)

1. **Backup**: in GitHub, create a branch `backup-before-edit-suite` from `main` (or download the repo ZIP). Keep your current `index.html` and Worker code.
2. **Create branch `dev`** from `main`. Copy this project's files into it (keep any existing Google verification file, see section 8). Commit.
3. **Staging preview (free)**: Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git > pick the repo > production branch `main`, **preview branch `dev`**. Build command `npm run build`, output directory `dist`, root directory = the folder that contains `package.json`. No environment variables are needed: the build detects Cloudflare (`CF_PAGES`) and uses base `/`. Open the `dev` branch preview URL.
4. Review, fix, repeat. When you approve, merge `dev` into `main`. The workflow `deploy-github-pages.yml` then publishes to GitHub Pages (Settings > Pages > Source: **GitHub Actions**).
5. To roll back at any time: revert the merge, or redeploy the backup branch.

## 3. CMS login (needs your accounts)

The CMS is at `/admin/`. It edits files in GitHub, so every change is a Git commit with full history (that is your "restore previous content"). Pick one login method:

- **Easiest, owner only: Personal Access Token.** GitHub > Settings > Developer settings > Fine-grained tokens > select only this repo > Contents: Read and write. Open `/admin/`, choose "Sign in with token", paste it. Treat it like a password.
- **Better on a phone, OAuth login:** deploy the free `sveltia-cms-auth` Worker (github.com/sveltia/sveltia-cms-auth), register a GitHub OAuth App with callback `<worker-url>/callback`, set `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `ALLOWED_DOMAINS` on the Worker, then uncomment `base_url` in `public/admin/config.yml`.

While testing on `dev`, change `branch: main` to `branch: dev` in `config.yml`. Only people with write access to the repo can publish. The CMS page is `noindex`.

**Publishing flow:** edit in CMS > Save > the commit triggers a build > live in 1 to 3 minutes. Images you upload are converted to WebP automatically (Sveltia does not do AVIF). Files over 100 MB cannot go in GitHub: put large videos on YouTube/R2 and paste the link.

**Draft / scheduled / published:** set Status and Publish date. *Draft* never shows. *Scheduled* and *Published* go live once the date has passed **and a build has run**; the production workflow rebuilds hourly, so scheduled posts appear within about an hour. For staging, add repo secret `CF_PAGES_DEPLOY_HOOK` and repo variable `ENABLE_STAGING_REBUILD=true`.

**Preview before publishing:** Sveltia's built-in preview shows a basic render of fields; to see the exact page, save with Status = Draft on the `dev` branch and view the staging preview deployment. Sveltia's editorial-workflow (pull-request drafts) was not verified here, so this project does not rely on it.

## 4. Inquiry form backend (Cloudflare Worker + D1, free tier)

```bash
cd workers/inquiries
npm i -g wrangler && wrangler login
wrangler d1 create faizan-ai-inquiries            # paste the database_id into wrangler.toml
wrangler d1 execute faizan-ai-inquiries --remote --file=schema.sql
wrangler secret put ADMIN_TOKEN                   # long random string (your viewer password)
wrangler secret put IP_SALT                       # any random string
wrangler deploy
```
Then in the CMS (Website settings) set **Inquiry form endpoint** to the Worker URL (e.g. `https://faizan-ai-inquiries.<you>.workers.dev`). Add your staging `https://<project>.pages.dev` origin to `ALLOWED_ORIGINS` in `wrangler.toml` before testing from staging.

- View inquiries on your phone at `<worker-url>/admin` (enter `ADMIN_TOKEN`; it is kept in memory only). For stronger protection put that path behind Cloudflare Access (free for small teams).
- Spam protection: honeypot, validation, per-IP hourly limit, link limit, and optional Cloudflare Turnstile (`TURNSTILE_SECRET` secret + site key in CMS settings).
- The form says "received" **only** after the database confirms the insert. Until the endpoint is set, it says the message was *not sent* and offers WhatsApp/email.
- Limitation: there is no email notification (that needs a mail service). Check `/admin` or add a free notification integration later.

## 5. Chatbot Worker

Replace the code of your existing Worker with `workers/chatbot-worker.js` (same name, same URL, AI binding unchanged). It limits CORS to your site (add staging origins via the optional `ALLOWED_ORIGINS` variable), rate-limits per IP (best effort), validates input, hides internal errors and knows only verified business facts. **Test it** in English, Urdu script and Roman Urdu after deploying; I could not call your live Worker from here.

## 6. SEO implemented

Unique title/description per page, canonicals, robots meta, `sitemap-index.xml` (placeholders, 404 and admin excluded), `robots.txt`, breadcrumbs with `BreadcrumbList`, JSON-LD: `Organization` (all pages), `ProfessionalService` + `WebSite` (home), `Service` (each service), `BlogPosting`, `Article` (case studies), `VideoObject` (only when a real video and upload date exist). Address uses city/country only; no street address, ratings or reviews are invented. Visible FAQs are on service pages but **no `FAQPage` markup** (Google limits that rich result to a few site types). Hreflang support exists in the layout (`alternates` prop) and stays off until real Urdu pages exist.

Notes:
- **GitHub Pages project sites cannot serve `robots.txt` at the domain root**, so crawlers will not read it there. Submit the sitemap directly in Search Console; admin and placeholders are protected by `noindex`. On Cloudflare Pages (root domain) `robots.txt` works normally.
- Placeholder projects are `noindex` until you switch "Placeholder sample" off in the CMS.
- No ranking guarantees. Realistic keyword targets are built into each service page (AI video production, AI commercial production, UGC video ads, AI fashion campaigns, product photography, website design Lahore, digital QR menu).

## 7. Existing URLs and redirects

The old site was a single page with section anchors. The ids `#services`, `#contact`, `#custom-solutions`, `#social`, `#about` still exist on the new home page. For renamed pages add `{ "/old/": "/new/" }` to `src/data/redirects.json` (Astro builds redirect pages) and/or `public/_redirects` (Cloudflare).

## 8. Google Search Console

Your current verification token was **not** in the `index.html` I received. If verification is a file in the repo root (`googleXXXX.html`), copy it into `public/`. If it is a meta tag, paste the code in CMS > Website settings > Google Search Console verification code. Keep it until the new site is verified, then submit `…/sitemap-index.xml`.

## 9. Checklist: things only you can do

1. Create the `backup` and `dev` branches; add this project.
2. Connect Cloudflare Pages (staging) and set `BASE_PATH` / `SITE_URL`.
3. Choose CMS login (PAT or OAuth Worker) and register the GitHub OAuth app if using OAuth.
4. Deploy the inquiries Worker (D1, secrets), set the endpoint in CMS settings.
5. Update the chatbot Worker code and test three languages.
6. Provide real projects (videos, posters, alt text) and replace the three placeholders; publish only genuine testimonials.
7. Provide verified business details if you want to add them (e.g. a Google Business Profile for Lahore; use a service-area profile if there is no public address).
8. Enable GitHub Pages source = GitHub Actions only after you approve staging.

## 10. What was tested here, and what was not

Tested: clean production build (24 pages), SEO checker (unique titles/descriptions, one h1, canonicals, JSON-LD parses, no broken internal links, all images have alt), sitemap and robots output, both base paths, mobile (390px) and desktop layouts, no horizontal overflow, mobile menu, portfolio filter, form validation and honest "not connected" state, config YAML parses, both Workers pass a syntax check.

**Not** tested (needs your accounts or network): CMS login and publishing, Cloudflare deployment, D1 inserts, Turnstile, live chatbot, Google font loading (blocked in my sandbox), real-device Android and Core Web Vitals measurement, structured-data validation in Google's tools (run them on staging).

## Known limits

- Hero/portfolio visuals are abstract CSS frames until you add real posters and videos.
- Uploaded images are converted to WebP at upload time; responsive `srcset` sizes are not generated.
- Fonts come from Google Fonts (CSS + font files); self-hosting would be slightly faster and more private.
- Chatbot and inquiry rate limits are modest abuse protection, not a guarantee.
