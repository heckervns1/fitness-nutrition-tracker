import { getDatabase } from '@fittrack/database';
import { NextResponse } from 'next/server';

import { authenticateAdmin } from '@/lib/auth';
import { readExercisePhoto } from '@/lib/exercise-requests';
import { jsonError, preflight, withCors } from '@/lib/http';

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await authenticateAdmin(request);
  if (!session) return jsonError(request, 'Chỉ quản trị viên được xem ảnh này.', 403);
  const { id } = await context.params;
  const item = await getDatabase().exerciseRequest.findUnique({
    where: { id },
    select: { photoStorageKey: true },
  });
  if (!item?.photoStorageKey) return jsonError(request, 'Đề xuất không có ảnh.', 404);
  try {
    const data = await readExercisePhoto(item.photoStorageKey);
    const response = new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': 'image/webp',
        'Content-Disposition': `inline; filename="exercise-request-${id}.webp"`,
        'X-Content-Type-Options': 'nosniff',
      },
    });
    return withCors(response, request);
  } catch (error) {
    console.error('exercise_request_photo_read_failed', error);
    return jsonError(request, 'Không thể đọc ảnh đề xuất.', 404);
  }
}
