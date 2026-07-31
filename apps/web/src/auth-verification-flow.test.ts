import assert from 'node:assert/strict';
import test from 'node:test';

import { getDatabase } from '@fittrack/database';

import { POST as login } from '@/app/api/auth/login/route';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as verifyEmail } from '@/app/api/auth/verify-email/route';
import { createRateLimitKey } from '@/lib/auth-security';

function jsonRequest(path: string, body: unknown, ip: string) {
  return new Request(`http://localhost${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Client-Platform': 'ios',
      'X-Forwarded-For': ip,
    },
    body: JSON.stringify(body),
  });
}

test('dang ky phai verify email truoc khi server cap session', async () => {
  const database = getDatabase();
  const email = `flow-${crypto.randomUUID()}@example.com`;
  const password = 'mat-khau-test-123456';
  const ip = `test-${crypto.randomUUID()}`;
  const previousExpose = process.env.AUTH_DEV_EXPOSE_TOKENS;
  let verificationToken: string | null = null;
  process.env.AUTH_DEV_EXPOSE_TOKENS = 'true';
  try {
    const registerResponse = await register(jsonRequest('/api/auth/register', {
      email,
      password,
      acceptedPrivacyVersion: '2026-07-31',
      acceptedHealthDisclaimerVersion: '2026-07-31',
    }, ip));
    assert.equal(registerResponse.status, 201);
    const registration = await registerResponse.json() as { token?: string; verificationRequired: boolean; devVerificationUrl?: string };
    assert.equal(registration.verificationRequired, true);
    assert.equal(registration.token, undefined);
    assert.ok(registration.devVerificationUrl);

    const blockedLogin = await login(jsonRequest('/api/auth/login', { email, password }, ip));
    assert.equal(blockedLogin.status, 403);
    const blockedBody = await blockedLogin.json() as { code?: string };
    assert.equal(blockedBody.code, 'EMAIL_NOT_VERIFIED');

    verificationToken = new URL(registration.devVerificationUrl).searchParams.get('token');
    assert.ok(verificationToken);
    const verifyResponse = await verifyEmail(jsonRequest('/api/auth/verify-email', { token: verificationToken }, ip));
    assert.equal(verifyResponse.status, 200);
    const verifiedAuth = await verifyResponse.json() as { token?: string; user: { emailVerifiedAt: string | null } };
    assert.ok(verifiedAuth.token);
    assert.ok(verifiedAuth.user.emailVerifiedAt);

    const replayResponse = await verifyEmail(jsonRequest('/api/auth/verify-email', { token: verificationToken }, ip));
    assert.equal(replayResponse.status, 400);
    const loginResponse = await login(jsonRequest('/api/auth/login', { email, password }, ip));
    assert.equal(loginResponse.status, 200);
  } finally {
    process.env.AUTH_DEV_EXPOSE_TOKENS = previousExpose;
    await database.user.deleteMany({ where: { email } });
    await database.authRateLimit.deleteMany({
      where: {
        key: { in: [
          createRateLimitKey('register-ip', ip),
          createRateLimitKey('register-account', email),
          createRateLimitKey('login', `${ip}:${email}`),
          ...(verificationToken ? [createRateLimitKey('email-verify-token', `${ip}:${verificationToken}`)] : []),
        ] },
      },
    });
  }
});
