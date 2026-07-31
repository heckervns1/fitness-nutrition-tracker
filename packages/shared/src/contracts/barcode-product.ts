import { z } from 'zod';

export const productBarcodeSchema = z
  .string()
  .trim()
  .regex(/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/, 'Mã sản phẩm phải là EAN-8, UPC-A, EAN-13 hoặc GTIN-14.');

export const barcodeNutritionSchema = z.object({
  calories: z.number().nonnegative().nullable(),
  protein: z.number().nonnegative().nullable(),
  carbs: z.number().nonnegative().nullable(),
  fat: z.number().nonnegative().nullable(),
});

export const barcodeProductSchema = z.object({
  barcode: productBarcodeSchema,
  name: z.string().trim().min(1),
  brands: z.string().trim().nullable(),
  displayName: z.string().trim().min(1),
  servingSize: z.string().trim().nullable(),
  suggestedAmount: z.number().positive().nullable(),
  quantityUnit: z.enum(['g', 'ml']),
  nutritionBasis: z.enum(['100g', '100ml']),
  nutritionPer100: barcodeNutritionSchema,
  nutriScore: z.string().trim().nullable(),
  missingFields: z.array(z.enum(['calories', 'protein', 'carbs', 'fat'])),
  qualityWarnings: z.array(z.string()),
  source: z.literal('Open Food Facts'),
  sourceUrl: z.string().url(),
  fetchedAt: z.string().datetime(),
});

export type BarcodeProduct = z.infer<typeof barcodeProductSchema>;
export type BarcodeNutritionField = BarcodeProduct['missingFields'][number];
