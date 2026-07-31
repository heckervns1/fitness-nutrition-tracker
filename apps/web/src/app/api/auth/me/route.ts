import { NextResponse } from 'next/server';

import { authenticateRequest, toPublicUser } from '@/lib/auth';
import { jsonError, preflight, withCors } from '@/lib/http';

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function GET(request: Request) {
  const session = await authenticateRequest(request);
  if (!session) return jsonError(request, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.', 401);
  return withCors(NextResponse.json({ user: toPublicUser(session.user) }), request);
}
