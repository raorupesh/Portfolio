import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const accents = ['blue', 'orange', 'green', 'red', 'amber', 'violet', 'teal', 'pink'] as const;

const metric = z.object({ value: z.string(), label: z.string() });

/** Case studies. One MDX file per project; the body is the write-up with its interactive demo. */
const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      subtitle: z.string(),
      summary: z.string().max(200),
      category: z.string(),
      accent: z.enum(accents),
      order: z.number().int().positive(),
      social: image(),
      stack: z.array(z.string()).min(1),
      highlight: metric,
      metrics: z
        .array(metric.extend({ note: z.string().optional() }))
        .min(2)
        .max(4),
      links: z.object({
        source: z.url(),
        writeup: z.string().optional(),
        license: z.string().optional(),
      }),
    }),
});

/** Smaller projects shown as a compact list linking to GitHub. */
const repos = defineCollection({
  loader: file('src/content/repos.yaml'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    stack: z.array(z.string()).min(1),
    url: z.url(),
    order: z.number().int().positive(),
  }),
});

const experience = defineCollection({
  loader: file('src/content/experience.yaml'),
  schema: z.object({
    /** Most recent first; earlier titles render as "Promoted from …". */
    roles: z.array(z.string()).min(1),
    company: z.string(),
    location: z.string(),
    start: z.string(),
    end: z.string(),
    /** One line each; wrap the phrase that matters in **double asterisks**. */
    highlights: z.array(z.string()).min(1).max(4),
    order: z.number().int().positive(),
  }),
});

const education = defineCollection({
  loader: file('src/content/education.yaml'),
  schema: z.object({
    degree: z.string(),
    school: z.string(),
    end: z.string(),
    honors: z.array(z.string()),
    order: z.number().int().positive(),
  }),
});

const publications = defineCollection({
  loader: file('src/content/publications.yaml'),
  schema: z.object({
    title: z.string(),
    venue: z.string(),
    date: z.string(),
    url: z.url(),
  }),
});

const testimonials = defineCollection({
  loader: file('src/content/testimonials.yaml'),
  schema: z.object({
    quote: z.string(),
    name: z.string(),
    role: z.string(),
    /** 1 is featured as the large pull quote. */
    order: z.number().int().positive(),
  }),
});

const skills = defineCollection({
  loader: file('src/content/skills.yaml'),
  schema: z.object({
    group: z.string(),
    items: z.array(z.string()).min(1),
    order: z.number().int().positive(),
  }),
});

export const collections = { projects, repos, experience, education, publications, testimonials, skills };
