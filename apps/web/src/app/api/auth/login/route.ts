import { getDatabase } from '@fittrack/database';
import { loginRequestSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import {
  attachSession,
  createSession,
  toPublicUser,
  verifyPassword,
} from '@/lib/auth';
import { clearRateLimit, consumeRateLimit, createRateLimitKey } from '@/lib/auth-security';
import { jsonError, preflight, readJson, requestOriginIsAllowed, withCors } from '@/lib/http';
import { logError, logEvent } from '@/lib/logging';

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function POST(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  try {
    const parsed = loginRequestSchema.safeParse(await readJson(request, 8_192));
    if (!parsed.success) return jsonError(request, 'Email hoặc mật khẩu không đúng.', 401);
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
    const rateKey = createRateLimitKey('login', `${ip}:${parsed.data.email}`);
    const limit = await consumeRateLimit({ key: rateKey, scope: 'login', limit: 10, windowMs: 15 * 60 * 1000 });
    if (!limit.allowed) {
      const response = jsonError(request, 'Đăng nhập sai quá nhiều lần. Hãy thử lại sau.', 429);
      response.headers.set('Retry-After', String(limit.retryAfterSeconds));
      logEvent(request, 'auth_login_rate_limited');
      return response;
    }

    const user = await getDatabase().user.findUnique({ where: { email: parsed.data.email } });
    const valid = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
    if (!user || !valid) {
      logEvent(request, 'auth_login_rejected');
      return jsonError(request, 'Email hoặc mật khẩu không đúng.', 401);
    }
    if (!user.emailVerifiedAt) {
      logEvent(request, 'auth_login_email_unverified', { userId: user.id });
      return jsonError(request, 'Bạn cần xác minh email trước khi đăng nhập.', 403, 'EMAIL_NOT_VERIFIED');
    }

    await clearRateLimit(rateKey);
    const session = await createSession(user.id, request.headers.get('user-agent'));
    const isWeb = request.headers.get('x-client-platform') === 'web';
    const response = NextResponse.json({
      user: toPublicUser(user),
      ...(isWeb ? {} : { token: session.token }),
    });
    attachSession(response, request, session.token, session.expiresAt);
    logEvent(request, 'auth_login_succeeded', { userId: user.id });
    return withCors(response, request);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNSUPPORTED_MEDIA_TYPE') return jsonError(request, 'Chỉ chấp nhận JSON.', 415);
    logError(request, 'auth_login_failed', error);
    return jsonError(request, 'Không thể đăng nhập lúc này.', 500);
  }
}
