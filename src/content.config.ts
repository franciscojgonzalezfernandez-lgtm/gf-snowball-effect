import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { serviceIds } from './lib/lead/schema';
import { insightCategories } from './i18n/insights';

/**
 * Insights articles: one MDX file per locale at src/content/blog/{locale}/{localized-slug}.mdx.
 * Translations of the same article share `key` (drives hreflang, the cover image and related posts).
 * Not every article needs every locale: missing translations simply emit no hreflang for that locale.
 */
const blog = defineCollection({
  loader: glob({ pattern: '*/*.mdx', base: './src/content/blog' }),
  schema: z.object({
    key: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().max(70),
    /** Meta description: 110 to 160 characters so it is not truncated in results. */
    description: z.string().min(110).max(160),
    category: z.enum(insightCategories),
    /** Services the article supports: drives the CTA, internal links and related reading on service pages. */
    services: z.array(z.enum(serviceIds)).min(1),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    /** Answer-first summary (40 to 60 words) shown before the body: the passage AI answers quote. */
    answer: z.string().refine((s) => {
      const words = s.trim().split(/\s+/).length;
      return words >= 38 && words <= 62;
    }, 'answer should be 40 to 60 words'),
    takeaways: z.array(z.string()).min(3).max(6),
    coverAlt: z.string().min(20),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).min(3),
    sources: z.array(z.object({ title: z.string(), publisher: z.string(), url: z.url() })).default([]),
    /** Tie-breaker for articles published the same day: higher comes first (and becomes the featured card). */
    priority: z.number().int().default(0),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
