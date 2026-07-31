type PasswordResetEmail = { to: string; token: string; expiresAt: Date };
type EmailVerificationEmail = { to: string; token: string; expiresAt: Date };
type ExerciseRequestAdminEmail = { to: string; requestId: string; exerciseName: string; machineName?: string | null };

export function passwordResetUrl(token: string) {
  const base = process.env.PUBLIC_APP_URL ?? 'http://127.0.0.1:8081';
  return `${base.replace(/\/$/, '')}/forgot-password?token=${encodeURIComponent(token)}`;
}

export function emailVerificationUrl(token: string) {
  const base = process.env.PUBLIC_APP_URL ?? 'http://127.0.0.1:8081';
  return `${base.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(token)}`;
}

export function exerciseRequestAdminUrl() {
  const base = process.env.ADMIN_APP_URL ?? 'http://localhost:3000';
  return `${base.replace(/\/$/, '')}/admin/exercise-requests`;
}

async function deliverEmail(input: { to: string; subject: string; text: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.AUTH_EMAIL_FROM;
  if (!apiKey || !from) {
    if (process.env.NODE_ENV === 'production') throw new Error('AUTH_EMAIL_NOT_CONFIGURED');
    return false;
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [input.to], subject: input.subject, text: input.text }),
  });
  if (!response.ok) throw new Error(`AUTH_EMAIL_SEND_FAILED_${response.status}`);
  return true;
}

export async function sendPasswordResetEmail(input: PasswordResetEmail) {
  const resetUrl = passwordResetUrl(input.token);
  const delivered = await deliverEmail({
    to: input.to,
    subject: 'Đặt lại mật khẩu FitTrack VN',
    text: `Mở liên kết sau để đặt lại mật khẩu. Liên kết dùng một lần và hết hạn lúc ${input.expiresAt.toISOString()}:\n\n${resetUrl}\n\nNếu bạn không yêu cầu, hãy bỏ qua email này.`,
  });
  return { delivered, resetUrl };
}

export async function sendEmailVerificationEmail(input: EmailVerificationEmail) {
  const verificationUrl = emailVerificationUrl(input.token);
  const delivered = await deliverEmail({
    to: input.to,
    subject: 'Xác minh email FitTrack VN',
    text: `Mở liên kết sau để xác minh email. Liên kết dùng một lần và hết hạn lúc ${input.expiresAt.toISOString()}:\n\n${verificationUrl}\n\nNếu bạn không tạo tài khoản, hãy bỏ qua email này.`,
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
