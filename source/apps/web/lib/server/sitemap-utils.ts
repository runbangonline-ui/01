export function getLatestDateIso(values: Array<string | number | Date | undefined | null>) {
  const dates = values
    .map((value) => {
      if (!value) return null;
      const date = value instanceof Date ? value : new Date(value);
      return Number.isNaN(date.getTime()) ? null : date;
    })
    .filter((value): value is Date => Boolean(value));

  if (!dates.length) return undefined;

  const latest = dates.reduce((current, candidate) =>
    candidate.getTime() > current.getTime() ? candidate : current,
  );

  return latest.toISOString();
}

export function normalizeSlug(value: string | number | undefined | null) {
  if (value === undefined || value === null) return "";

  const raw = String(value);
  const simplified = raw
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\-\s]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  return simplified || raw;
}
