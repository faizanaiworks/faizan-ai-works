// Usage: npm run build && npm run check:seo
// SEO checks for built HTML pages.
// Cross-platform support: Windows, Linux and macOS.

import fs from 'node:fs';
import path from 'node:path';

const dist = 'dist';

const base = (
  process.env.BASE_PATH ??
  (process.env.CF_PAGES === '1' ? '/' : '/faizan-ai-works')
).replace(/\/$/, '');

const files = [];

// Collect all generated HTML files
(function walk(directory) {
  for (const file of fs.readdirSync(directory)) {
    const fullPath = path.join(directory, file);

    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.html')) {
      files.push(fullPath);
    }
  }
})(dist);

// SEO tracking
const titles = new Map();
const descs = new Map();
const problems = [];

let noindex = 0;
let skippedAdmin = 0;
let skippedRedirects = 0;

// Normalize paths for Windows, Linux and macOS
function normalizeRelativePath(filePath) {
  return '/' + path.relative(dist, filePath).split(path.sep).join('/');
}

// Check internal files and assets
const exists = (href) => {
  let p = href.split('#')[0].split('?')[0];

  try {
    p = decodeURIComponent(p);
  } catch {
    // Keep original path if URL decoding fails
  }

  if (!p.startsWith(base + '/') && p !== base) {
    return true;
  }

  p = p.slice(base.length) || '/';

  const target = path.join(dist, p);

  if (fs.existsSync(target)) {
    const stat = fs.statSync(target);

    if (stat.isFile()) return true;

    if (
      stat.isDirectory() &&
      fs.existsSync(path.join(target, 'index.html'))
    ) {
      return true;
    }
  }

  return fs.existsSync(target + '.html');
};

// Inspect every generated HTML page
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');

  // IMPORTANT: Normalize path before checking admin route.
  const rel = normalizeRelativePath(file);

  // Skip CMS admin pages.
  if (rel.startsWith('/admin/')) {
    skippedAdmin++;
    continue;
  }

  // Skip redirect stub pages.
  if (/http-equiv="refresh"/i.test(html)) {
    skippedRedirects++;
    continue;
  }

  const title =
    (html.match(/<title>(.*?)<\/title>/is) || [])[1];

  const desc =
    (html.match(/<meta name="description" content="(.*?)"/is) || [])[1];

  const robots =
    (html.match(/<meta name="robots" content="(.*?)"/i) || [])[1] || '';

  const isNoindex = robots.toLowerCase().includes('noindex');

  if (isNoindex) {
    noindex++;
  }

  // Required SEO metadata
  if (!title) {
    problems.push(`${rel}: missing title`);
  }

  if (!desc) {
    problems.push(`${rel}: missing description`);
  }

  // Canonical URL
  if (!/<link rel="canonical" href="https?:\/\//i.test(html)) {
    problems.push(`${rel}: missing canonical`);
  }

  // Exactly one H1
  if ((html.match(/<h1[ >]/gi) || []).length !== 1) {
    problems.push(`${rel}: expected exactly one h1`);
  }

  // Title length
  if (title && title.length > 70) {
    problems.push(
      `${rel}: title is ${title.length} chars (aim for under 65)`
    );
  }

  // Description length
  if (desc && desc.length > 170) {
    problems.push(
      `${rel}: description is ${desc.length} chars`
    );
  }

  // Duplicate title and description checks
  if (!isNoindex) {
    if (title) {
      if (titles.has(title)) {
        problems.push(
          `${rel}: duplicate title with ${titles.get(title)}`
        );
      }

      titles.set(title, rel);
    }

    if (desc) {
      if (descs.has(desc)) {
        problems.push(
          `${rel}: duplicate description with ${descs.get(desc)}`
        );
      }

      descs.set(desc, rel);
    }
  }

  // Validate JSON-LD
  for (const match of html.matchAll(
    /<script type="application\/ld\+json">(.*?)<\/script>/gs
  )) {
    try {
      JSON.parse(match[1]);
    } catch {
      problems.push(`${rel}: invalid JSON-LD`);
    }
  }

  // Check internal links and assets
  for (const match of html.matchAll(
    /(?:href|src)="(\/[^"]*)"/g
  )) {
    const href = match[1];

    if (!href.startsWith('//') && !exists(href)) {
      problems.push(
        `${rel}: broken link/asset ${href}`
      );
    }
  }

  // Check missing image alt attributes
  for (const match of html.matchAll(
    /<img(?![^>]*\balt=)[^>]*>/gi
  )) {
    problems.push(`${rel}: image without alt`);
  }
}

// Final report
console.log('\n========== SEO AUDIT REPORT ==========\n');

console.log(`${files.length} total HTML files found.`);
console.log(`${skippedAdmin} admin pages skipped.`);
console.log(`${skippedRedirects} redirect pages skipped.`);
console.log(`${noindex} noindex pages found.`);

if (problems.length > 0) {
  console.log('\nProblems Found:\n');

  problems.forEach((problem) => {
    console.log(' - ' + problem);
  });

  console.log('\n======================================');
  console.log(`SEO AUDIT FAILED: ${problems.length} issue(s).`);

  process.exit(1);
}

console.log('\nNo SEO problems found.');
console.log('SEO AUDIT PASSED.');
console.log('\n======================================');
