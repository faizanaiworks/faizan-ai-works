// Usage: npm run build && npm run check:seo
// Checks every built HTML page for unique titles/descriptions, one h1, canonical, valid JSON-LD, and broken internal links.
import fs from 'node:fs';
import path from 'node:path';
const dist = 'dist';
const base = (process.env.BASE_PATH ?? (process.env.CF_PAGES === '1' ? '/' : '/faizan-ai-works')).replace(/\/$/, '');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(dist);
const titles = new Map(), descs = new Map(); const problems = []; let noindex = 0;
const exists = (href) => {
  let p = href.split('#')[0].split('?')[0];
  if (!p.startsWith(base + '/') && p !== base) return true;
  p = p.slice(base.length) || '/';
  const t = path.join(dist, p);
  return fs.existsSync(t) && (fs.statSync(t).isFile() || fs.existsSync(path.join(t, 'index.html'))) || fs.existsSync(t + '.html');
};
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8'); const rel = `/${path.relative(dist, f).replace(/\\/g, '/')}`;
  if (rel.startsWith('/admin/')) continue; // CMS shell, noindex
  if (/^\/google[^/]*\.html$/i.test(rel)) continue; // Search Console verification token, not a content page
  if (/http-equiv="refresh"/.test(h)) continue; // redirect stubs
  const title = (h.match(/<title>(.*?)<\/title>/s) || [])[1];
  const desc = (h.match(/<meta name="description" content="(.*?)"/s) || [])[1];
  const robots = (h.match(/<meta name="robots" content="(.*?)"/) || [])[1] || '';
  const isNoindex = robots.includes('noindex'); if (isNoindex) noindex++;
  if (!title) problems.push(`${rel}: missing title`);
  if (!desc) problems.push(`${rel}: missing description`);
  if (!/<link rel="canonical" href="https?:\/\//.test(h)) problems.push(`${rel}: missing canonical`);
  if ((h.match(/<h1[ >]/g) || []).length !== 1) problems.push(`${rel}: expected exactly one h1`);
  if (title && title.length > 70) problems.push(`${rel}: title is ${title.length} chars (aim for under 65)`);
  if (desc && desc.length > 170) problems.push(`${rel}: description is ${desc.length} chars`);
  if (!isNoindex) { if (titles.has(title)) problems.push(`${rel}: duplicate title with ${titles.get(title)}`); titles.set(title, rel); if (descs.has(desc)) problems.push(`${rel}: duplicate description with ${descs.get(desc)}`); descs.set(desc, rel); }
  for (const m of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) { try { JSON.parse(m[1]); } catch { problems.push(`${rel}: invalid JSON-LD`); } }
  for (const m of h.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!m[1].startsWith('//') && !exists(m[1])) problems.push(`${rel}: broken link/asset ${m[1]}`);
  for (const m of h.matchAll(/<img(?![^>]*\balt=)[^>]*>/g)) problems.push(`${rel}: image without alt`);
}
console.log(`${files.length} pages checked, ${noindex} noindex (placeholders/404).`);
if (problems.length) { console.log('\nProblems:\n' + problems.map((p) => ' - ' + p).join('\n')); process.exit(1); }
console.log('No problems found.');
