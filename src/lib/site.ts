import { getCollection, type CollectionEntry } from 'astro:content';
import settings from '../data/settings.json';

export { settings };
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Internal URL with base path: u('/blog/') */
export function u(p = '/'): string {
  if (/^(https?:|mailto:|tel:|#)/.test(p)) return p;
  return BASE + (p.startsWith('/') ? p : '/' + p);
}

/** CMS-uploaded asset ("/uploads/x.webp") -> URL with base. Absolute URLs pass through. */
export function asset(p?: string): string | undefined {
  if (!p) return undefined;
  if (/^(https?:)?\/\//.test(p)) return p;
  return BASE + (p.startsWith('/') ? p : '/' + p);
}

export const abs = (p: string) => new URL(u(p), import.meta.env.SITE).toString();

export const waLink = (text: string) =>
  `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(text)}`;

const live = (d: { status: string; publishDate?: Date }) =>
  d.status !== 'draft' && (!d.publishDate || d.publishDate.getTime() <= Date.now());

export async function getPosts() {
  const all = await getCollection('blog', ({ data }) => live(data));
  return all.sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime());
}
export async function getProjects() {
  const all = await getCollection('projects', ({ data }) => live(data));
  return all.sort((a, b) => Number(b.data.featured) - Number(a.data.featured));
}
export async function getServices() {
  const all = await getCollection('services', ({ data }) => data.status !== 'draft');
  return all.sort((a, b) => a.data.order - b.data.order);
}
export async function getTestimonials() {
  return getCollection('testimonials', ({ data }) => data.status === 'published' && data.verified);
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function relatedPosts(current: CollectionEntry<'blog'>, all: CollectionEntry<'blog'>[], n = 3) {
  return all
    .filter((p) => p.id !== current.id)
    .map((p) => ({
      p,
      score:
        (p.data.category === current.data.category ? 2 : 0) +
        p.data.tags.filter((t) => current.data.tags.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score || b.p.data.publishDate.getTime() - a.p.data.publishDate.getTime())
    .slice(0, n)
    .map((x) => x.p);
}
