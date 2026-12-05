# SEO refresh — after report

Date: 2026-12-05  
Source: `website-updated-2026-12-03`  
Review branch: `seo/intent-led-refresh-2026-12-05`

## Completed in this review branch

- Added an intent-led keyword map with one primary page per query cluster. Search-volume figures are omitted because no verified volume source was available.
- Reviewed search-result examples for Lahore/Pakistan production, AI-video, social design and product visuals. The evidence is illustrative, varies by location and is not a rank forecast.
- Expanded the existing 12 published service pages with useful, scope-conscious copy. Updated or checked their SEO titles/descriptions and FAQs without inventing pricing, client results, turnaround or unsupported capabilities.
- Improved dynamic blog-category title and description templates.
- Added five new proposed service pages as **drafts**: Reels/Shorts, social posts/carousels, AI image generation, AI filmmaking and AI chatbot development. They are not part of the production build until approved and published. Their metadata is within the requested title/description ranges; each has four FAQs and more than 400 words.
- Added a 20-topic editorial plan and off-site checklist. The first three article drafts remain unwritten pending owner approval.
- Expanded the keyword map to 72 rows with country, locality, intent, target URL, SERP source and research date. Search volume, CPC and paid competition are marked “Not retrieved” because no Google Ads/Keyword Planner export or account access was available.
- Added qualitative competitor research across Pakistan creative, editing, social design and product-visual providers, plus chatbot-adjacent providers and six export-market AI-video examples; see seo/competitor-research.md.
- Added a page-overlap audit with one primary URL recommendation per intent; see seo/cannibalization-review.md. This uses page content, not Search Console query/page performance data.
- Documented current technical issues and approvals needed. No sitemap/domain, CMS branch, Worker, canonical, deployment, media or chatbot implementation changes are included.

## Verification

- `npm ci`: **Passed** (283 packages installed). npm displayed a deprecation warning for `tsconfck@3.1.6` and install-script approval notices for esbuild/sharp packages.
- `npm run build`: **Passed** on the latest clean rerun, Astro generated 30 pages. Draft service pages are intentionally excluded. The earlier duplicate-ID warnings for the five drafts did not recur; source IDs were checked as unique and no schema/routing change was needed.
- `npm run verify:dist`: **Passed**, 32 HTML pages and 336 local asset/URL references checked under `/faizan-ai-works`.
- `npm run check:seo`: **Passed**, 32 pages checked, one noindex placeholder, no findings from the current script.
- Lighthouse: **Unverified**; the local Lighthouse CLI/package is not available. No score is claimed.
- Search volume/CPC/competition: **Not retrieved**. Google Ads metrics depend on account, date, location and network settings; paid competition is not organic difficulty.
- Search Console sitemap fetch: **Failing / unresolved**. Checked in the personal Faizan AI Works 01 account on 5 Dec 2026: the index sitemap was last read on 5 Dec, but its detail says “Sitemap could not be read”; the child and older sitemap submissions still show “Couldn't fetch.” The index and child URLs open publicly as XML, but this alone does not prove Google can fetch/parse them. Exact Google-side cause is not proven; no Search Console changes or production sitemap changes were made.
- Browser QA of the four hero videos, live chatbot and interactive service cards: **Not performed in this code-only verification**. The changed pages are content/metadata; no media or chatbot implementation was changed.

## Items needing owner action

1. The site is a GitHub Pages project URL. Its generated robots file is under `/faizan-ai-works/robots.txt`, while the host-root `/robots.txt` returns 404. Decide whether to move to a custom domain or a user-site root before changing canonicals or robots deployment.
2. CMS still targets `final-website-media-integration`, while production deploys from `website-updated-2026-12-03`. Approve a CMS branch change only after confirming the intended editing workflow.
3. Contact form `inquiryEndpoint` is blank. Configure and test the Cloudflare inquiry Worker and its endpoint before advertising form submission as working.
4. Chatbot Worker prompt/coverage improvements are suggestions only. Current chatbot source and deployment were not modified.
5. Confirm that any portfolio entries with `sample-` slugs are real work before proposing URL changes or redirects.
6. Review all five draft service pages, verify capacity/platform/language/integration and rights details, and approve each page before publishing.
7. Approve the first three proposed blog topics before drafting.
8. Revisit Google Search Console after processing: check sitemap status/Last read, URL inspection of representative pages, indexing exclusions, and manual actions.

## Rank and traffic expectations

SEO work cannot guarantee top rankings, a fixed number of impressions, clicks or a one-day result. Search performance depends on the query, competition, location, site history, crawl/indexing, useful proof, links and user behavior. Measure Search Console clicks/impressions and qualified inquiries over time rather than treating metadata changes as an immediate ranking outcome.
