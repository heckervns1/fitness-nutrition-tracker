import type { BarcodeNutritionField, BarcodeProduct } from '@fittrack/shared';

type UnknownRecord = Record<string, unknown>;

const NUTRIENT_LIMITS = {
  calories: 1_000,
  protein: 100,
  carbs: 100,
  fat: 100,
} as const;

function record(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as UnknownRecord : {};
}

function cleanText(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function finiteNumber(value: unknown) {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : Number.NaN;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function rounded(value: number) {
  return Math.round(value * 10) / 10;
}

function normalizedNutrient(
  nutriments: UnknownRecord,
  key: 'calories' | 'protein' | 'carbs' | 'fat',
  sourceKey: string,
  fallbackKey: string,
  warnings: string[],
) {
  let value = finiteNumber(nutriments[sourceKey]) ?? finiteNumber(nutriments[fallbackKey]);
  if (key === 'calories' && value === null) {
    const energyKj = finiteNumber(nutriments[sourceKey.includes('100ml') ? 'energy_100ml' : 'energy_100g'])
      ?? finiteNumber(nutriments[sourceKey.includes('100ml') ? 'energy_100g' : 'energy_100ml']);
    if (energyKj !== null) value = energyKj / 4.184;
  }
  if (value !== null && value > NUTRIENT_LIMITS[key]) {
    warnings.push(`${key === 'calories' ? 'Năng lượng' : key} trên nhãn vượt giới hạn hợp lý cho 100 g/100 ml; hãy kiểm tra lại.`);
    return null;
  }
  return value === null ? null : rounded(value);
}

function productUsesMillilitres(product: UnknownRecord) {
  const units = [product.product_quantity_unit, product.serving_quantity_unit, product.quantity, product.serving_size]
    .map((value) => cleanText(value)?.toLowerCase() ?? '');
  return units.some((unit) => /(^|\s)(ml|cl|l)(\s|$)/.test(unit) || unit === 'millilitre' || unit === 'milliliter');
}

function suggestedAmount(product: UnknownRecord) {
  const servingQuantity = finiteNumber(product.serving_quantity);
  if (servingQuantity && servingQuantity > 0) return rounded(servingQuantity);
  const servingSize = cleanText(product.serving_size);
  const match = servingSize?.match(/(\d+(?:[.,]\d+)?)\s*(?:g|ml)\b/i);
  if (!match?.[1]) return null;
  const parsed = Number(match[1].replace(',', '.'));
  return Number.isFinite(parsed) && parsed > 0 ? rounded(parsed) : null;
}

export function normalizeOpenFoodFactsProduct(barcode: string, rawProduct: unknown, fetchedAt = new Date()): BarcodeProduct {
  const product = record(rawProduct);
  const nutriments = record(product.nutriments);
  const qualityWarnings: string[] = [];
  const name = cleanText(product.product_name_vi)
    ?? cleanText(product.product_name)
    ?? cleanText(product.generic_name)
    ?? `Sản phẩm ${barcode}`;
  const brands = cleanText(product.brands);
  const quantityUnit = productUsesMillilitres(product) ? 'ml' : 'g';
  const basisSuffix = quantityUnit === 'ml' ? '100ml' : '100g';
  const fallbackSuffix = quantityUnit === 'ml' ? '100g' : '100ml';
  const nutritionPer100 = {
    calories: normalizedNutrient(nutriments, 'calories', `energy-kcal_${basisSuffix}`, `energy-kcal_${fallbackSuffix}`, qualityWarnings),
    protein: normalizedNutrient(nutriments, 'protein', `proteins_${basisSuffix}`, `proteins_${fallbackSuffix}`, qualityWarnings),
    carbs: normalizedNutrient(nutriments, 'carbs', `carbohydrates_${basisSuffix}`, `carbohydrates_${fallbackSuffix}`, qualityWarnings),
    fat: normalizedNutrient(nutriments, 'fat', `fat_${basisSuffix}`, `fat_${fallbackSuffix}`, qualityWarnings),
  };
  const macroSum = (nutritionPer100.protein ?? 0) + (nutritionPer100.carbs ?? 0) + (nutritionPer100.fat ?? 0);
  if (macroSum > 105) qualityWarnings.push('Tổng protein, carb và fat vượt 105 g trên mỗi 100 g; hãy đối chiếu nhãn sản phẩm.');

  const qualityFlags = [product.data_quality_errors_tags, product.data_quality_warnings_tags]
    .flatMap((value) => Array.isArray(value) ? value : []);
  if (qualityFlags.length) qualityWarnings.push(`Open Food Facts đang gắn ${qualityFlags.length} cảnh báo chất lượng cho sản phẩm này.`);

  const missingFields = (Object.entries(nutritionPer100) as [BarcodeNutritionField, number | null][])
    .filter(([, value]) => value === null)
    .map(([field]) => field);
  if (missingFields.length) qualityWarnings.push('Một số chỉ số còn thiếu; hãy nhập từ nhãn trước khi lưu.');

  return {
    barcode,
    name,
    brands,
    displayName: brands && !name.toLocaleLowerCase().includes(brands.toLocaleLowerCase()) ? `${name} · ${brands}` : name,
    servingSize: cleanText(product.serving_size),
    suggestedAmount: suggestedAmount(product),
    quantityUnit,
    nutritionBasis: quantityUnit === 'ml' ? '100ml' : '100g',
    nutritionPer100,
    nutriScore: cleanText(product.nutriscore_grade)?.toUpperCase() ?? null,
    missingFields,
    qualityWarnings: [...new Set(qualityWarnings)],
    source: 'Open Food Facts',
    sourceUrl: `https://world.openfoodfacts.org/product/${barcode}`,
    fetchedAt: fetchedAt.toISOString(),
  };
}
