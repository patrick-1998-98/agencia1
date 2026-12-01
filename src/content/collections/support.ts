import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const sectionHeader = z.object({
  eyebrow: z.string(),
  title: z.string(),
  description: z.string(),
});

/**
 * FAQ sets (one YAML file per set): the /faq page list and the contact
 * page "Quick answers". Each group renders as its own accordion.
 */
const faqs = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/faq' }),
  schema: z.object({
    section: sectionHeader,
    groups: z.array(
      z.object({
        title: z.string(),
        items: z.array(z.object({ question: z.string(), answer: z.string() })).min(1),
      }),
    ),
  }),
});

/** Copy and options for the contact page forms and the studio card. */
const contact = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/contact' }),
  schema: z.object({
    section: sectionHeader,
    tabs: z.array(
      z.object({
        id: z.enum(['project', 'message']),
        label: z.string(),
        shortLabel: z.string(),
      }),
    ),
    project: z.object({
      /** Step 1 options; ids must match PROJECT_AREAS in src/lib/contact/schema.ts. */
      areas: z.array(z.object({ id: z.string(), title: z.string() })),
      /** Step 2 options; values must match EMPLOYEE_RANGES in src/lib/contact/schema.ts. */
      employees: z.array(z.string()),
    }),
    /** Email, phone, hours and location come from src/data/site.ts. */
    studio: z.object({ title: z.string() }),
  }),
});

export const support = { faqs, contact };
