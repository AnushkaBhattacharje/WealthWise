export interface CountryData {
  code: string;
  name: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  locale: string;
  taxTerms: {
    deduction1: string; // e.g. "401(k)" | "PPF/80C" | "ISA" | "RRSP"
    deduction2: string;
    pensionScheme: string;
    retirementAccount: string;
    taxFiling: string;
  };
}

export const COUNTRIES: CountryData[] = [
  {
    code: 'IN', name: 'India', flag: '🇮🇳', currency: 'INR', currencySymbol: '₹', locale: 'en-IN',
    taxTerms: { deduction1: 'Section 80C (PPF/ELSS)', deduction2: 'Section 80D (Health)', pensionScheme: 'NPS / EPF', retirementAccount: 'PPF', taxFiling: 'ITR' },
  },
  {
    code: 'US', name: 'United States', flag: '🇺🇸', currency: 'USD', currencySymbol: '$', locale: 'en-US',
    taxTerms: { deduction1: '401(k) Contributions', deduction2: 'HSA / Medical Deductions', pensionScheme: 'Social Security', retirementAccount: '401(k) / IRA', taxFiling: 'Form 1040' },
  },
  {
    code: 'GB', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP', currencySymbol: '£', locale: 'en-GB',
    taxTerms: { deduction1: 'ISA Contributions', deduction2: 'Pension Relief', pensionScheme: 'National Insurance', retirementAccount: 'ISA / SIPP', taxFiling: 'Self Assessment' },
  },
  {
    code: 'CA', name: 'Canada', flag: '🇨🇦', currency: 'CAD', currencySymbol: 'CA$', locale: 'en-CA',
    taxTerms: { deduction1: 'RRSP Contributions', deduction2: 'TFSA Savings', pensionScheme: 'CPP / OAS', retirementAccount: 'RRSP / TFSA', taxFiling: 'T1 Return' },
  },
  {
    code: 'AU', name: 'Australia', flag: '🇦🇺', currency: 'AUD', currencySymbol: 'A$', locale: 'en-AU',
    taxTerms: { deduction1: 'Super Concessional', deduction2: 'Work-related Deductions', pensionScheme: 'Superannuation', retirementAccount: 'Super / SMSF', taxFiling: 'MyTax' },
  },
  {
    code: 'DE', name: 'Germany', flag: '🇩🇪', currency: 'EUR', currencySymbol: '€', locale: 'de-DE',
    taxTerms: { deduction1: 'Riester-Rente', deduction2: 'Work Expenses (Werbungskosten)', pensionScheme: 'Rentenversicherung', retirementAccount: 'bAV / Riester', taxFiling: 'Steuererklärung' },
  },
  {
    code: 'FR', name: 'France', flag: '🇫🇷', currency: 'EUR', currencySymbol: '€', locale: 'fr-FR',
    taxTerms: { deduction1: 'PEE / PERCO', deduction2: 'Frais Professionnels', pensionScheme: 'Assurance Retraite', retirementAccount: 'PER / PEA', taxFiling: 'Déclaration de revenus' },
  },
  {
    code: 'SG', name: 'Singapore', flag: '🇸🇬', currency: 'SGD', currencySymbol: 'S$', locale: 'en-SG',
    taxTerms: { deduction1: 'CPF Contributions', deduction2: 'SRS Contributions', pensionScheme: 'CPF', retirementAccount: 'CPF / SRS', taxFiling: 'Form B / B1' },
  },
  {
    code: 'AE', name: 'UAE', flag: '🇦🇪', currency: 'AED', currencySymbol: 'AED', locale: 'en-AE',
    taxTerms: { deduction1: 'End of Service Gratuity', deduction2: 'No Income Tax', pensionScheme: 'GPSSA (citizens)', retirementAccount: 'DIFC EoSG Scheme', taxFiling: 'No filing required' },
  },
  {
    code: 'JP', name: 'Japan', flag: '🇯🇵', currency: 'JPY', currencySymbol: '¥', locale: 'ja-JP',
    taxTerms: { deduction1: 'iDeCo Contributions', deduction2: 'NISA', pensionScheme: 'Kokumin Nenkin', retirementAccount: 'iDeCo / NISA', taxFiling: 'Kakutei Shinkoku' },
  },
  {
    code: 'NZ', name: 'New Zealand', flag: '🇳🇿', currency: 'NZD', currencySymbol: 'NZ$', locale: 'en-NZ',
    taxTerms: { deduction1: 'KiwiSaver', deduction2: 'Charitable Donations', pensionScheme: 'NZ Super', retirementAccount: 'KiwiSaver', taxFiling: 'IR3 Return' },
  },
  {
    code: 'BR', name: 'Brazil', flag: '🇧🇷', currency: 'BRL', currencySymbol: 'R$', locale: 'pt-BR',
    taxTerms: { deduction1: 'PGBL Contributions', deduction2: 'Medical / Education Deductions', pensionScheme: 'INSS', retirementAccount: 'PGBL / VGBL', taxFiling: 'Declaração IR' },
  },
  {
    code: 'ZA', name: 'South Africa', flag: '🇿🇦', currency: 'ZAR', currencySymbol: 'R', locale: 'en-ZA',
    taxTerms: { deduction1: 'RA Contributions', deduction2: 'Medical Tax Credits', pensionScheme: 'UIF', retirementAccount: 'RA / TFSA', taxFiling: 'ITR12' },
  },
  {
    code: 'MX', name: 'Mexico', flag: '🇲🇽', currency: 'MXN', currencySymbol: 'MX$', locale: 'es-MX',
    taxTerms: { deduction1: 'AFORE Contributions', deduction2: 'Medical / Dental Deductions', pensionScheme: 'IMSS', retirementAccount: 'AFORE / PPR', taxFiling: 'Declaración Anual' },
  },
  {
    code: 'NG', name: 'Nigeria', flag: '🇳🇬', currency: 'NGN', currencySymbol: '₦', locale: 'en-NG',
    taxTerms: { deduction1: 'Pension Contributions', deduction2: 'NHF Contributions', pensionScheme: 'NSITF / PenCom', retirementAccount: 'RSA (PFA)', taxFiling: 'FIRS Annual Return' },
  },
  {
    code: 'KE', name: 'Kenya', flag: '🇰🇪', currency: 'KES', currencySymbol: 'KSh', locale: 'en-KE',
    taxTerms: { deduction1: 'NSSF Contributions', deduction2: 'Mortgage Relief', pensionScheme: 'NSSF', retirementAccount: 'Pension Fund / NSSF', taxFiling: 'KRA iTax' },
  },
  {
    code: 'PH', name: 'Philippines', flag: '🇵🇭', currency: 'PHP', currencySymbol: '₱', locale: 'en-PH',
    taxTerms: { deduction1: 'SSS / PhilHealth', deduction2: 'Pag-IBIG', pensionScheme: 'SSS / GSIS', retirementAccount: 'SSS PESO', taxFiling: 'BIR Form 1700' },
  },
  {
    code: 'ID', name: 'Indonesia', flag: '🇮🇩', currency: 'IDR', currencySymbol: 'Rp', locale: 'id-ID',
    taxTerms: { deduction1: 'BPJS Ketenagakerjaan', deduction2: 'Occupational Expenses', pensionScheme: 'BPJS', retirementAccount: 'DPLK', taxFiling: 'SPT Tahunan' },
  },
];

export const getCountryByCode = (code: string): CountryData =>
  COUNTRIES.find(c => c.code === code) || COUNTRIES[0];

export const formatWithCurrency = (amount: number, currencyCode: string, locale: string, compact = false): string => {
  if (compact) {
    const absAmount = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    const sym = new Intl.NumberFormat(locale, { style: 'currency', currency: currencyCode, maximumSignificantDigits: 1 })
      .format(1).replace(/[\d.,]/g, '').trim();

    // Indian number system
    if (currencyCode === 'INR') {
      if (absAmount >= 10000000) return `${sign}${sym}${(absAmount / 10000000).toFixed(2)}Cr`;
      if (absAmount >= 100000) return `${sign}${sym}${(absAmount / 100000).toFixed(2)}L`;
      if (absAmount >= 1000) return `${sign}${sym}${(absAmount / 1000).toFixed(1)}K`;
    } else {
      if (absAmount >= 1000000000) return `${sign}${sym}${(absAmount / 1000000000).toFixed(1)}B`;
      if (absAmount >= 1000000) return `${sign}${sym}${(absAmount / 1000000).toFixed(2)}M`;
      if (absAmount >= 1000) return `${sign}${sym}${(absAmount / 1000).toFixed(1)}K`;
    }
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(amount);
};
