import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';

// Where the site is served decides the base path:
//   GitHub Pages project site  -> https://faizanaiworks.github.io/faizan-ai-works/  (base "/faizan-ai-works")
//   Cloudflare Pages (any branch preview or production) -> served from the domain ROOT (base "/")
// Cloudflare sets CF_PAGES=1 during its builds, so no dashboard variables are needed any more.
// SITE_URL and BASE_PATH, if set, always win (the GitHub workflow sets both explicitly).
const onCloudflarePages = process.env.CF_PAGES === '1';
const site = process.env.SITE_URL || (onCloudflarePages && process.env.CF_PAGES_URL) || 'https://faizanaiworks.github.io';
const base = process.env.BASE_PATH || (onCloudflarePages ? '/' : '/faizan-ai-works');

// Placeholder projects are noindex, so they are kept out of the sitemap.
const placeholderSlugs = new Set();
const projDir = path.resolve('src/content/projects');
if (fs.existsSync(projDir)) {
  for (const f of fs.readdirSync(projDir).filter((f) => f.endsWith('.md'))) {
    if (/^placeholder:\s*true/m.test(fs.readFileSync(path.join(projDir, f), 'utf8'))) {
      placeholderSlugs.add(f.replace(/\.md$/, ''));
    }
  }
}

// Redirects for renamed URLs: add entries to src/data/redirects.json  { "/old/": "/new/" }
const redirects = JSON.parse(fs.readFileSync('src/data/redirects.json', 'utf8'));

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  redirects,
  integrations: [
    sitemap({
      filter: (page) => {
        if (/\/(admin|404|thanks)\//.test(page)) return false;
        for (const s of placeholderSlugs) {
          if (page.includes(`/portfolio/${s}/`) || page.includes(`/case-studies/${s}/`)) return false;
        }
        return true;
      },
    }),
  ],
});
