/**
 * POST /api/contact — receives both contact flows.
 *
 * Accepts JSON (the enhanced client) or form-encoded bodies (no-JS fallback).
 * Form posts that accept HTML get a 303 redirect to /contacto/enviado (success)
 * or back to /contacto with an error flag, so the forms work without JS.
 */
import type { APIRoute } from 'astro';
import {
  CONTACT_FROM_EMAIL,
  CONTACT_TO_EMAIL,
  RESEND_API_KEY,
  TURNSTILE_SECRET_KEY,
} from 'astro:env/server';
import { PUBLIC_TURNSTILE_SITE_KEY } from 'astro:env/client';
import { contactSchema } from '@/lib/contact/schema';
import { checkSpam } from '@/lib/contact/spam';
import { clientIp, createRateLimiter } from '@/lib/contact/rate-limit';
import { verifyTurnstile } from '@/lib/contact/turnstile';
import { buildLeadEmail, sendViaResend } from '@/lib/contact/email';
import { createTicket } from '@/lib/contact/ticket';

export const prerender = false;

const MAX_BODY_BYTES = 32 * 1024;
/**
 * Hard cap while streaming the body (what bodySizeLimit did on the Node
 * adapter). Vercel itself accepts up to 4.5 MB, so stop reading here instead
 * of buffering an oversized upload before the MAX_BODY_BYTES check.
 */
const BODY_SIZE_LIMIT = 64 * 1024;
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

type ErrorCode =
  | 'invalid'
  | 'forbidden'
  | 'too-large'
  | 'unsupported'
  | 'rate-limited'
  | 'unavailable'
  | 'verification';

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });

function formToObject(form: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of new Set(form.keys())) {
    const values = form.getAll(key).filter((v): v is string => typeof v === 'string');
    out[key] = values[0] ?? '';
  }
  return out;
}

/** Reads the body as text, or returns null as soon as it exceeds `limit` bytes. */
async function readBody(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

/** JSON requests aren't covered by Astro's checkOrigin, so verify here too. */
function isSameOrigin(request: Request, url: URL): boolean {
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return false;
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin' && site !== 'none') return false;
  return true;
}

export const POST: APIRoute = async ({ request, url, clientAddress, redirect }) => {
  const contentType =
    request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() ?? '';
  const isForm =
    contentType === 'application/x-www-form-urlencoded' || contentType === 'multipart/form-data';
  const wantsHtml = isForm && (request.headers.get('accept') ?? '').includes('text/html');

  const fail = (
    code: ErrorCode,
    status: number,
    extra: Record<string, unknown> = {},
    headers: Record<string, string> = {},
  ) =>
    wantsHtml
      ? redirect(`/contacto/enviado?error=${code}`, 303)
      : json({ error: code, ...extra }, status, headers);

  if (!isSameOrigin(request, url)) return fail('forbidden', 403);
  if (!isForm && contentType !== 'application/json') return fail('unsupported', 415);

  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) return fail('too-large', 413);

  let fallbackIp: string | undefined;
  try {
    fallbackIp = clientAddress;
  } catch {
    // clientAddress throws when the adapter cannot provide it.
  }
  const ip = clientIp(request.headers, fallbackIp);
  const limited = limiter.check(ip);
  if (!limited.ok) {
    return fail('rate-limited', 429, {}, { 'Retry-After': String(limited.retryAfter) });
  }

  let raw: unknown;
  try {
    const bodyText = await readBody(request, BODY_SIZE_LIMIT);
    if (bodyText === null || new TextEncoder().encode(bodyText).byteLength > MAX_BODY_BYTES)
      return fail('too-large', 413);
    if (isForm) {
      // Body is already size-checked; re-wrap it so the platform parser handles both encodings.
      const form = await new Response(bodyText, {
        headers: { 'Content-Type': request.headers.get('content-type') ?? contentType },
      }).formData();
      raw = formToObject(form);
    } else {
      raw = JSON.parse(bodyText);
    }
  } catch {
    return fail('invalid', 400);
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? 'form')))];
    return fail('invalid', 400, { fields });
  }
  const data = parsed.data;

  // Bots get a convincing success so they don't retry; nothing is sent.
  if (checkSpam(data) !== 'ok') {
    const ticket = createTicket();
    return wantsHtml ? redirect(`/contacto/enviado?ticket=${ticket}`, 303) : json({ ticket });
  }

  if (TURNSTILE_SECRET_KEY && PUBLIC_TURNSTILE_SITE_KEY) {
    const passed = await verifyTurnstile(data['cf-turnstile-response'], TURNSTILE_SECRET_KEY, ip);
    if (!passed) return fail('verification', 400);
  }

  const ticket = createTicket();
  const mail = buildLeadEmail(data, ticket);

  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    if (import.meta.env.PROD) {
      console.error(
        '[contact] Email delivery is not configured (RESEND_API_KEY / CONTACT_TO_EMAIL / CONTACT_FROM_EMAIL).',
      );
      return fail('unavailable', 503);
    }
    console.warn(`[contact] dev: email not configured, lead ${ticket} not sent:\n${mail.text}`);
  } else {
    const sent = await sendViaResend(mail, {
      apiKey: RESEND_API_KEY,
      to: CONTACT_TO_EMAIL,
      from: CONTACT_FROM_EMAIL,
    });
    if (!sent.ok) {
      console.error(`[contact] Resend rejected lead ${ticket} (status ${sent.status}).`);
      return fail('unavailable', 502);
    }
  }

  return wantsHtml
    ? redirect(`/contacto/enviado?ticket=${ticket}&flow=${data.flow}`, 303)
    : json({ ticket });
};

export const ALL: APIRoute = () => json({ error: 'method-not-allowed' }, 405, { Allow: 'POST' });
