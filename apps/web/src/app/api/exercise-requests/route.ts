import { getDatabase } from '@fittrack/database';
import { exerciseRequestFieldsSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { authenticateRequest } from '@/lib/auth';
import { sendExerciseRequestAdminEmail } from '@/lib/email';
import { deleteExercisePhoto, MAX_EXERCISE_PHOTO_BYTES, storeExercisePhoto, toExerciseRequestDto } from '@/lib/exercise-requests';
import { jsonError, preflight, requestOriginIsAllowed, withCors } from '@/lib/http';

const DAILY_SUBMISSION_LIMIT = 5;

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function GET(request: Request) {
  const session = await authenticateRequest(request);
  if (!session) return jsonError(request, 'Bạn cần đăng nhập.', 401);
  const requests = await getDatabase().exerciseRequest.findMany({
    where: { userId: session.userId },
    orderBy: { submittedAt: 'desc' },
    take: 20,
  });
  return withCors(NextResponse.json({ requests: requests.map(toExerciseRequestDto) }), request);
}

export async function POST(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  const session = await authenticateRequest(request);
  if (!session) return jsonError(request, 'Bạn cần đăng nhập.', 401);
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > MAX_EXERCISE_PHOTO_BYTES + 64 * 1024) return jsonError(request, 'Ảnh vượt quá giới hạn 4 MB.', 413);
  if (!(request.headers.get('content-type') ?? '').toLowerCase().startsWith('multipart/form-data')) {
    return jsonError(request, 'Yêu cầu phải dùng multipart/form-data.', 415);
  }

  let storedPhoto: Awaited<ReturnType<typeof storeExercisePhoto>> | null = null;
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentCount = await getDatabase().exerciseRequest.count({
      where: { userId: session.userId, submittedAt: { gte: since } },
    });
    if (recentCount >= DAILY_SUBMISSION_LIMIT) return jsonError(request, 'Bạn đã gửi 5 đề xuất trong 24 giờ. Hãy thử lại sau.', 429);

    const form = await request.formData();
    const parsed = exerciseRequestFieldsSchema.safeParse({
      exerciseName: form.get('exerciseName'),
      machineName: form.get('machineName') || undefined,
      videoUrl: form.get('videoUrl') || undefined,
      notes: form.get('notes') || undefined,
    });
    if (!parsed.success) return jsonError(request, parsed.error.issues[0]?.message ?? 'Thông tin đề xuất không hợp lệ.', 400);
    const photo = form.get('photo');
    if (photo && !(photo instanceof File)) return jsonError(request, 'Ảnh không hợp lệ.', 400);
    if (photo instanceof File && photo.size > 0) storedPhoto = await storeExercisePhoto(photo);

    const created = await getDatabase().exerciseRequest.create({
      data: {
        userId: session.userId,
        ...parsed.data,
        ...(storedPhoto ? {
          photoStorageKey: storedPhoto.storageKey,
          photoMimeType: storedPhoto.mimeType,
          photoWidth: storedPhoto.width,
          photoHeight: storedPhoto.height,
        } : {}),
      },
    });
    const admins = await getDatabase().user.findMany({
      where: { role: 'ADMIN', emailVerifiedAt: { not: null } },
      select: { email: true },
    });
    const notifications = await Promise.allSettled(admins.map((admin) => sendExerciseRequestAdminEmail({
      to: admin.email,
      requestId: created.id,
      exerciseName: created.exerciseName,
      machineName: created.machineName,
    })));
    if (notifications.some((notification) => notification.status === 'rejected')) {
      console.error('exercise_request_admin_notification_failed', { requestId: created.id });
    }
    return withCors(NextResponse.json({ request: toExerciseRequestDto(created) }, { status: 201 }), request);
  } catch (error) {
    if (storedPhoto) await deleteExercisePhoto(storedPhoto.storageKey);
    if (error instanceof Error && error.message === 'PHOTO_SIZE') return jsonError(request, 'Ảnh phải nhỏ hơn hoặc bằng 4 MB.', 413);
    if (error instanceof Error && (error.message === 'PHOTO_TYPE' || error.message === 'PHOTO_INVALID')) return jsonError(request, 'Ảnh phải là JPEG, PNG, WebP hoặc HEIC hợp lệ.', 400);
    console.error('exercise_request_create_failed', error);
    return jsonError(request, 'Không thể gửi đề xuất lúc này.', 500);
  }
}
