# Test report (final corrections round)

Date: 29 Nov 2026. Nothing was deployed. No branch (`dev`, `main`, `claude-review`) was touched: this is a ZIP only.

## Changes in this round
1. `public/admin/config.yml`: CMS backend branch is now `claude-review` (was `main`). The branch must exist in GitHub before the CMS can save.
2. `public/_headers`: `Permissions-Policy` had `microphone=()`, which blocks the microphone on Cloudflare Pages and would break voice input there. Changed to `microphone=(self)`. GitHub Pages ignores this file.
3. Demo labels: QR menu shows "DEMO MENU. Sample items, sample prices and illustrated pictures. Not a real restaurant." Portfolio/case-study cards show "DEMO · sample, not a real project"; home page and portfolio text say the same. The three portfolio items were already flagged `placeholder: true` (hidden from Google).
4. Menu data note reworded in `src/data/menu.json`.

## Tested (actually run)
- settings.json, menu.json parse as valid JSON.
- config.yml parses as valid YAML; every CMS collection folder and settings/menu file exists; every key in settings.json has a CMS field.
- All 10 service files: front matter valid, description <= 170 chars.
- 29 internal links in source: all resolve to a page that will exist (static script, not a crawl of built HTML).
- Social list: all 13 URLs exactly match the list you supplied (none missing, none extra). WhatsApp number, tel number and new email in settings.
- Old email: zero occurrences in the project.
- All 7 menu image files exist; brand banners, favicon and OG image exist.
- GitHub workflow: production deploy runs only on `main` (plus schedule). Pushing to `claude-review` does not deploy.

## NOT tested (could not run here)
- `npm install`: failed (ENOTFOUND registry.npmjs.org; npm cache incomplete). So `npm run build` and `npm run check:seo` were NOT run. Compilation errors are possible. Run them yourself and send me the output.
- No browser: mobile layouts, 3D animation, hero, QR menu tabs, chat window, voice input/output and CMS login were not opened or checked. Menu illustrations were never rendered or seen.
- Cloudflare Pages preview itself, Google Search Console, live links (no network).

## Chatbot endpoint and CORS (code review only, live Worker not reachable)
- Endpoint in settings: https://faizan-ai-chatbot.faizanaiworks01.workers.dev (unchanged). I could not call it, so I cannot confirm it is live or which Worker version is deployed.
- Frontend sends POST JSON `{messages:[...]}` with `Content-Type: application/json` and reads `{reply}`. Both `chatbot-worker.ORIGINAL-backup.js` and `chatbot-worker.js` accept this and return `reply`.
- ORIGINAL version: `Access-Control-Allow-Origin: *`, so a pages.dev preview works.
- Hardened version (`chatbot-worker.js`): allows only https://faizanaiworks.github.io, localhost:4321 and :8788. A `*.pages.dev` preview would get 403 unless `ALLOWED_ORIGINS` is set in the Worker. If your live Worker is the hardened one, the Pages preview chat will fail with a CORS error. If it is the original, it will work. Check by opening the Worker URL's code in the Cloudflare dashboard (view only). I did not change or deploy either file.

## Google Search Console
- No verification file (google*.html) is in this project and `googleSiteVerification` is empty. The live repo may have one: do not delete it when copying files. Meta-tag support exists in Base.astro if you need it.

## Unresolved
- Seven original QR menu items still unknown (these are my sample items).
- Three YouTube links are search links, not verified channels.
- CMS image widget saves to `/uploads`; the seven menu pictures are in `/menu`. Both work, but new uploads go to `/uploads`.
