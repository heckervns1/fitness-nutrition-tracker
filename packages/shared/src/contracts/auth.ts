import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().email().max(320);

export const passwordSchema = z
  .string()
  .min(15, 'Mật khẩu mới cần ít nhất 15 ký tự.')
  .max(128, 'Mật khẩu tối đa 128 ký tự.');

const loginPasswordSchema = z.string().min(1).max(128);

export const registerRequestSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  acceptedPrivacyVersion: z.literal('2026-07-31'),
  acceptedHealthDisclaimerVersion: z.literal('2026-07-31'),
});

export const loginRequestSchema = z.object({ email: emailSchema, password: loginPasswordSchema });

export const forgotPasswordRequestSchema = z.object({ email: emailSchema });

export const resetPasswordRequestSchema = z.object({
  token: z.string().min(32).max(256),
  password: passwordSchema,
});

export const verifyEmailRequestSchema = z.object({ token: z.string().min(32).max(256) });

export const resendEmailVerificationRequestSchema = z.object({ email: emailSchema });

export const userRoleSchema = z.enum(['USER', 'ADMIN']);
export type UserRole = z.infer<typeof userRoleSchema>;

export const publicUserSchema = z.object({
  id: z.string().uuid(),
  email: emailSchema,
  role: userRoleSchema,
  emailVerifiedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

export type PublicUser = z.infer<typeof publicUserSchema>;

export const authResponseSchema = z.object({
  user: publicUserSchema,
  token: z.string().min(32).optional(),
});

export type AuthResponse = z.infer<typeof authResponseSchema>;

export const registrationResponseSchema = z.object({
  email: emailSchema,
  verificationRequired: z.literal(true),
  message: z.string(),
  devVerificationUrl: z.url().optional(),
});

export type RegistrationResponse = z.infer<typeof registrationResponseSchema>;
