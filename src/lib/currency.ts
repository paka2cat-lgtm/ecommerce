export const KENYA_LOCALE = "en-KE";
export const KENYA_CURRENCY = "KES";

export function formatCurrency(amount: number, opts: Intl.NumberFormatOptions = {}) {
  return new Intl.NumberFormat(KENYA_LOCALE, {
    style: "currency",
    currency: KENYA_CURRENCY,
    maximumFractionDigits: 2,
    ...opts,
  }).format(amount / 100);
}
