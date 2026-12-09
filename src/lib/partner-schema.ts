import { z } from 'astro/zod';
const text = z.string().trim().min(1);
export const partnerSchema = z
  .object({
    name: text,
    tier: z.enum(['partner', 'platinum', 'gold', 'silver', 'supporter']),
    website: z.string().url(),
    logo: z.string().startsWith('/assets/images/partners/').optional(),
    logoAlt: text.optional(),
    logoWidth: z.number().int().positive().optional(),
    logoHeight: z.number().int().positive().optional(),
    state: z.enum(['draft', 'scheduled', 'published']),
    order: z.number().int().default(100),
    expected: text.optional(),
    nextAction: z.object({ label: text, href: text }).optional(),
  })
  .superRefine((value, context) => {
    if (value.logo && (!value.logoAlt || !value.logoWidth || !value.logoHeight))
      context.addIssue({
        code: 'custom',
        message: 'Partner logos require alt text, width, and height.',
      });
    if (!value.logo && (value.logoAlt || value.logoWidth || value.logoHeight))
      context.addIssue({
        code: 'custom',
        message: 'Partner logo metadata requires a logo.',
      });
    if (value.state === 'scheduled' && (!value.expected || !value.nextAction))
      context.addIssue({
        code: 'custom',
        message: 'Scheduled partners require expected and nextAction.',
      });
  });
