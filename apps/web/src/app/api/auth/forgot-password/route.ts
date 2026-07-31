import { forgotPasswordRequestSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { consumeRateLimit, createRateLimitKey, issuePasswordResetToken } from '@/lib/auth-security';
import { sendPasswordResetEmail } from '@/lib/email';
import { jsonError, preflight, readJson, requestOriginIsAllowed, withCors } from '@/lib/http';
import { logError, logEvent } from '@/lib/logging';

const genericMessage = 'Nếu email thuộc một tài khoản, hướng dẫn đặt lại mật khẩu sẽ được gửi.';

export function OPTIONS(request: Request) { return preflight(request); }

export async function POST(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  const startedAt = Date.now();
  try {
    const parsed = forgotPasswordRequestSchema.safeParse(await readJson(request, 8_192));
    if (!parsed.success) return jsonError(request, 'Email không hợp lệ.', 400);
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
    const accountKey = createRateLimitKey('password-forgot-account', parsed.data.email);
    const ipKey = createRateLimitKey('password-forgot-ip', ip);
    const [accountLimit, ipLimit] = await Promise.all([
      consumeRateLimit({ key: accountKey, scope: 'password-forgot-account', limit: 3, windowMs: 60 * 60 * 1000 }),
      consumeRateLimit({ key: ipKey, scope: 'password-forgot-ip', limit: 20, windowMs: 60 * 60 * 1000 }),
    ]);
    let devResetUrl: string | undefined;
    if (accountLimit.allowed && ipLimit.allowed) {
      const issued = await issuePasswordResetToken(parsed.data.email);
      if (issued) {
        const delivery = await sendPasswordResetEmail({ to: issued.user.email, token: issued.rawToken, expiresAt: issued.expiresAt });
        if (process.env.NODE_ENV !== 'production' && process.env.AUTH_DEV_EXPOSE_TOKENS === 'true') devResetUrl = delivery.resetUrl;
        logEvent(request, 'auth_password_reset_requested', { userId: issued.user.id, delivered: delivery.delivered });
      } else {
        logEvent(request, 'auth_password_reset_requested_unknown_account');
      }
    } else {
      logEvent(request, 'auth_password_reset_rate_limited');
    }
    const remainingDelay = 350 - (Date.now() - startedAt);
    if (remainingDelay > 0) await new Promise((resolve) => setTimeout(resolve, remainingDelay));
    return withCors(NextResponse.json({ message: genericMessage, ...(devResetUrl ? { devResetUrl } : {}) }, { status: 202 }), request);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNSUPPORTED_MEDIA_TYPE') return jsonError(request, 'Chỉ chấp nhận JSON.', 415);
    logError(request, 'auth_password_reset_request_failed', error);
    return withCors(NextResponse.json({ message: genericMessage }, { status: 202 }), request);
  }
}
