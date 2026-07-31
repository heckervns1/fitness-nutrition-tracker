import { getDatabase } from '@fittrack/database';
import { NextResponse } from 'next/server';

import { clearSessionCookie, requestSessionToken, tokenHash } from '@/lib/auth';
import { jsonError, preflight, requestOriginIsAllowed, withCors } from '@/lib/http';

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function POST(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  const token = requestSessionToken(request);
  if (token) {
    await getDatabase().authSession.updateMany({
      where: { tokenHash: tokenHash(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  const response = new NextResponse(null, { status: 204 });
  clearSessionCookie(response);
  return withCors(response, request);
}
