import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Case studies: one YAML file per project in src/content/portfolio/.
 * The file name is the URL slug (/portfolios/<slug>); `order` sets the
 * position in the carousel (001, 002…).
 */
const projects = defineCollection({
  loader: glob({ pattern: '[!_]*.yaml', base: './src/content/portfolio' }),
  schema: ({ image }) => {
    /**
     * A still image, or a video with a local poster still. The video is a
     * remote URL or a root-relative path to a file in public/ (/videos/…).
     */
    const media = z.object({
      image: image(),
      video: z.union([z.url(), z.string().regex(/^\/(?!\/)\S+$/)]).optional(),
      /**
       * Hex colour of the video's own background. When set, the case-study
       * page shows the media uncropped (object-contain) on this colour so the
       * letterbox bands blend in; the home carousel keeps cropping.
       */
      background: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .optional(),
      /** Line under the image on the case-study page: bold title · detail. */
      caption: z.object({ title: z.string(), text: z.string() }).optional(),
    });
    const link = z.object({ label: z.string(), href: z.string() });
    return z.object({
      order: z.number().int(),
      title: z.string(),
      category: z.string(),
      client: z.string(),
      year: z.number().int(),
      role: z.string(),
      description: z.string(),
      /** One-line summary for compact cards (home on mobile). Falls back to description. */
      summary: z.string().optional(),
      /**
       * Page text, one string per paragraph: the first goes above the cover, the
       * rest below it. Falls back to description, which is also the SEO description.
       */
      body: z.array(z.string()).min(1).optional(),
      /** Lead visual: shown in the carousel and at the top of the case study. */
      cover: media,
      /** Vertical version (320:460) for the carousel cards. Falls back to cover. */
      thumbnail: media.optional(),
      gallery: z.array(media).default([]),

      /*
       * Optional case-study sections (see src/pages/portfolios/[slug].astro).
       * When `story` is set it replaces the long description on the page.
       */
      /** Case-study h1 (defaults to `title`), with a smaller grey line under it. */
      heading: z.string().optional(),
      subtitle: z.string().optional(),
      /** "Del problema a la solución": problem → solution cards. */
      story: z
        .object({
          eyebrow: z.string(),
          title: z.string(),
          text: z.string(),
          items: z
            .array(
              z.object({
                problem: z.string(),
                title: z.string(),
                text: z.string(),
                /** Module that solved it, e.g. "CRM · IA". */
                tag: z.string(),
              }),
            )
            .min(1),
        })
        .optional(),
      /** Laptop scrollytelling: one screen capture and caption per module. */
      modules: z
        .object({
          eyebrow: z.string().optional(),
          items: z
            .array(
              z.object({
                label: z.string(),
                title: z.string(),
                text: z.string(),
                image: image(),
              }),
            )
            .min(2),
        })
        .optional(),
      results: z
        .object({
          eyebrow: z.string(),
          title: z.string(),
          items: z.array(z.object({ value: z.string(), label: z.string() })).min(1),
        })
        .optional(),
      galleryTitle: z.string().optional(),
      /** "Tecnología" chips. */
      stack: z.object({ title: z.string(), items: z.array(z.string()).min(1) }).optional(),
      /** Closing dark card. */
      cta: z
        .object({ title: z.string(), text: z.string(), primary: link, secondary: link.optional() })
        .optional(),
    });
  },
});

/**
 * Copy for the /portfolios page sections (tools marquee, carousel heading,
 * highlight cards). Entries are keyed by section in _page.yaml.
 */
const portfolioPage = defineCollection({
  loader: file('./src/content/portfolio/_page.yaml'),
  schema: z.object({
    label: z.string().optional(),
    eyebrow: z.string().optional(),
    title: z.string().optional(),
    description: z.string().optional(),
    items: z.array(z.object({ name: z.string(), logo: z.string() })).optional(),
    cards: z.array(z.object({ title: z.string(), text: z.string() })).optional(),
  }),
});

export const portfolio = { portfolio: projects, portfolioPage };
