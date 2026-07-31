import { verifyEmailRequestSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { attachSession, createSession, toPublicUser } from '@/lib/auth';
import { consumeRateLimit, createRateLimitKey, verifyEmailWithToken } from '@/lib/auth-security';
import { jsonError, preflight, readJson, requestOriginIsAllowed, withCors } from '@/lib/http';
import { logError, logEvent } from '@/lib/logging';

export function OPTIONS(request: Request) { return preflight(request); }

export async function POST(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  try {
    const parsed = verifyEmailRequestSchema.safeParse(await readJson(request, 8_192));
    if (!parsed.success) return jsonError(request, 'Liên kết xác minh không hợp lệ.', 400);
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
    const rateKey = createRateLimitKey('email-verify-token', `${ip}:${parsed.data.token}`);
    const limit = await consumeRateLimit({ key: rateKey, scope: 'email-verify-token', limit: 8, windowMs: 15 * 60 * 1000 });
    if (!limit.allowed) {
      const response = jsonError(request, 'Thử xác minh quá nhiều lần. Hãy yêu cầu liên kết mới.', 429);
      response.headers.set('Retry-After', String(limit.retryAfterSeconds));
      return response;
    }
    const user = await verifyEmailWithToken(parsed.data.token);
    const session = await createSession(user.id, request.headers.get('user-agent'));
    const isWeb = request.headers.get('x-client-platform') === 'web';
    const response = NextResponse.json({
      user: toPublicUser(user),
      ...(isWeb ? {} : { token: session.token }),
    });
    attachSession(response, request, session.token, session.expiresAt);
    logEvent(request, 'auth_email_verified', { userId: user.id });
    return withCors(response, request);
  } catch (error) {
    if (error instanceof Error && error.message === 'EMAIL_VERIFICATION_TOKEN_INVALID') {
      return jsonError(request, 'Liên kết không hợp lệ, đã dùng hoặc đã hết hạn.', 400);
    }
    if (error instanceof Error && error.message === 'UNSUPPORTED_MEDIA_TYPE') return jsonError(request, 'Chỉ chấp nhận JSON.', 415);
    logError(request, 'auth_email_verification_failed', error);
    return jsonError(request, 'Không thể xác minh email lúc này.', 500);
  }
}
