# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-04-23

### 🎉 Initial Release

First public release of **trid-iban** — a lightweight, zero-dependency Turkish IBAN validation library.

### Features

- **`validateIBAN(iban: string): boolean`** — Fast boolean validation using MOD-97 algorithm
- **`validateIBANDetailed(iban: string): IBANValidationResult`** — Detailed validation with structured error codes, bank identification, and formatted output
- **`formatIBAN(iban: string): string`** — Format IBAN into human-readable groups of 4
- **`cleanIBAN(iban: string): string`** — Strip spaces, dashes, dots and uppercase
- **`extractBankCode(iban: string): string | undefined`** — Extract 5-digit bank code
- **`lookupBankName(code: string): string | undefined`** — Bank code to name lookup
- **`TR_BANKS`** — Exported registry of 30+ Turkish bank codes
- **Dual format support** — Works with both ESM (`import`) and CommonJS (`require`)
- **Full TypeScript support** — Ships with built-in type declarations
- **Zero dependencies** — No external runtime dependencies
- **Flexible input** — Accepts spaces, dashes, dots, and lowercase input

### Validation Rules

- 26-character length check
- "TR" country code prefix check
- Digit-only body validation (positions 3–26)
- ISO 13616 MOD-97 checksum verification (iterative, no BigInt)

### Error Codes (Detailed Mode)

| Code | Description |
|------|-------------|
| `EMPTY_INPUT` | Input is empty or undefined |
| `INVALID_LENGTH` | Input is not 26 characters |
| `INVALID_COUNTRY_CODE` | Does not start with "TR" |
| `INVALID_CHARACTER` | Non-digit character in body |
| `INVALID_CHECKSUM` | MOD-97 checksum mismatch |
