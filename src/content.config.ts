import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { conference } from './data/conference';
import {
  isMeaningfulText,
  isValidAoEDeadline,
  isValidEditionYear,
  isValidReferenceYear,
} from './lib/content-validation';
import { partnerSchema } from './lib/partner-schema';

const state = z.enum(['draft', 'scheduled', 'published']);
const meaningful = z
  .string()
  .refine(isMeaningfulText, 'Value must not be blank.');
const nextAction = z.object({ label: meaningful, href: meaningful });
const base = z
  .object({
    title: z.string(),
    summary: z.string(),
    state,
    expected: meaningful.optional(),
    nextAction: nextAction.optional(),
    order: z.number().default(100),
  })
  .superRefine((value, context) => {
    if (value.state === 'scheduled' && (!value.expected || !value.nextAction)) {
      context.addIssue({
        code: 'custom',
        message: 'Scheduled content requires expected and nextAction.',
      });
    }
  });

const deadline = z
  .object({
    id: z.string(),
    label: z.string(),
    at: z
      .string()
      .refine(
        isValidAoEDeadline,
        'Deadline must be an exact 23:59 AoE timestamp (YYYY-MM-DDT23:59:00-12:00).',
      ),
    kind: z.enum(['submission', 'notification', 'revision', 'camera-ready']),
    status: z.enum(['published', 'reference']),
    referenceYear: z
      .number()
      .refine(
        isValidReferenceYear,
        'Reference year must be an integer conference year.',
      )
      .optional(),
  })
  .superRefine((value, context) => {
    if (value.status === 'reference' && !value.referenceYear) {
      context.addIssue({
        code: 'custom',
        message: 'Reference deadlines require referenceYear.',
      });
    }
    if (value.status === 'published' && value.referenceYear) {
      context.addIssue({
        code: 'custom',
        message: 'Published deadlines must not declare referenceYear.',
      });
    }
  });

const callFields = z
  .object({
    track: z.string(),
    submissionUrl: z.string().url().optional(),
    deadlines: z.array(deadline),
  })
  .superRefine((value, context) => {
    const ids = value.deadlines.map((item) => item.id);
    if (new Set(ids).size !== ids.length)
      context.addIssue({
        code: 'custom',
        message: 'Deadline IDs must be unique within a call.',
      });
  });

const trackFields = z
  .object({
    shortTitle: z.string(),
    call: z.string(),
    contributionType: z.string(),
    reviewModel: z.string(),
    limit: z.string().optional(),
    accent: z.string(),
    /** `track` = official call for papers; `award` = awards & nominations. */
    category: z.enum(['track', 'award']).default('track'),
    editionStatus: z.enum(['current', 'reference']),
    editionYear: z.number().int(),
  })
  .superRefine((value, context) => {
    if (
      !isValidEditionYear(
        value.editionStatus,
        value.editionYear,
        conference.year,
      )
    ) {
      context.addIssue({
        code: 'custom',
        message:
          'Current tracks must use the configured conference year; reference tracks must use an earlier year.',
      });
    }
  });

export const collections = {
  tracks: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/tracks' }),
    schema: base.and(trackFields),
  }),
  calls: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/calls' }),
    schema: base.and(callFields),
  }),
  guidelines: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guidelines' }),
    schema: base.and(
      z.object({
        audience: z.enum(['authors', 'reviewers']),
        owners: z.array(z.string()),
        appliesTo: z.array(z.string()),
        lastReviewed: z.coerce.date(),
      }),
    ),
  }),
  news: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
    schema: base.and(
      z.object({
        publishedAt: z.coerce.date(),
        featured: z.boolean().default(false),
      }),
    ),
  }),
  pages: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
    schema: base,
  }),
  events: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
    schema: base.and(
      z.object({
        type: z.enum(['workshop', 'colocated']),
        date: z.coerce.date().optional(),
        website: z.string().url().optional(),
      }),
    ),
  }),
  people: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/people' }),
    schema: z.object({
      name: z.string(),
      role: z.string(),
      affiliation: z.string(),
      state,
      order: z.number().default(100),
    }),
  }),
  sessions: defineCollection({
    loader: glob({
      pattern: '**/*.md',
      base: './src/content/program/sessions',
    }),
    schema: base.and(
      z.object({
        start: z.string(),
        end: z.string(),
        room: z.string(),
        kind: z.string(),
        contributions: z.array(z.string()).default([]),
      }),
    ),
  }),
  contributions: defineCollection({
    loader: glob({
      pattern: '**/*.md',
      base: './src/content/program/contributions',
    }),
    schema: z.object({
      title: z.string(),
      authors: z.array(z.string()),
      kind: z.string(),
      summary: z.string(),
    }),
  }),
  partners: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/partners' }),
    schema: partnerSchema,
  }),
};
