/**
 * Server-side validation for the two contact flows. Every string is
 * cleaned (control chars stripped, trimmed) before length checks run.
 */
import { z } from 'astro/zod';
import { cleanText } from './sanitize';

const line = (max: number) =>
  z
    .string()
    .transform((v) => cleanText(v))
    .pipe(z.string().max(max));
const text = (max: number) =>
  z
    .string()
    .transform((v) => cleanText(v, { multiline: true }))
    .pipe(z.string().max(max));
const required = (max: number) => line(max).pipe(z.string().min(1));
const email = line(254).pipe(z.email());

/** Fields shared by every flow for spam protection; checked separately. */
const antiSpam = {
  website: z.string().max(200).optional(),
  _t: z.coerce.number().int().nonnegative().optional(),
  'cf-turnstile-response': z.string().max(2048).optional(),
};

/** Step 1 of the diagnosis form: ids submitted, labels shown in the lead email. */
export const PROJECT_AREAS = ['processes', 'software', 'web', 'unknown'] as const;
export const AREA_LABELS: Record<(typeof PROJECT_AREAS)[number], string> = {
  processes: 'Procesos y automatización',
  software: 'Software a medida',
  web: 'Web',
  unknown: 'Todavía no lo sé',
};
/** Step 2 of the diagnosis form: company size. */
export const EMPLOYEE_RANGES = ['1–10', '11–50', '51–200', 'Más de 200'] as const;

/** "Solicitar diagnóstico": 4-step form. */
const project = z.object({
  flow: z.literal('project'),
  area: z.enum(PROJECT_AREAS),
  sector: line(120).optional().default(''),
  employees: z.enum(EMPLOYEE_RANGES),
  goals: text(2000).pipe(z.string().min(1)),
  name: required(100),
  email,
  company: required(120),
  phone: line(40).optional().default(''),
  ...antiSpam,
});

/** "Escribirnos": direct message. */
const message = z.object({
  flow: z.literal('message'),
  name: required(100),
  email,
  company: required(120),
  message: text(5000).pipe(z.string().min(1)),
  ...antiSpam,
});

export const contactSchema = z.discriminatedUnion('flow', [project, message]);
export type ContactInput = z.input<typeof contactSchema>;
export type ContactSubmission = z.output<typeof contactSchema>;
export type ContactFlow = ContactSubmission['flow'];
