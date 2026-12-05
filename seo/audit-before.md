# SEO audit before changes

Audit date: 2026-12-05  
Source branch: `website-updated-2026-12-03`  
Working branch: `seo/intent-led-refresh-2026-12-05` (created from the production branch; no deployment or merge)

## Baseline verification

- `npm ci`: completed; npm reported one deprecated transitive dependency (`tsconfck@3.1.6`).
- `npm run build`: passed; Astro generated 30 content pages, plus utility outputs.
- `npm run verify:dist`: passed; 32 HTML pages and 336 local references checked.
- `npm run check:seo`: passed; 32 HTML pages, one noindex page; no issues detected by the current script.
- Lighthouse before score: **Unverified**. Lighthouse is not installed in the project or available as a local CLI in this environment. No score is guessed.

## Findings from source and live checks

1. Existing on-page checks are useful but limited: the script validates title/description presence and length ceilings, canonical presence, one H1, JSON-LD parseability, and basic local links. It does not validate target-query intent, 50–60 character titles, 120–160 character descriptions, copy depth, image alt usefulness, schema semantics, image weight, mobile performance, or CWV.
2. Some metadata is outside the requested ranges. The Guides category description is 43 characters and its title is 42 characters; service metadata also needs a systematic length and uniqueness review.
3. Services currently have `Service` JSON-LD and breadcrumbs. The homepage has `ProfessionalService` data; the shared layout outputs `Organization`. Structured data is syntactically checked, not semantically audited.
4. The public sitemap index and child sitemap open as XML and list the expected GitHub Pages project URLs. In Search Console, the personal Faizan AI Works 01 account currently shows the index sitemap Last read on 5 Dec 2026, but the drilldown says “Sitemap could not be read”; the child and older sitemap submissions also show “Couldn't fetch.” **Google fetch remains failing, not fixed.** The exact Google-side parse/fetch cause is not established from the available screen.
5. The project site serves its generated `robots.txt` at `/faizan-ai-works/robots.txt`; `https://faizanaiworks.github.io/robots.txt` returns GitHub Pages 404. A project repository cannot publish at the host root. Google treats a missing robots.txt as no robots restrictions, but the project-path sitemap directive is not a substitute for a host-root robots file. Recommend a custom domain or a separate `faizanaiworks.github.io` user site; do not switch canonical/domain setup without owner approval.
6. CMS writes to `final-website-media-integration` while production deploys from `website-updated-2026-12-03`. **Do not change silently.** The CMS can put approved edits on a non-deploying branch; owner must approve the target-branch change.
7. `src/data/settings.json` has an empty `inquiryEndpoint`; the contact form cannot submit to a backend until the owner configures the Cloudflare inquiry Worker (`workers/inquiries`) and endpoint. WhatsApp and email remain available.
8. `workers/chatbot-worker.js` service coverage was flagged in the supplied audit prompt. Worker prompt changes are proposed only; this work does not edit or deploy the Worker.
9. Project slugs include `sample-`. The prompt says to confirm these represent real work before proposing redirects; no slug or redirect change is made without that confirmation.
10. Several media assets are large. Existing code already uses poster-first/`preload="none"` for visible project videos and lazy loading in many galleries. Any image-format conversion or video behavior change is deferred to protect existing media behavior.

## SERP sample findings (no search volumes)

These are representative live web-search observations, not a full rank-tracking report. Search engines can return different results by location, language, device, and personalization.

- Lahore/Pakistan video-production queries return dedicated service pages from studios and production houses; buyer pages lead with the service, location, deliverables, process, and portfolio. Examples: [Eminent Studio](https://www.eminentstudio.pk/blogs/commercial-brand-video-production-lahore), [Basil Studios reels](https://basilstudio.me/services/social-reels-stories), and [Brandlynd product photography](https://brandlynd.pk/services/product-photography/).
- AI-video queries in export markets commonly return dedicated location or service pages with portfolio proof, production workflow, and market-specific evidence. Examples: [US AI video production](https://framesmiths.ai/ai-video-production-usa), [UK AI video production](https://seedstudios.ai/services/ai-video-production/), [Canada AI video production](https://digitaltrek.ca/ai-video-production/), [Australia AI video](https://www.absolutelyai.com.au/solutions/ai-video), [Dubai AI video](https://www.ebaeq.com/video-production/ai-dubai), and [Saudi creative studio](https://klaritysa.com/).
- Social-design searches surface design-service pages describing posts, carousels, stories, and channel formats, e.g. [Pixel2Tech social-media design](https://pixel2tech.com/services/social-media-design/).
- Product-visual searches surface product-image and ecommerce photography pages; they commonly clarify reference-photo inputs, product fidelity, final formats, and usage. Examples: [BAYLAB](https://baylab.agency/about.html) and [Brandlynd](https://brandlynd.pk/services/product-photography/).
- Search snippets for chatbot development were noisy and often mixed software development, agencies, and tutorials. A focused service page should define actual integrations, supported languages, data/privacy boundaries, handoff behavior, and support before publication; these details need owner confirmation.

## Research and overlap work added on 2026-12-05

- Expanded the keyword map to 72 entries. Every row has country, city/market, intent, target URL, SERP/competitor source and research date. Search volume, CPC and Google Ads competition are marked “Not retrieved”: no Keyword Planner or Ads export/account data was supplied. Paid-advertiser competition is not organic SEO difficulty.
- Researched direct and adjacent provider pages across Lahore/Pakistan AI video, editing/Reels, social design, product visuals, QR menus and chatbots, plus six export-market AI-video examples. See seo/competitor-research.md; this is a qualitative SERP sample, not a ranking/share report.
- Added an on-page cannibalization map. Five draft services overlap published pages in four clusters: AI filmmaking/AI video, AI image generation/product photography, social posts/graphic design, and Reels/Shorts/editing/UGC. Recommendations preserve one primary live URL per intent; no redirects or canonicals changed.
- Checked the five draft service file-stem IDs for uniqueness. A subsequent clean npm run build completed without duplicate-ID warnings and omitted all five drafts. Earlier duplicate warnings did not recur; no collection schema or routing change was needed.

## Scope decisions

- Do not create thin location doorway pages. The current site has no verified market-specific client cases, local offices, Arabic service capability, or market-specific delivery details. Keep one truthful service page per service and add a market landing page only after the owner supplies real distinguishing information.
- Keep the first three blog articles as ideas only. The prompt requires owner approval before drafting them.
- No production branch, production workflow, chatbot Worker, CMS branch setting, or domain/canonical setting is changed in this audit.
