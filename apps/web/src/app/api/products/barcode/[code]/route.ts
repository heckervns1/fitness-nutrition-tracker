import { getDatabase, Prisma } from '@fittrack/database';
import { barcodeProductSchema, productBarcodeSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { authenticateRequest } from '@/lib/auth';
import { normalizeOpenFoodFactsProduct } from '@/lib/barcode-products';
import { jsonError, preflight, withCors } from '@/lib/http';

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1_000;
const OPEN_FOOD_FACTS_FIELDS = [
  'code', 'product_name', 'product_name_vi', 'generic_name', 'brands', 'quantity',
  'product_quantity', 'product_quantity_unit', 'serving_size', 'serving_quantity',
  'serving_quantity_unit', 'nutrition_data_per', 'nutriments', 'nutriscore_grade',
  'data_quality_errors_tags', 'data_quality_warnings_tags', 'last_modified_t',
].join(',');

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
  const session = await authenticateRequest(request);
  if (!session) return jsonError(request, 'Bạn cần đăng nhập.', 401);

  const { code: rawCode } = await context.params;
  const parsedCode = productBarcodeSchema.safeParse(rawCode);
  if (!parsedCode.success) return jsonError(request, parsedCode.error.issues[0]?.message ?? 'Mã sản phẩm không hợp lệ.', 400);
  const barcode = parsedCode.data;

  try {
    const database = getDatabase();
    const cached = await database.barcodeProductCache.findUnique({ where: { barcode } });
    if (cached && cached.expiresAt > new Date()) {
      const parsedCached = barcodeProductSchema.safeParse(cached.payload);
      if (parsedCached.success) return withCors(NextResponse.json({ product: parsedCached.data, cached: true }), request);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);
    let response: Response;
    try {
      response = await fetch(
        `https://world.openfoodfacts.org/api/v3/product/${barcode}.json?fields=${encodeURIComponent(OPEN_FOOD_FACTS_FIELDS)}`,
        {
          headers: {
            Accept: 'application/json',
            'User-Agent': `FitTrackVN/0.1 (${process.env.OPEN_FOOD_FACTS_CONTACT_EMAIL ?? 'local-development'})`,
          },
          signal: controller.signal,
          cache: 'no-store',
        },
      );
    } finally {
      clearTimeout(timeout);
    }

    if (response.status === 404) return jsonError(request, 'Chưa tìm thấy sản phẩm này. Bạn có thể nhập dinh dưỡng thủ công.', 404);
    if (response.status === 429) return jsonError(request, 'Nguồn dữ liệu đang giới hạn lượt tra cứu. Hãy thử lại sau ít phút.', 429);
    if (!response.ok) return jsonError(request, 'Nguồn dữ liệu sản phẩm tạm thời không phản hồi.', 502);

    const body = await response.json() as { status?: string; result?: { id?: string }; product?: unknown };
    if (body.status !== 'success' || body.result?.id !== 'product_found' || !body.product) {
      return jsonError(request, 'Chưa tìm thấy sản phẩm này. Bạn có thể nhập dinh dưỡng thủ công.', 404);
    }

    const product = normalizeOpenFoodFactsProduct(barcode, body.product);
    const parsedProduct = barcodeProductSchema.parse(product);
    const fetchedAt = new Date(parsedProduct.fetchedAt);
    await database.barcodeProductCache.upsert({
      where: { barcode },
      create: {
        barcode,
        payload: parsedProduct as Prisma.InputJsonValue,
        source: parsedProduct.source,
        fetchedAt,
        expiresAt: new Date(fetchedAt.getTime() + CACHE_TTL_MS),
      },
      update: {
        payload: parsedProduct as Prisma.InputJsonValue,
        source: parsedProduct.source,
        fetchedAt,
        expiresAt: new Date(fetchedAt.getTime() + CACHE_TTL_MS),
      },
    });
    return withCors(NextResponse.json({ product: parsedProduct, cached: false }), request);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return jsonError(request, 'Tra cứu sản phẩm quá thời gian. Hãy thử lại.', 504);
    console.error('barcode_product_lookup_failed', { barcode, error });
    return jsonError(request, 'Không thể tra cứu sản phẩm lúc này.', 500);
  }
}
