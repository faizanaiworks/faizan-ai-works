# Upgrade notes (v2): Faizan AI Works

Work this on the `dev` branch only. Nothing here touches `main`, the live site, the Cloudflare Worker or Search Console.

## Changed
- Light theme (white, electric blue, cyan, black text, faint pastel blends): `src/styles/global.css`
- Your two supplied images shown unaltered: logo banner at the very top (`BrandTop.astro`), "Product Advertising by Faizan AI Works" at the very end (`BrandEnd.astro`). Files in `public/brand/`.
- Hero: 3D editing suite (depth layers, slow drift, pointer tilt on desktop, floating orbs). Black timeline strip with moving red line kept black. Pause button kept; reduced-motion respected.
- Email: one source, `src/data/settings.json`. Old address no longer appears anywhere in the project.
- New services: Professional Video Editing, Real Estate Video, Doctor and Healthcare Video (`src/content/services/`), a home-page industries section, and the "other businesses" list.
- Social Media section (`Social.astro`), main brand first, other channels separate, new tab, phone/WhatsApp/email included.
- Chatbot: same Worker URL and same request/response. Added mic (speech recognition), spoken replies (speech synthesis), English/Urdu voice selector, and fallbacks. Frontend only, in `Base.astro`.
- QR menu: 7 items, each with picture, name, price, description. Data in `src/data/menu.json`, pictures in `public/menu/`. Editable in the CMS ("QR menu").
- CMS: new service options, QR menu, social channels, email/phone fields.
- SEO: new home and services titles/descriptions, organization logo, unique copy and FAQs on the three new pages.

## Not done / not verified (please read)
- See TEST-REPORT.md for exactly what was and was not tested.
- Voice input/output, mobile layout, 3D animation smoothness and the admin panel are untested.
- Menu pictures are drawn illustrations, not photos, and I could not view them here. The original seven menu items were not in the zip: I used burger, shawarma, coffee plus four of my own. Prices are samples.
- YouTube links for Cargo Surge, Oil Rig Live and Safari Twist are search links, not verified channels. Kept as given, labelled "YouTube search".
- `workers/chatbot-worker.js` differs from `chatbot-worker.ORIGINAL-backup.js`. I did not touch either. Do not redeploy the Worker.
