/** Short human-readable reference, e.g. QK-7K3QF2. No ambiguous 0/O/1/I. */
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function createTicket(prefix = 'QK', length = 6): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let id = '';
  for (const b of bytes) id += ALPHABET[b % ALPHABET.length];
  return `${prefix}-${id}`;
}

export const TICKET_PATTERN = /^QK-[2-9A-HJ-NP-Z]{6}$/;
