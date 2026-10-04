import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';

import { getDatabase } from '@fittrack/database';
import type { PublicUser } from '@fittrack/shared';
import type { NextResponse } from 'next/server';

const SESSION_COOKIE = 'fittrack_session';
const SESSION_DAYS = 30;
const SCRYPT_N = 2 ** 17;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEY_LENGTH = 64;
const SCRYPT_MAX_MEMORY = 256 * 1024 * 1024;

function deriveScrypt(password: string, salt: Buffer, length: number, options: { N: number; r: number; p: number; maxmem: number }) {
  return new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, length, options, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const derived = await deriveScrypt(password, salt, SCRYPT_KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAX_MEMORY,
  });
  return ['scrypt', SCRYPT_N, SCRYPT_R, SCRYPT_P, salt.toString('base64url'), derived.toString('base64url')].join('$');
}

export async function verifyPassword(password: string, encoded: string) {
  const [algorithm, nValue, rValue, pValue, saltValue, hashValue] = encoded.split('$');
  if (algorithm !== 'scrypt' || !nValue || !rValue || !pValue || !saltValue || !hashValue) return false;
  const expected = Buffer.from(hashValue, 'base64url');
  if (expected.length !== SCRYPT_KEY_LENGTH) return false;
  const derived = await deriveScrypt(password, Buffer.from(saltValue, 'base64url'), expected.length, {
    N: Number(nValue),
    r: Number(rValue),
    p: Number(pValue),
    maxmem: SCRYPT_MAX_MEMORY,
  });
  return timingSafeEqual(derived, expected);
}

// Hash gia de email k ton tai van ton cung thoi gian scrypt nhu email that (chong do tai khoan qua timing).
let dummyPasswordHash: Promise<string> | null = null;
export async function verifyPasswordOrDummy(password: string, encoded: string | null) {
  if (encoded) return verifyPassword(password, encoded);
  dummyPasswordHash ??= hashPassword(randomBytes(24).toString('base64url'));
  await verifyPassword(password, await dummyPasswordHash);
  return false;
}

export function tokenHash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string, userAgent: string | null) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await getDatabase().authSession.create({
    data: {
      userId,
      tokenHash: tokenHash(token),
      expiresAt,
      userAgent: userAgent?.slice(0, 512) ?? null,
    },
  });
  return { token, expiresAt };
}

function cookieToken(request: Request) {
  const cookie = request.headers.get('cookie');
  if (!cookie) return null;
  const pair = cookie.split(';').map((value) => value.trim()).find((value) => value.startsWith(`${SESSION_COOKIE}=`));
  return pair ? decodeURIComponent(pair.slice(SESSION_COOKIE.length + 1)) : null;
}

export function requestSessionToken(request: Request) {
  const authorization = request.headers.get('authorization');
  if (authorization?.startsWith('Bearer ')) return authorization.slice(7).trim();
  return cookieToken(request);
}

export async function authenticateRequest(request: Request) {
  const token = requestSessionToken(request);
  if (!token) return null;
  const session = await getDatabase().authSession.findUnique({
    where: { tokenHash: tokenHash(token) },
    include: { user: true },
  });
  if (!session || session.revokedAt || session.expiresAt <= new Date() || !session.user.emailVerifiedAt) return null;
  if (Date.now() - session.lastUsedAt.getTime() > 15 * 60 * 1000) {
    void getDatabase().authSession.update({ where: { id: session.id }, data: { lastUsedAt: new Date() } });
  }
  return session;
}

export function toPublicUser(user: { id: string; email: string; role: 'USER' | 'ADMIN'; emailVerifiedAt: Date | null; createdAt: Date }): PublicUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function authenticateAdmin(request: Request) {
  const session = await authenticateRequest(request);
  return session?.user.role === 'ADMIN' ? session : null;
}

export function attachSession(response: NextResponse, request: Request, token: string, expiresAt: Date) {
  const isWeb = request.headers.get('x-client-platform') === 'web';
  if (isWeb) {
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      expires: expiresAt,
    });
  }
  return isWeb ? undefined : token;
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}
