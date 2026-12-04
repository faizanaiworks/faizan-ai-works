// Usage: npm run build && npm run verify:dist
// Checks the BUILT site the way a browser would load it from the deployment root:
// every stylesheet, script, image, icon and font reference in dist must exist as a file, and
// every root-relative URL must start with the site's base path. Exits 1 on any 404-to-be.
import fs from 'node:fs';
import path from 'node:path';
const dist = process.env.DIST || 'dist';
const base = (process.env.BASE_PATH ?? (process.env.CF_PAGES === '1' ? '/' : '/faizan-ai-works')).replace(/\/$/, '');
if (!fs.existsSync(dist)) { console.error(`No ${dist}/ folder. Run npm run build first.`); process.exit(1); }
const htmls = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && htmls.push(p); } })(dist);
const problems = []; let refs = 0, css = 0;
const fileFor = (url) => {
  let p = url.split('#')[0].split('?')[0];
  try { p = decodeURI(p); } catch {}
  if (base && !(p === base || p.startsWith(base + '/'))) return null;
  p = p.slice(base.length) || '/';
  const t = path.join(dist, p);
  if (fs.existsSync(t) && fs.statSync(t).isFile()) return t;
  if (fs.existsSync(path.join(t, 'index.html'))) return path.join(t, 'index.html');
  return false;
};
for (const f of htmls) {
  const h = fs.readFileSync(f, 'utf8'); const rel = `/${path.relative(dist, f).replace(/\\/g, '/')}`;
  if (rel.startsWith('/admin/')) continue; // CMS shell is published separately from the Astro design.
  if (/^\/google[^/]*\.html$/i.test(rel)) continue; // Search Console verification token, not a styled page
  let sheets = 0;
  for (const m of h.matchAll(/<(link|script|img|source|video|audio)\b[^>]*>/gi)) {
    const tag = m[0];
    const isCss = /rel="stylesheet"/i.test(tag) && /href="[^"]+\.css/i.test(tag);
    for (const a of tag.matchAll(/\b(?:href|src|poster)="([^"]+)"/gi)) {
      const u = a[1];
      if (!u.startsWith('/') || u.startsWith('//')) continue; // external, mailto:, #, data: are fine
      if (/<link[^>]+rel="(canonical|alternate|sitemap|me)"/i.test(tag) && !/href="\/[^/]/.test(a[0])) continue;
      refs++;
      const r = fileFor(u);
      if (r === null) problems.push(`${rel}: ${u} is outside the base path "${base || '/'}" (will 404)`);
      else if (r === false) problems.push(`${rel}: ${u} does not exist in ${dist}/ (will 404)`);
      else if (isCss && a[0].startsWith('href')) { sheets++; css++; if (fs.statSync(r).size < 500) problems.push(`${rel}: stylesheet ${u} is suspiciously small`); }
    }
  }
  if (!rel.startsWith('/admin/') && sheets === 0 && !/http-equiv="refresh"/.test(h)) problems.push(`${rel}: no stylesheet linked, page would render unstyled`);
}
console.log(`${htmls.length} pages, ${refs} local asset/URL references, ${css} stylesheet links checked against ${dist}/ with base "${base || '/'}".`);
if (problems.length) { console.log('\nProblems:\n' + [...new Set(problems)].slice(0, 60).map((p) => ' - ' + p).join('\n')); process.exit(1); }
console.log('OK: every referenced file exists under the base path.');
