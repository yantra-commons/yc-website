import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * One markdown file per project in src/content/projects/.
 * Files starting with an underscore are ignored, so drafts can live beside published ones.
 * See docs/adding-a-project.md for a filled-in template.
 */
const projects = defineCollection({
  loader: glob({ pattern: ['**/*.md', '!**/_*.md'], base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        slug: z
          .string()
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, digits and dashes'),
        tagline: z.string().min(1).max(120, 'Keep the tagline to one line (120 characters)'),
        status: z.enum(['shipped', 'in-progress', 'proposed']),
        category: z.enum(['input-device', 'tooling', 'payments', 'actuator', 'other']),
        maker: z.object({
          name: z.string(),
          github: z.string().regex(/^[A-Za-z0-9-]+$/, 'GitHub username only, no URL'),
          college: z.string().optional(),
        }),
        /** A real photograph. Leave both out until one exists; the card then shows the name in type. */
        cover: image().optional(),
        coverAlt: z.string().min(1).optional(),
        gallery: z
          .array(z.object({ src: image(), alt: z.string().min(1) }))
          .default([]),
        repo: z.url(),
        /** Extra repositories, e.g. a separate hardware or app repo. */
        repos: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
        docs: z.url().optional(),
        license: z.object({
          hardware: z.string(),
          firmware: z.string(),
        }),
        bom: z
          .array(
            z.object({
              part: z.string(),
              qty: z.number().int().positive(),
              costINR: z.number().nonnegative(),
              link: z.url().optional(),
            }),
          )
          .default([]),
        buildable: z.boolean(),
        forSale: z.boolean().default(false),
        priceINR: z.number().positive().optional(),
        publishedDate: z.coerce.date(),
        featured: z.boolean().default(false),
        sponsor: z.string().optional(),
        tags: z.array(z.string()).default([]),
      })
      .refine((p) => !p.priceINR || p.forSale, {
        message: 'priceINR only makes sense when forSale is true',
        path: ['priceINR'],
      })
      .refine((p) => !p.cover || p.coverAlt, {
        message: 'Describe the cover photograph in coverAlt',
        path: ['coverAlt'],
      }),
});

export const collections = { projects };
