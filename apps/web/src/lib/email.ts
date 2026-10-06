import nodemailer from 'nodemailer';

type PasswordResetEmail = { to: string; token: string; expiresAt: Date };
type EmailVerificationEmail = { to: string; token: string; expiresAt: Date };
type ExerciseRequestAdminEmail = { to: string; requestId: string; exerciseName: string; machineName?: string | null };

// Vercel tu dat VERCEL_PROJECT_PRODUCTION_URL (k co https://); dung lam mac dinh neu chua set PUBLIC_APP_URL.
function publicAppUrl() {
  if (process.env.PUBLIC_APP_URL) return process.env.PUBLIC_APP_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return 'http://127.0.0.1:8081';
}

export function passwordResetUrl(token: string) {
  const base = publicAppUrl();
  return `${base.replace(/\/$/, '')}/forgot-password?token=${encodeURIComponent(token)}`;
}

export function emailVerificationUrl(token: string) {
  const base = publicAppUrl();
  return `${base.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(token)}`;
}

export function exerciseRequestAdminUrl() {
  const base = process.env.ADMIN_APP_URL ?? (process.env.PUBLIC_APP_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL ? publicAppUrl() : 'http://localhost:3000');
  return `${base.replace(/\/$/, '')}/admin/exercise-requests`;
}

function formatExpiry(date: Date) {
  return date.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
}

type OutgoingEmail = { to: string; subject: string; text: string };

let smtpTransport: ReturnType<typeof nodemailer.createTransport> | null = null;

// SMTP (vd Gmail + App Password) gui duoc toi moi dia chi ma k can domain rieng -> hop cho demo/do an.
// SMTP_URL vi du: smtps://ban%40gmail.com:app-password@smtp.gmail.com:465
function getSmtpTransport() {
  if (smtpTransport) return smtpTransport;
  const url = process.env.SMTP_URL;
  if (url) {
    smtpTransport = nodemailer.createTransport(url);
    return smtpTransport;
  }
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  const port = Number(process.env.SMTP_PORT ?? 465);
  smtpTransport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? '' } : undefined,
  });
  return smtpTransport;
}

async function deliverEmail(input: OutgoingEmail) {
  const from = process.env.AUTH_EMAIL_FROM ?? process.env.SMTP_USER;
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey && from) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [input.to], subject: input.subject, text: input.text }),
    });
    if (!response.ok) throw new Error(`AUTH_EMAIL_SEND_FAILED_${response.status}`);
    return true;
  }
  const transport = getSmtpTransport();
  if (transport && from) {
    await transport.sendMail({ from, to: input.to, subject: input.subject, text: input.text });
    return true;
  }
  if (process.env.NODE_ENV === 'production') throw new Error('AUTH_EMAIL_NOT_CONFIGURED');
  return false;
}

export async function sendPasswordResetEmail(input: PasswordResetEmail) {
  const resetUrl = passwordResetUrl(input.token);
  const delivered = await deliverEmail({
    to: input.to,
    subject: 'Đặt lại mật khẩu FitTrack VN',
    text: `Chào bạn,\n\nBấm vào liên kết dưới đây để đặt mật khẩu mới cho tài khoản FitTrack VN:\n\n${resetUrl}\n\nLiên kết chỉ dùng được một lần, hết hạn lúc ${formatExpiry(input.expiresAt)}.\n\nNếu bạn không yêu cầu đổi mật khẩu, cứ bỏ qua email này.`,
  });
  return { delivered, resetUrl };
}

export async function sendEmailVerificationEmail(input: EmailVerificationEmail) {
  const verificationUrl = emailVerificationUrl(input.token);
  const delivered = await deliverEmail({
    to: input.to,
    subject: 'Xác minh email FitTrack VN',
    text: `Chào bạn,\n\nCảm ơn bạn đã đăng ký FitTrack VN. Bấm vào liên kết dưới đây để xác minh email:\n\n${verificationUrl}\n\nLiên kết chỉ dùng được một lần, hết hạn lúc ${formatExpiry(input.expiresAt)}.\n\nNếu bạn không đăng ký, cứ bỏ qua email này.`,
  });
  return { delivered, verificationUrl };
}

export async function sendExerciseRequestAdminEmail(input: ExerciseRequestAdminEmail) {
  const adminUrl = exerciseRequestAdminUrl();
  const delivered = await deliverEmail({
    to: input.to,
    subject: `Đề xuất bài tập mới: ${input.exerciseName}`,
    text: `Có đề xuất bài tập mới cần xem xét.\n\nBài tập: ${input.exerciseName}\nMáy tập: ${input.machineName || 'Không cung cấp'}\nMã yêu cầu: ${input.requestId}\n\nMở hàng chờ quản trị: ${adminUrl}\n\nChỉ phê duyệt sau khi đã kiểm tra nhóm cơ, thiết bị, kỹ thuật và nguồn media.`,
  });
  return { delivered, adminUrl };
}
