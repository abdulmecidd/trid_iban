export type IBANValidationResult = {
  isValid: boolean;
  errors: IBANValidationError[];
  bankName?: string;
  bankCode?: string;
  formatted?: string;
}

export type IBANValidationError = {
  code: string;
  message: string;
}
