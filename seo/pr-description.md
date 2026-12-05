# PR: Intent-led SEO refresh and service content review

## Summary

- Improve useful copy and search metadata on existing published service pages.
- Improve title/description templates for blog category pages.
- Add a keyword map, baseline audit, post-change report, editorial plan and off-site checklist.
- Add a qualitative competitor/SERP review and a keyword cannibalization map. Search volumes, CPC and paid competition remain unreported without a verified Google Ads export.
- Add five new service-page proposals in draft status so they do not appear in production until owner approval.

## Safety scope

- No production workflow, CMS branch, domain/canonical, sitemap/robots deployment, Cloudflare Worker, chatbot, video/media behavior, design system, dependencies or existing media files are changed.
- No merge or deployment is included.
- Draft pages require owner review of actual capability, pricing, channels, integrations, rights and operational details before publication.

## Verification

- `npm ci` — passed (npm emitted package deprecation/install-script notices).
- `npm run build` — passed; 30 generated pages.
- `npm run verify:dist` — passed; 32 HTML pages and 336 local references.
- `npm run check:seo` — passed; 32 checked, one noindex placeholder, no findings.
- Lighthouse and browser interaction QA — unverified/not run.
- Latest clean build rerun has no duplicate collection-ID warnings; all five draft service pages remain excluded.
- GSC sitemap fetch — failing; GSC reports “Sitemap could not be read” after a read attempt on 5 Dec 2026. Do not treat public XML visibility or resubmission as proof of recovery.

See `seo/audit-before.md`, `seo/after-report.md`, `seo/keyword-map.csv`, `seo/competitor-research.md`, `seo/cannibalization-review.md`, `seo/content-plan.md`, and `seo/off-site-checklist.md` for detail.
