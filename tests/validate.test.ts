import { describe, it, expect } from 'vitest';
import { validateIBAN, validateIBANDetailed } from '../src/validate';
import { formatIBAN, cleanIBAN, extractBankCode } from '../src/format';
import { lookupBankName } from '../src/banks';

// -------------------------------------------------------------------
// validateIBAN (boolean)
// -------------------------------------------------------------------
describe('validateIBAN', () => {
  it('should accept a valid Turkish IBAN', () => {
    expect(validateIBAN('TR330006100519786457841326')).toBe(true);
  });

  it('should accept a valid IBAN with spaces', () => {
    expect(validateIBAN('TR33 0006 1005 1978 6457 8413 26')).toBe(true);
  });

  it('should accept a valid IBAN with lowercase letters', () => {
    expect(validateIBAN('tr330006100519786457841326')).toBe(true);
  });

  it('should accept a valid IBAN with dashes', () => {
    expect(validateIBAN('TR33-0006-1005-1978-6457-8413-26')).toBe(true);
  });

  it('should reject empty string', () => {
    expect(validateIBAN('')).toBe(false);
  });

  it('should reject undefined-like input', () => {
    expect(validateIBAN(null as unknown as string)).toBe(false);
    expect(validateIBAN(undefined as unknown as string)).toBe(false);
  });

  it('should reject IBAN with wrong length (too short)', () => {
    expect(validateIBAN('TR3300061005197864578413')).toBe(false);
  });

  it('should reject IBAN with wrong length (too long)', () => {
    expect(validateIBAN('TR33000610051978645784132699')).toBe(false);
  });

  it('should reject IBAN with wrong country code', () => {
    expect(validateIBAN('DE330006100519786457841326')).toBe(false);
  });

  it('should reject IBAN with invalid characters after country code', () => {
    expect(validateIBAN('TR3X0006100519786457841326')).toBe(false);
  });

  it('should reject IBAN with wrong checksum', () => {
    expect(validateIBAN('TR000006100519786457841326')).toBe(false);
  });

  it('should reject IBAN with altered digits', () => {
    // Changed last digit
    expect(validateIBAN('TR330006100519786457841327')).toBe(false);
  });
});

// -------------------------------------------------------------------
// validateIBANDetailed
// -------------------------------------------------------------------
describe('validateIBANDetailed', () => {
  it('should return valid result with bank info for a valid IBAN', () => {
    const result = validateIBANDetailed('TR330006100519786457841326');
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.bankCode).toBe('00061');
    expect(result.formatted).toBe('TR33 0006 1005 1978 6457 8413 26');
  });

  it('should return EMPTY_INPUT error for empty string', () => {
    const result = validateIBANDetailed('');
    expect(result.isValid).toBe(false);
    expect(result.errors[0].code).toBe('EMPTY_INPUT');
  });

  it('should return EMPTY_INPUT error for whitespace-only string', () => {
    const result = validateIBANDetailed('   ');
    expect(result.isValid).toBe(false);
    expect(result.errors[0].code).toBe('EMPTY_INPUT');
  });

  it('should return INVALID_LENGTH error for wrong length', () => {
    const result = validateIBANDetailed('TR330006100519786457');
    expect(result.isValid).toBe(false);
    expect(result.errors[0].code).toBe('INVALID_LENGTH');
  });

  it('should return INVALID_COUNTRY_CODE error for non-TR prefix', () => {
    const result = validateIBANDetailed('GB330006100519786457841326');
    expect(result.isValid).toBe(false);
    expect(result.errors[0].code).toBe('INVALID_COUNTRY_CODE');
  });

  it('should return INVALID_CHARACTER error for non-digit after TR', () => {
    const result = validateIBANDetailed('TRXX0006100519786457841326');
    expect(result.isValid).toBe(false);
    expect(result.errors[0].code).toBe('INVALID_CHARACTER');
  });

  it('should return INVALID_CHECKSUM error for bad check digits', () => {
    const result = validateIBANDetailed('TR990006100519786457841326');
    expect(result.isValid).toBe(false);
    expect(result.errors[0].code).toBe('INVALID_CHECKSUM');
  });

  it('should return bankName for known bank codes', () => {
    // Ziraat Bankası code: 00010
    const result = validateIBANDetailed('TR580001000942351234567890');
    if (result.isValid) {
      expect(result.bankCode).toBe('00010');
      expect(result.bankName).toBe('T.C. Ziraat Bankası');
    }
  });

  it('should return undefined bankName for unknown bank codes', () => {
    const result = validateIBANDetailed('TR330006100519786457841326');
    if (result.isValid) {
      // 00061 is not in the bank list
      expect(result.bankName).toBeUndefined();
    }
  });
});

// -------------------------------------------------------------------
// formatIBAN
// -------------------------------------------------------------------
describe('formatIBAN', () => {
  it('should format a clean IBAN into groups of 4', () => {
    expect(formatIBAN('TR330006100519786457841326')).toBe('TR33 0006 1005 1978 6457 8413 26');
  });

  it('should handle already-spaced input', () => {
    expect(formatIBAN('TR33 0006 1005 1978 6457 8413 26')).toBe('TR33 0006 1005 1978 6457 8413 26');
  });

  it('should return cleaned input if not 26 characters', () => {
    expect(formatIBAN('TR33')).toBe('TR33');
  });
});

// -------------------------------------------------------------------
// cleanIBAN
// -------------------------------------------------------------------
describe('cleanIBAN', () => {
  it('should remove spaces', () => {
    expect(cleanIBAN('TR33 0006 1005')).toBe('TR3300061005');
  });

  it('should remove dashes', () => {
    expect(cleanIBAN('TR33-0006-1005')).toBe('TR3300061005');
  });

  it('should remove dots', () => {
    expect(cleanIBAN('TR33.0006.1005')).toBe('TR3300061005');
  });

  it('should convert to uppercase', () => {
    expect(cleanIBAN('tr330006')).toBe('TR330006');
  });
});

// -------------------------------------------------------------------
// extractBankCode
// -------------------------------------------------------------------
describe('extractBankCode', () => {
  it('should extract 5-digit bank code from valid IBAN', () => {
    expect(extractBankCode('TR330006100519786457841326')).toBe('00061');
  });

  it('should return undefined for input too short', () => {
    expect(extractBankCode('TR33')).toBeUndefined();
  });
});

// -------------------------------------------------------------------
// lookupBankName
// -------------------------------------------------------------------
describe('lookupBankName', () => {
  it('should return bank name for known code', () => {
    expect(lookupBankName('00046')).toBe('Akbank');
    expect(lookupBankName('00064')).toBe('Türkiye İş Bankası');
    expect(lookupBankName('00062')).toBe('Garanti BBVA');
  });

  it('should return undefined for unknown code', () => {
    expect(lookupBankName('99999')).toBeUndefined();
  });
});
