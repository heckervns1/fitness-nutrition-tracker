import { getDatabase } from '@fittrack/database';
import { loginRequestSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import {
  attachSession,
  createSession,
  toPublicUser,
  verifyPasswordOrDummy,
} from '@/lib/auth';
import { clearRateLimit, consumeRateLimit, createRateLimitKey } from '@/lib/auth-security';
import { clientIp, jsonError, preflight, readJson, requestOriginIsAllowed, withCors } from '@/lib/http';
import { logError, logEvent } from '@/lib/logging';

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function POST(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  try {
    const parsed = loginRequestSchema.safeParse(await readJson(request, 8_192));
    if (!parsed.success) return jsonError(request, 'Email hoặc mật khẩu không đúng.', 401);
    const ip = clientIp(request);
    const rateKey = createRateLimitKey('login', `${ip}:${parsed.data.email}`);
    // Them gioi han theo tai khoan: doi IP lien tuc (botnet/proxy) van k do mat khau 1 email k gioi han.
    const accountKey = createRateLimitKey('login-account', parsed.data.email);
    const [limit, accountLimit] = await Promise.all([
      consumeRateLimit({ key: rateKey, scope: 'login', limit: 10, windowMs: 15 * 60 * 1000 }),
      consumeRateLimit({ key: accountKey, scope: 'login-account', limit: 50, windowMs: 60 * 60 * 1000 }),
    ]);
    if (!limit.allowed || !accountLimit.allowed) {
      const response = jsonError(request, 'Đăng nhập sai quá nhiều lần. Hãy thử lại sau.', 429);
      response.headers.set('Retry-After', String(Math.max(limit.allowed ? 0 : limit.retryAfterSeconds, accountLimit.allowed ? 0 : accountLimit.retryAfterSeconds)));
      logEvent(request, 'auth_login_rate_limited');
      return response;
    }

    const user = await getDatabase().user.findUnique({ where: { email: parsed.data.email } });
    const valid = await verifyPasswordOrDummy(parsed.data.password, user?.passwordHash ?? null);
    if (!user || !valid) {
      logEvent(request, 'auth_login_rejected');
      return jsonError(request, 'Email hoặc mật khẩu không đúng.', 401);
    }
    if (!user.emailVerifiedAt) {
      logEvent(request, 'auth_login_email_unverified', { userId: user.id });
      return jsonError(request, 'Bạn cần xác minh email trước khi đăng nhập.', 403, 'EMAIL_NOT_VERIFIED');
    }

    await Promise.all([clearRateLimit(rateKey), clearRateLimit(accountKey)]);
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
