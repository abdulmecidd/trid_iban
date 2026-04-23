// Turkish IBAN Validation Algorithm (ISO 13616 MOD-97)
//
// Turkish IBAN structure (26 characters):
//   TR  CC  BBBBB  R  AAAAAAAAAAAAAAAA
//   ^^  ^^  ^^^^^  ^  ^^^^^^^^^^^^^^^^
//   │   │   │      │  └── Account Number (16 digits)
//   │   │   │      └── Reserved digit (1 digit)
//   │   │   └── Bank Code (5 digits)
//   │   └── Check Digits (2 digits)
//   └── Country Code ("TR")
//
// Validation steps:
// 1. Clean input (remove spaces, dashes, dots) and convert to uppercase
// 2. Check length is exactly 26
// 3. Check country code is "TR"
// 4. Check characters 3-26 are all digits
// 5. Move first 4 characters to end: BBBBBR AAAAAAAAAAAAAAAA TRCC
// 6. Convert letters: T=29, R=27 → numeric string
// 7. Compute MOD 97 of the resulting number
// 8. If remainder is 1, IBAN is valid

import { IBANValidationResult } from './interfaces';
import { cleanIBAN, formatIBAN, extractBankCode } from './format';
import { lookupBankName } from './banks';

/**
 * Computes large-number MOD 97 using iterative chunk processing.
 * Avoids BigInt for maximum runtime compatibility.
 * @param numericString - A string of digits representing a very large number
 * @returns The remainder when divided by 97
 */
function mod97(numericString: string): number {
  let remainder = 0;
  for (let i = 0; i < numericString.length; i++) {
    remainder = (remainder * 10 + (numericString.charCodeAt(i) - 48)) % 97;
  }
  return remainder;
}

/**
 * Converts letters to their numeric equivalents (A=10, B=11, ..., Z=35)
 * and returns the full numeric string for MOD-97 calculation.
 * @param rearranged - IBAN with first 4 chars moved to end
 * @returns Numeric string with all letters replaced by their 2-digit values
 */
function lettersToDigits(rearranged: string): string {
  let result = '';
  for (let i = 0; i < rearranged.length; i++) {
    const code = rearranged.charCodeAt(i);
    // A-Z: 65-90 → 10-35
    if (code >= 65 && code <= 90) {
      result += (code - 55).toString();
    }
    // 0-9: 48-57 → as-is
    else if (code >= 48 && code <= 57) {
      result += rearranged[i];
    }
  }
  return result;
}

/**
 * Fast boolean validation for a Turkish IBAN.
 * Accepts inputs with spaces, dashes, or dots — they are stripped automatically.
 *
 * @param iban - The IBAN string to validate
 * @returns `true` if the IBAN is structurally valid, `false` otherwise
 *
 * @example
 * ```typescript
 * validateIBAN('TR330006100519786457841326');          // true
 * validateIBAN('TR33 0006 1005 1978 6457 8413 26');   // true
 * validateIBAN('TR000006100519786457841326');          // false
 * ```
 */
export function validateIBAN(iban: string): boolean {
  if (!iban) return false;

  const cleaned = cleanIBAN(iban);

  // Must be exactly 26 characters
  if (cleaned.length !== 26) return false;

  // Must start with "TR"
  if (cleaned[0] !== 'T' || cleaned[1] !== 'R') return false;

  // Characters 3-26 (index 2-25) must all be digits
  for (let i = 2; i < 26; i++) {
    const code = cleaned.charCodeAt(i) - 48;
    if (code < 0 || code > 9) return false;
  }

  // MOD-97 check: move first 4 chars to end, convert letters, mod 97 must equal 1
  const rearranged = cleaned.substring(4) + cleaned.substring(0, 4);
  const numericString = lettersToDigits(rearranged);
  return mod97(numericString) === 1;
}

/**
 * Detailed validation for a Turkish IBAN.
 * Returns structured error information, bank name, bank code, and formatted IBAN.
 *
 * @param iban - The IBAN string to validate
 * @returns Detailed validation result with errors, bank info, and formatted IBAN
 *
 * @example
 * ```typescript
 * const result = validateIBANDetailed('TR330006100519786457841326');
 * // {
 * //   isValid: true,
 * //   errors: [],
 * //   bankName: 'T.C. Ziraat Bankası',
 * //   bankCode: '00061',
 * //   formatted: 'TR33 0006 1005 1978 6457 8413 26'
 * // }
 * ```
 */
export function validateIBANDetailed(iban: string): IBANValidationResult {
  if (!iban || iban.trim().length === 0) {
    return {
      isValid: false,
      errors: [{
        code: 'EMPTY_INPUT',
        message: 'IBAN input is empty or undefined',
      }],
    };
  }

  const cleaned = cleanIBAN(iban);

  if (cleaned.length !== 26) {
    return {
      isValid: false,
      errors: [{
        code: 'INVALID_LENGTH',
        message: `IBAN must be exactly 26 characters, got ${cleaned.length}`,
      }],
    };
  }

  if (cleaned[0] !== 'T' || cleaned[1] !== 'R') {
    return {
      isValid: false,
      errors: [{
        code: 'INVALID_COUNTRY_CODE',
        message: 'Turkish IBAN must start with "TR"',
      }],
    };
  }

  // Characters 3-26 must all be digits
  for (let i = 2; i < 26; i++) {
    const code = cleaned.charCodeAt(i) - 48;
    if (code < 0 || code > 9) {
      return {
        isValid: false,
        errors: [{
          code: 'INVALID_CHARACTER',
          message: `IBAN contains invalid character "${cleaned[i]}" at position ${i + 1}`,
        }],
      };
    }
  }

  // MOD-97 checksum verification
  const rearranged = cleaned.substring(4) + cleaned.substring(0, 4);
  const numericString = lettersToDigits(rearranged);
  if (mod97(numericString) !== 1) {
    return {
      isValid: false,
      errors: [{
        code: 'INVALID_CHECKSUM',
        message: 'IBAN checksum verification failed (MOD-97)',
      }],
    };
  }

  // Valid — enrich with bank info
  const bankCode = extractBankCode(cleaned);
  const bankName = bankCode ? lookupBankName(bankCode) : undefined;

  return {
    isValid: true,
    errors: [],
    bankCode,
    bankName,
    formatted: formatIBAN(cleaned),
  };
}
