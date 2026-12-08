import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { catalog } from './catalog.mjs';
import './lib/site-data.mjs';

const experiences = defineCollection({
  loader: () => catalog.map((entry, order) => ({ ...entry, order })),
  schema: z.object({
    title: z.string().min(1),
    kind: z.enum(['course', 'tool']),
    playground: z.boolean().optional(),
    category: z.string().min(1),
    description: z.string().min(1),
    meta: z.string().min(1),
    theme: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    order: z.number().int().nonnegative(),
  }),
});

export const collections = { experiences };
