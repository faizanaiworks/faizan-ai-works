import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const body = `User-agent: *
Allow: /
Disallow: ${base}/admin/

Sitemap: ${new URL(`${base}/sitemap-index.xml`, site).toString()}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
