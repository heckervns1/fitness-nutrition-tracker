import { getDatabase } from '@fittrack/database';
import { registerRequestSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { hashPassword } from '@/lib/auth';
import { consumeRateLimit, createRateLimitKey, issueEmailVerificationToken } from '@/lib/auth-security';
import { sendEmailVerificationEmail } from '@/lib/email';
import { jsonError, preflight, readJson, requestOriginIsAllowed, withCors } from '@/lib/http';
import { logError, logEvent } from '@/lib/logging';

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function POST(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  try {
    const parsed = registerRequestSchema.safeParse(await readJson(request, 8_192));
    if (!parsed.success) return jsonError(request, parsed.error.issues[0]?.message ?? 'Dữ liệu đăng ký không hợp lệ.', 400);
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
    const [ipLimit, accountLimit] = await Promise.all([
      consumeRateLimit({ key: createRateLimitKey('register-ip', ip), scope: 'register-ip', limit: 20, windowMs: 60 * 60 * 1000 }),
      consumeRateLimit({ key: createRateLimitKey('register-account', parsed.data.email), scope: 'register-account', limit: 5, windowMs: 60 * 60 * 1000 }),
    ]);
    if (!ipLimit.allowed || !accountLimit.allowed) {
      const response = jsonError(request, 'Tạo tài khoản quá nhiều lần. Hãy thử lại sau.', 429);
      response.headers.set('Retry-After', String(Math.max(ipLimit.retryAfterSeconds, accountLimit.retryAfterSeconds)));
      return response;
    }

    const existing = await getDatabase().user.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
    if (existing) return jsonError(request, 'Email này đã có tài khoản.', 409);

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await getDatabase().user.create({
      data: {
        email: parsed.data.email,
        passwordHash,
        profile: { create: {} },
        dataSnapshot: { create: {} },
        consents: {
          create: [
            { type: 'PRIVACY_NOTICE', version: parsed.data.acceptedPrivacyVersion },
            { type: 'HEALTH_DISCLAIMER', version: parsed.data.acceptedHealthDisclaimerVersion },
          ],
        },
      },
    });
    const issued = await issueEmailVerificationToken(user.email);
    if (!issued) throw new Error('EMAIL_VERIFICATION_TOKEN_NOT_ISSUED');
    let devVerificationUrl: string | undefined;
    try {
      const delivery = await sendEmailVerificationEmail({
        to: issued.user.email,
        token: issued.rawToken,
        expiresAt: issued.expiresAt,
      });
      if (process.env.NODE_ENV !== 'production' && process.env.AUTH_DEV_EXPOSE_TOKENS === 'true') {
        devVerificationUrl = delivery.verificationUrl;
      }
      logEvent(request, 'auth_registration_created', { userId: user.id, delivered: delivery.delivered });
    } catch (error) {
      logError(request, 'auth_registration_email_failed', error, { userId: user.id });
    }
    const response = NextResponse.json({
      email: user.email,
      verificationRequired: true,
      message: 'Tài khoản đã được tạo. Hãy xác minh email trước khi đăng nhập.',
      ...(devVerificationUrl ? { devVerificationUrl } : {}),
    }, { status: 201 });
    return withCors(response, request);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNSUPPORTED_MEDIA_TYPE') return jsonError(request, 'Chỉ chấp nhận JSON.', 415);
    if (error instanceof Error && error.message === 'PAYLOAD_TOO_LARGE') return jsonError(request, 'Dữ liệu quá lớn.', 413);
    logError(request, 'auth_registration_failed', error);
    return jsonError(request, 'Không thể tạo tài khoản lúc này.', 500);
  }
}
