import assert from 'node:assert/strict';
import test from 'node:test';

import { loginRequestSchema, publicUserSchema, registerRequestSchema, verifyEmailRequestSchema } from './auth';
import { userDataUpdateSchema } from './user-data';

test('dang ky bat buoc dong y dung phien ban hien tai', () => {
  assert.equal(registerRequestSchema.safeParse({ email: 'a@example.com', password: '123456789012345' }).success, false);
  assert.equal(registerRequestSchema.safeParse({
    email: 'a@example.com', password: '123456789012345',
    acceptedPrivacyVersion: '2026-07-31', acceptedHealthDisclaimerVersion: '2026-07-31',
  }).success, true);
});

test('dang nhap k bi buoc gui lai dong y', () => {
  assert.equal(loginRequestSchema.safeParse({ email: 'a@example.com', password: 'mat-khau-cu' }).success, true);
});

test('public user phai noi ro trang thai verify email', () => {
  assert.equal(publicUserSchema.safeParse({
    id: crypto.randomUUID(), email: 'a@example.com', role: 'USER', emailVerifiedAt: null,
    createdAt: new Date().toISOString(),
  }).success, true);
  assert.equal(verifyEmailRequestSchema.safeParse({ token: 'a'.repeat(32) }).success, true);
  assert.equal(verifyEmailRequestSchema.safeParse({ token: 'ngan' }).success, false);
});

test('sync yeu cau base revision tuong ung', () => {
  const missing = userDataUpdateSchema.safeParse({ onboardingProfile: null });
  assert.equal(missing.success, false);
  assert.equal(userDataUpdateSchema.safeParse({ onboardingProfile: null, baseOnboardingRevision: 2 }).success, true);
});
