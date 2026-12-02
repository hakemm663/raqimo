import { CurrencyCode } from "../types/shared";

// Deterministic demo FX rates relative to USD for Egypt & Gulf regional support
export const FX_RATES_FROM_USD: Record<CurrencyCode, number> = {
  USD: 1,
  EGP: 49.5,
  SAR: 3.75,
  AED: 3.67,
};

export function convertFromUSD(amountUSD: number, currency: CurrencyCode): number {
  const rate = FX_RATES_FROM_USD[currency] ?? 1;
  return Math.round(amountUSD * rate * 100) / 100;
}

export function formatCurrency(
  amountUSD: number,
  currency: CurrencyCode = "USD",
  isAr: boolean = false,
  compact: boolean = false
): string {
  const converted = convertFromUSD(amountUSD, currency);
  const locale = isAr ? "ar-EG" : "en-US";
  if (compact && Math.abs(converted) >= 1000) {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(converted);
    } catch {
      return `${currency} ${converted.toLocaleString(locale)}`;
    }
  }
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: converted % 1 === 0 ? 0 : 2,
    }).format(converted);
  } catch {
    return `${currency} ${converted.toLocaleString(locale)}`;
  }
}
