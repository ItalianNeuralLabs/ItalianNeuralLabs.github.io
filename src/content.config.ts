import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Posts live in src/content/blog/<lang>/<slug>.mdx where <lang> is "it" or "en".
// The same <slug> in both folders marks a translation pair (used for the
// language switcher and hreflang alternates).
const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    author: z.string().default('Italian Neural Labs'),
  }),
});

export const collections = { blog };
