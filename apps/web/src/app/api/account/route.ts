import { getDatabase } from '@fittrack/database';
import { NextResponse } from 'next/server';

import { authenticateRequest, clearSessionCookie } from '@/lib/auth';
import { deleteExercisePhoto } from '@/lib/exercise-requests';
import { jsonError, preflight, requestOriginIsAllowed, withCors } from '@/lib/http';

export function OPTIONS(request: Request) { return preflight(request); }

export async function DELETE(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  const session = await authenticateRequest(request);
  if (!session) return jsonError(request, 'Bạn cần đăng nhập.', 401);
  const requests = await getDatabase().exerciseRequest.findMany({
    where: { userId: session.userId },
    select: { photoStorageKey: true },
  });
  await getDatabase().user.delete({ where: { id: session.userId } });
  await Promise.all(requests.flatMap((item) => item.photoStorageKey ? [deleteExercisePhoto(item.photoStorageKey)] : []));
  const response = new NextResponse(null, { status: 204 });
  clearSessionCookie(response);
  return withCors(response, request);
}
