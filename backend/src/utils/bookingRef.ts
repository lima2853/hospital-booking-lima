import crypto from 'node:crypto';

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Generates an unpredictable, human-readable booking reference.
 * Format: MED-YYYY-XXXXXX (e.g., MED-2026-A7K92X)
 */
export function generateBookingReference(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `MED-${year}-${suffix}`;
}
