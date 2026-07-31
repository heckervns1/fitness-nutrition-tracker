import { resendEmailVerificationRequestSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { consumeRateLimit, createRateLimitKey, issueEmailVerificationToken } from '@/lib/auth-security';
import { sendEmailVerificationEmail } from '@/lib/email';
import { jsonError, preflight, readJson, requestOriginIsAllowed, withCors } from '@/lib/http';
import { logError, logEvent } from '@/lib/logging';

const genericMessage = 'Nếu email đang chờ xác minh, một liên kết mới sẽ được gửi.';

export function OPTIONS(request: Request) { return preflight(request); }

export async function POST(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  const startedAt = Date.now();
  try {
    const parsed = resendEmailVerificationRequestSchema.safeParse(await readJson(request, 8_192));
    if (!parsed.success) return jsonError(request, 'Email không hợp lệ.', 400);
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
    const [accountLimit, ipLimit] = await Promise.all([
      consumeRateLimit({ key: createRateLimitKey('email-verify-account', parsed.data.email), scope: 'email-verify-account', limit: 3, windowMs: 60 * 60 * 1000 }),
      consumeRateLimit({ key: createRateLimitKey('email-verify-ip', ip), scope: 'email-verify-ip', limit: 20, windowMs: 60 * 60 * 1000 }),
    ]);
    let devVerificationUrl: string | undefined;
    if (accountLimit.allowed && ipLimit.allowed) {
      const issued = await issueEmailVerificationToken(parsed.data.email);
      if (issued) {
        const delivery = await sendEmailVerificationEmail({
          to: issued.user.email,
          token: issued.rawToken,
          expiresAt: issued.expiresAt,
        });
        if (process.env.NODE_ENV !== 'production' && process.env.AUTH_DEV_EXPOSE_TOKENS === 'true') {
          devVerificationUrl = delivery.verificationUrl;
        }
        logEvent(request, 'auth_email_verification_resent', { userId: issued.user.id, delivered: delivery.delivered });
      } else {
        logEvent(request, 'auth_email_verification_resent_noop');
      }
    } else {
      logEvent(request, 'auth_email_verification_resend_rate_limited');
    }
    const remainingDelay = 350 - (Date.now() - startedAt);
    if (remainingDelay > 0) await new Promise((resolve) => setTimeout(resolve, remainingDelay));
    return withCors(NextResponse.json({ message: genericMessage, ...(devVerificationUrl ? { devVerificationUrl } : {}) }, { status: 202 }), request);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNSUPPORTED_MEDIA_TYPE') return jsonError(request, 'Chỉ chấp nhận JSON.', 415);
    logError(request, 'auth_email_verification_resend_failed', error);
    return withCors(NextResponse.json({ message: genericMessage }, { status: 202 }), request);
  }
}
