/**
 * Removes all spaces, dashes, and dots from an IBAN string.
 * @param iban - Raw IBAN input
 * @returns Cleaned IBAN string (uppercase)
 */
export function cleanIBAN(iban: string): string {
  return iban.replace(/[\s\-\.]/g, '').toUpperCase();
}

/**
 * Formats a Turkish IBAN into human-readable groups of 4 characters.
 * Example: "TR330006100519786457841326" → "TR33 0006 1005 1978 6457 8413 26"
 * @param iban - Raw or cleaned IBAN string
 * @returns Formatted IBAN string, or the cleaned input if not 26 characters
 */
export function formatIBAN(iban: string): string {
  const cleaned = cleanIBAN(iban);
  if (cleaned.length !== 26) return cleaned;
  return cleaned.replace(/(.{4})/g, '$1 ').trim();
}

/**
 * Extracts the 5-digit bank code from a Turkish IBAN (positions 5-9).
 * @param iban - Raw or cleaned IBAN string
 * @returns 5-digit bank code string, or undefined if IBAN is too short
 */
export function extractBankCode(iban: string): string | undefined {
  const cleaned = cleanIBAN(iban);
  if (cleaned.length < 9) return undefined;
  return cleaned.substring(4, 9);
}
