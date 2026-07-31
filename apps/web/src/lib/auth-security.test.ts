import assert from 'node:assert/strict';
import test from 'node:test';

import { getDatabase } from '@fittrack/database';

import { hashPassword, tokenHash, verifyPassword } from '@/lib/auth';
import {
  clearRateLimit,
  consumeRateLimit,
  createRateLimitKey,
  issueEmailVerificationToken,
  issuePasswordResetToken,
  resetPasswordWithToken,
  verifyEmailWithToken,
} from '@/lib/auth-security';

test('rate limit PostgreSQL la atomic va dung chung giua cac request', async () => {
  const key = createRateLimitKey('test-rate', crypto.randomUUID());
  try {
    const results = await Promise.all(Array.from({ length: 5 }, () => consumeRateLimit({
      key, scope: 'test-rate', limit: 3, windowMs: 60_000,
    })));
    assert.equal(results.filter((result) => result.allowed).length, 3);
    assert.equal(results.filter((result) => !result.allowed).length, 2);
  } finally {
    await clearRateLimit(key);
  }
});

test('reset token chi dung 1 lan va thu hoi moi session', async () => {
  const database = getDatabase();
  const email = `reset-${crypto.randomUUID()}@example.com`;
  const oldPassword = 'mat-khau-cu-123456';
  const newPassword = 'mat-khau-moi-654321';
  const user = await database.user.create({
    data: { email, passwordHash: await hashPassword(oldPassword), profile: { create: {} }, dataSnapshot: { create: {} } },
  });
  try {
    const sessionToken = crypto.randomUUID();
    await database.authSession.create({
      data: { userId: user.id, tokenHash: tokenHash(sessionToken), expiresAt: new Date(Date.now() + 60_000) },
    });
    const issued = await issuePasswordResetToken(email);
    assert.ok(issued);
    const stored = await database.passwordResetToken.findUniqueOrThrow({ where: { tokenHash: tokenHash(issued.rawToken) } });
    assert.notEqual(stored.tokenHash, issued.rawToken);

    await resetPasswordWithToken(issued.rawToken, newPassword);
    const updated = await database.user.findUniqueOrThrow({ where: { id: user.id } });
    assert.equal(await verifyPassword(oldPassword, updated.passwordHash), false);
    assert.equal(await verifyPassword(newPassword, updated.passwordHash), true);
    const session = await database.authSession.findUniqueOrThrow({ where: { tokenHash: tokenHash(sessionToken) } });
    assert.ok(session.revokedAt);
    await assert.rejects(() => resetPasswordWithToken(issued.rawToken, newPassword), /RESET_TOKEN_INVALID/);
  } finally {
    await database.user.deleteMany({ where: { id: user.id } });
  }
});

test('email verification token chi luu hash, token moi vo hieu token cu', async () => {
  const database = getDatabase();
  const email = `verify-${crypto.randomUUID()}@example.com`;
  const user = await database.user.create({
    data: { email, passwordHash: await hashPassword('mat-khau-test-123456'), profile: { create: {} }, dataSnapshot: { create: {} } },
  });
  try {
    const first = await issueEmailVerificationToken(email);
    const second = await issueEmailVerificationToken(email);
    assert.ok(first);
    assert.ok(second);
    const stored = await database.emailVerificationToken.findUniqueOrThrow({
      where: { tokenHash: tokenHash(second.rawToken) },
    });
    assert.notEqual(stored.tokenHash, second.rawToken);
    await assert.rejects(() => verifyEmailWithToken(first.rawToken), /EMAIL_VERIFICATION_TOKEN_INVALID/);
    const verified = await verifyEmailWithToken(second.rawToken);
    assert.ok(verified.emailVerifiedAt);
    await assert.rejects(() => verifyEmailWithToken(second.rawToken), /EMAIL_VERIFICATION_TOKEN_INVALID/);
  } finally {
    await database.user.deleteMany({ where: { id: user.id } });
  }
});
