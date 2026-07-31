import { getDatabase } from '@fittrack/database';
import { NextResponse } from 'next/server';

import { authenticateRequest, toPublicUser } from '@/lib/auth';
import { jsonError, preflight, withCors } from '@/lib/http';

export function OPTIONS(request: Request) { return preflight(request); }

export async function GET(request: Request) {
  const session = await authenticateRequest(request);
  if (!session) return jsonError(request, 'Bạn cần đăng nhập.', 401);
  const account = await getDatabase().user.findUnique({
    where: { id: session.userId },
    include: {
      profile: true,
      consents: { orderBy: { acceptedAt: 'asc' } },
      dataSnapshot: true,
      exerciseRequests: { orderBy: { submittedAt: 'asc' } },
    },
  });
  if (!account) return jsonError(request, 'Tài khoản không còn tồn tại.', 404);
  return withCors(NextResponse.json({
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    account: toPublicUser(account),
    profile: account.profile,
    consents: account.consents,
    data: account.dataSnapshot,
    exerciseRequests: account.exerciseRequests.map(({ photoStorageKey: _photoStorageKey, ...item }) => ({ ...item, hasPhoto: Boolean(_photoStorageKey) })),
  }, { headers: { 'Content-Disposition': 'attachment; filename="fittrack-data.json"' } }), request);
}
