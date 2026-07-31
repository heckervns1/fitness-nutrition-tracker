import { resetPasswordRequestSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { consumeRateLimit, createRateLimitKey, resetPasswordWithToken } from '@/lib/auth-security';
import { jsonError, preflight, readJson, requestOriginIsAllowed, withCors } from '@/lib/http';
import { logError, logEvent } from '@/lib/logging';

export function OPTIONS(request: Request) { return preflight(request); }

export async function POST(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  try {
    const parsed = resetPasswordRequestSchema.safeParse(await readJson(request, 8_192));
    if (!parsed.success) return jsonError(request, parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ.', 400);
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
    const rateKey = createRateLimitKey('password-reset', `${ip}:${parsed.data.token}`);
    const limit = await consumeRateLimit({ key: rateKey, scope: 'password-reset', limit: 8, windowMs: 15 * 60 * 1000 });
    if (!limit.allowed) {
      const response = jsonError(request, 'Thử đặt lại mật khẩu quá nhiều lần. Hãy thử lại sau.', 429);
      response.headers.set('Retry-After', String(limit.retryAfterSeconds));
      return response;
    }
    const result = await resetPasswordWithToken(parsed.data.token, parsed.data.password);
    logEvent(request, 'auth_password_reset_succeeded', { userId: result.userId });
    return withCors(NextResponse.json({ message: 'Đã đổi mật khẩu. Hãy đăng nhập lại trên các thiết bị.' }), request);
  } catch (error) {
    if (error instanceof Error && error.message === 'RESET_TOKEN_INVALID') return jsonError(request, 'Liên kết không hợp lệ, đã dùng hoặc đã hết hạn.', 400);
    if (error instanceof Error && error.message === 'UNSUPPORTED_MEDIA_TYPE') return jsonError(request, 'Chỉ chấp nhận JSON.', 415);
    logError(request, 'auth_password_reset_failed', error);
    return jsonError(request, 'Không thể đặt lại mật khẩu lúc này.', 500);
  }
}
