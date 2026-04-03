import { useApp } from '../context/AppContext';
import { formatWithCurrency } from '../utils/currencies';

export const useCurrency = () => {
  const { profile } = useApp();
  const currencyCode = profile?.currencyCode || 'INR';
  const locale = profile?.locale || 'en-IN';
  const country = profile?.country || 'IN';

  // Full format: ₹1,50,000 / $150,000
  const fmt = (amount: number): string =>
    formatWithCurrency(amount, currencyCode, locale, false);

  // Compact format: ₹1.5L / $150K
  const fmtC = (amount: number): string =>
    formatWithCurrency(amount, currencyCode, locale, true);

  // Symbol only
  const getSymbol = (): string => {
    try {
      const parts = new Intl.NumberFormat(locale, { style: 'currency', currency: currencyCode })
        .formatToParts(1);
      return parts.find(p => p.type === 'currency')?.value || currencyCode;
    } catch {
      return currencyCode;
    }
  };

  return { fmt, fmtC, currencyCode, locale, country, symbol: getSymbol() };
};
