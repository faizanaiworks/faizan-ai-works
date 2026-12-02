
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const status = z.enum(['draft', 'scheduled', 'published']).default('published');

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(170),
    seoTitle: z.string().optional(),
    focusKeyword: z.string().optional(),
    status,
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('Faizan Ali'),
    category: z.string().default('Insights'),
    tags: z.array(z.string()).default([]),
    featuredImage: z.string().optional(),
    imageAlt: z.string().optional(),
    ogImage: z.string().optional(),

    // Optional video and poster for Insights articles
    video: z.object({
      url: z.string().optional(),
      poster: z.string().optional(),
      posterAlt: z.string().optional(),
      format: z.enum(['16:9', '9:16', '1:1']).default('16:9'),
    }).optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    description: z.string().max(170),
    seoTitle: z.string().optional(),
    status,
    publishDate: z.coerce.date().default(new Date('2026-01-01')),
    placeholder: z.boolean().default(false),
    featured: z.boolean().default(false),
    caseStudy: z.boolean().default(false),
    service: z.string(),

    // Portfolio category
    // Separates Social Media Posts, Product Mockups and Video Projects.
    category: z.enum([
      'social-media-posts',
      'product-mockups',
      'video-projects',
    ]).default('video-projects'),

    industry: z.string().default('General'),
    format: z.enum(['9:16', '16:9', '1:1']).default('16:9'),
    year: z.number().optional(),
    poster: z.string().optional(),
    posterAlt: z.string().optional(),
    variant: z.number().default(1),
    video: z
      .object({
        url: z.string().optional(),
        embedUrl: z.string().optional(),
        durationISO: z.string().optional(),
        uploadDate: z.coerce.date().optional(),
        captions: z.string().optional(),
      })
      .nullable()
      .optional(),
    gallery: z.array(z.object({ image: z.string(), alt: z.string() })).default([]),
    tools: z.array(z.string()).default([]),
    deliverables: z.array(z.string()).default([]),
    challenge: z.string().optional(),
    approach: z.string().optional(),
    result: z.string().optional(),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    shortTitle: z.string(),
    order: z.number(),
    status,
    seoTitle: z.string(),
    description: z.string().max(170),
    keyword: z.string(),
    tagline: z.string(),
    variant: z.number().default(1),
    format: z.enum(['9:16', '16:9', '1:1']).default('16:9'),
    forWho: z.array(z.string()).default([]),
    deliverables: z.array(z.string()).default([]),
    process: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    related: z.array(z.string()).default([]),
    gallery: z
      .array(
        z.object({
          title: z.string().optional(),
          caption: z.string().optional(),
          image: z.string().optional(),
          alt: z.string().optional(),
          video: z.string().optional(),
          embedUrl: z.string().optional(),
          poster: z.string().optional(),
          captions: z.string().optional(),
          ratio: z.enum(['16:9', '9:16', '1:1', '4:3']).optional(),
        }),
      )
      .default([]),
  }),
});

const testimonials = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/testimonials' }),
  schema: z.object({
    name: z.string(),
    role: z.string().optional(),
    company: z.string().optional(),
    quote: z.string(),
    verified: z.boolean().default(false),
    status,
  }),
});

export const collections = { blog, projects, services, testimonials };
