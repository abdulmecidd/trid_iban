// Turkish bank codes mapped to bank names
// Source: Turkish Banking Association (TBB) / Central Bank of Turkey (TCMB)

export const TR_BANKS: Record<string, string> = {
  '00010': 'T.C. Ziraat Bankası',
  '00012': 'Türkiye Halk Bankası',
  '00015': 'Türkiye Vakıflar Bankası',
  '00017': 'Türkiye Kalkınma ve Yatırım Bankası',
  '00029': 'Birleşik Fon Bankası',
  '00032': 'Türk Ekonomi Bankası',
  '00046': 'Akbank',
  '00059': 'Şekerbank',
  '00062': 'Garanti BBVA',
  '00064': 'Türkiye İş Bankası',
  '00067': 'Yapı ve Kredi Bankası',
  '00091': 'HSBC Bank',
  '00092': 'Citibank',
  '00096': 'Turkish Bank',
  '00099': 'ING Bank',
  '00100': 'Adabank',
  '00103': 'Fibabanka',
  '00108': 'Turkland Bank',
  '00109': 'ICBC Turkey Bank',
  '00111': 'QNB Finansbank',
  '00115': 'Deutsche Bank',
  '00116': 'Pasha Yatırım Bankası',
  '00121': 'Standard Chartered Yatırım Bankası',
  '00123': 'Rabobank',
  '00124': 'Burgan Bank',
  '00125': 'Bank of China Turkey',
  '00134': 'Denizbank',
  '00135': 'Anadolubank',
  '00137': 'Odeabank',
  '00142': 'BankPozitif Kredi ve Kalkınma Bankası',
  '00143': 'Aktif Yatırım Bankası',
  '00146': 'Takasbank',
  '00148': 'İller Bankası',
  '00203': 'Albaraka Türk Katılım Bankası',
  '00205': 'Kuveyt Türk Katılım Bankası',
  '00206': 'Türkiye Finans Katılım Bankası',
  '00209': 'Ziraat Katılım Bankası',
  '00210': 'Vakıf Katılım Bankası',
  '00211': 'Emlak Katılım Bankası',
};

/**
 * Looks up the bank name for a given 5-digit bank code.
 * @param bankCode - 5-digit bank code string
 * @returns Bank name or undefined if not found
 */
export function lookupBankName(bankCode: string): string | undefined {
  return TR_BANKS[bankCode];
}
