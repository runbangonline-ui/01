export function ensureArray<T>(value: T | T[] | undefined | null): T[] {
  if (Array.isArray(value)) return value;
  if (value === undefined || value === null) return [];
  return [value];
}

export function formatPrice(value?: number, currency = "USD", locale = "en-US") {
  if (value === undefined || value === null || Number.isNaN(value)) return null;

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch (error) {
    const normalized = Number.parseFloat(String(value));
    if (Number.isNaN(normalized)) return null;
    return `${currency} ${normalized.toFixed(2)}`;
  }
}
