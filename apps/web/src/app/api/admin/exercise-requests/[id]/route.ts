import { getDatabase } from '@fittrack/database';
import { exerciseRequestAdminUpdateSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { authenticateAdmin } from '@/lib/auth';
import { toExerciseRequestDto } from '@/lib/exercise-requests';
import { jsonError, preflight, readJson, requestOriginIsAllowed, withCors } from '@/lib/http';

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  const session = await authenticateAdmin(request);
  if (!session) return jsonError(request, 'Chỉ quản trị viên được cập nhật hàng chờ này.', 403);
  try {
    const { id } = await context.params;
    const parsed = exerciseRequestAdminUpdateSchema.safeParse(await readJson(request, 8_192));
    if (!parsed.success) return jsonError(request, parsed.error.issues[0]?.message ?? 'Dữ liệu duyệt không hợp lệ.', 400);
    const existing = await getDatabase().exerciseRequest.findUnique({ where: { id } });
    if (!existing) return jsonError(request, 'Không tìm thấy đề xuất.', 404);
    const updated = await getDatabase().exerciseRequest.update({
      where: { id },
      data: {
        status: parsed.data.status,
        adminNotes: parsed.data.adminNotes ?? null,
        reviewedById: session.userId,
        reviewedAt: new Date(),
      },
      include: { submitter: { select: { id: true, email: true } } },
    });
    return withCors(NextResponse.json({ request: toExerciseRequestDto(updated) }), request);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNSUPPORTED_MEDIA_TYPE') return jsonError(request, 'Chỉ chấp nhận JSON.', 415);
    console.error('exercise_request_review_failed', error);
    return jsonError(request, 'Không thể cập nhật đề xuất lúc này.', 500);
  }
}
