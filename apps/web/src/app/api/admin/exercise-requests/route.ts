import { getDatabase } from '@fittrack/database';
import { exerciseRequestStatusSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { authenticateAdmin } from '@/lib/auth';
import { toExerciseRequestDto } from '@/lib/exercise-requests';
import { jsonError, preflight, withCors } from '@/lib/http';

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function GET(request: Request) {
  const session = await authenticateAdmin(request);
  if (!session) return jsonError(request, 'Chỉ quản trị viên được xem hàng chờ này.', 403);
  const rawStatus = new URL(request.url).searchParams.get('status');
  const parsedStatus = rawStatus ? exerciseRequestStatusSchema.safeParse(rawStatus) : null;
  if (parsedStatus && !parsedStatus.success) return jsonError(request, 'Trạng thái lọc không hợp lệ.', 400);
  const requests = await getDatabase().exerciseRequest.findMany({
    where: parsedStatus?.success ? { status: parsedStatus.data } : undefined,
    include: { submitter: { select: { id: true, email: true } } },
    orderBy: { submittedAt: 'desc' },
    take: 200,
  });
  return withCors(NextResponse.json({ requests: requests.map(toExerciseRequestDto) }), request);
}
