// Ban phim iOS/Android locale tieng Viet thuong go dau phay (68,5) thay vi dau cham.
// Number('68,5') = NaN nen moi o nhap so phai di qua ham nay.
export function parseDecimalInput(raw: string | null | undefined): number | null {
  if (typeof raw !== 'string') return null;
  const text = raw.trim().replace(/\s+/g, '');
  if (!text) return null;
  const separators = text.match(/[.,]/g) ?? [];
  if (separators.length > 1) return null;
  const normalized = text.replace(',', '.');
  if (!/^\d*(?:\.\d*)?$/.test(normalized) || normalized === '.') return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function parseIntegerInput(raw: string | null | undefined): number | null {
  const value = parseDecimalInput(raw);
  return value !== null && Number.isInteger(value) ? value : null;
}
