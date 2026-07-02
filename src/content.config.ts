import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * projects — case-study PROSE (MDX). Structured system metadata lives in
 * src/data/systems.ts (single source, shared with the terminal); each entry
 * here links to a system by slug (defaults to the file id) and carries the
 * long-form body: Problem → Approach → Built → Hard parts → Outcome → Links.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    system: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

/** blog — technical logs (MDX). */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, blog };
