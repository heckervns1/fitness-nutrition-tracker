import { randomBytes } from 'node:crypto';

import { getDatabase, Prisma } from '@fittrack/database';

import { hashPassword, tokenHash } from '@/lib/auth';

type RateLimitInput = {
  key: string;
  scope: string;
  limit: number;
  windowMs: number;
};

export function createRateLimitKey(scope: string, identity: string) {
  return tokenHash(`${scope}:${identity}`);
}

export async function consumeRateLimit(input: RateLimitInput) {
  const now = new Date();
  const cutoff = new Date(now.getTime() - input.windowMs);
  const rows = await getDatabase().$queryRaw<Array<{ attemptCount: number; windowStart: Date }>>(Prisma.sql`
    INSERT INTO "auth_rate_limits" ("key", "scope", "window_start", "attempt_count", "updated_at")
    VALUES (${input.key}, ${input.scope}, ${now}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "attempt_count" = CASE
        WHEN "auth_rate_limits"."window_start" <= ${cutoff} THEN 1
        ELSE "auth_rate_limits"."attempt_count" + 1
      END,
      "window_start" = CASE
        WHEN "auth_rate_limits"."window_start" <= ${cutoff} THEN ${now}
        ELSE "auth_rate_limits"."window_start"
      END,
      "updated_at" = ${now}
    RETURNING "attempt_count" AS "attemptCount", "window_start" AS "windowStart"
  `);
  const bucket = rows[0];
  if (!bucket) throw new Error('RATE_LIMIT_STATE_MISSING');
  return {
    allowed: bucket.attemptCount <= input.limit,
    remaining: Math.max(0, input.limit - bucket.attemptCount),
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.windowStart.getTime() + input.windowMs - now.getTime()) / 1000)),
  };
}

export async function clearRateLimit(key: string) {
  await getDatabase().authRateLimit.deleteMany({ where: { key } });
}

export async function issuePasswordResetToken(email: string) {
  const rawToken = randomBytes(32).toString('base64url');
  const user = await getDatabase().user.findUnique({ where: { email }, select: { id: true, email: true } });
  if (!user) return null;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 30 * 60 * 1000);
  await getDatabase().$transaction([
    getDatabase().passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: now } }),
    getDatabase().passwordResetToken.create({ data: { userId: user.id, tokenHash: tokenHash(rawToken), expiresAt } }),
  ]);
  return { rawToken, expiresAt, user };
}

export async function issueEmailVerificationToken(email: string) {
  const rawToken = randomBytes(32).toString('base64url');
  const user = await getDatabase().user.findUnique({
    where: { email },
    select: { id: true, email: true, emailVerifiedAt: true },
  });
  if (!user || user.emailVerifiedAt) return null;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  await getDatabase().$transaction([
    getDatabase().emailVerificationToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: now },
    }),
    getDatabase().emailVerificationToken.create({
      data: { userId: user.id, tokenHash: tokenHash(rawToken), expiresAt },
    }),
  ]);
  return { rawToken, expiresAt, user };
}

export async function verifyEmailWithToken(rawToken: string) {
  const now = new Date();
  return getDatabase().$transaction(async (tx) => {
    const token = await tx.emailVerificationToken.findUnique({
      where: { tokenHash: tokenHash(rawToken) },
      select: { id: true, userId: true, expiresAt: true, usedAt: true },
    });
    if (!token || token.usedAt || token.expiresAt <= now) throw new Error('EMAIL_VERIFICATION_TOKEN_INVALID');
    const claimed = await tx.emailVerificationToken.updateMany({
      where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now },
    });
    if (claimed.count !== 1) throw new Error('EMAIL_VERIFICATION_TOKEN_INVALID');
    const user = await tx.user.update({
      where: { id: token.userId },
      data: { emailVerifiedAt: now },
    });
    await tx.emailVerificationToken.updateMany({
      where: { userId: token.userId, usedAt: null },
      data: { usedAt: now },
    });
    return user;
  });
}

export async function resetPasswordWithToken(rawToken: string, password: string) {
  const passwordHash = await hashPassword(password);
  const now = new Date();
  return getDatabase().$transaction(async (tx) => {
    const token = await tx.passwordResetToken.findUnique({
      where: { tokenHash: tokenHash(rawToken) },
      select: { id: true, userId: true, expiresAt: true, usedAt: true },
    });
    if (!token || token.usedAt || token.expiresAt <= now) throw new Error('RESET_TOKEN_INVALID');
    const claimed = await tx.passwordResetToken.updateMany({
      where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now },
    });
    if (claimed.count !== 1) throw new Error('RESET_TOKEN_INVALID');
    await tx.user.update({ where: { id: token.userId }, data: { passwordHash } });
    await tx.authSession.updateMany({ where: { userId: token.userId, revokedAt: null }, data: { revokedAt: now } });
    await tx.passwordResetToken.updateMany({ where: { userId: token.userId, usedAt: null }, data: { usedAt: now } });
    return { userId: token.userId };
  });
}
