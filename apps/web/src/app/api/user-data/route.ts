import { getDatabase, Prisma } from '@fittrack/database';
import { userDataUpdateSchema } from '@fittrack/shared';
import { NextResponse } from 'next/server';

import { authenticateRequest } from '@/lib/auth';
import { jsonError, preflight, readJson, requestOriginIsAllowed, withCors } from '@/lib/http';

export function OPTIONS(request: Request) {
  return preflight(request);
}

export async function GET(request: Request) {
  const session = await authenticateRequest(request);
  if (!session) return jsonError(request, 'Bạn cần đăng nhập.', 401);
  const snapshot = await getDatabase().userDataSnapshot.findUnique({ where: { userId: session.userId } });
  return withCors(NextResponse.json({
    onboardingProfile: snapshot?.onboardingProfile ?? null,
    fitnessData: snapshot?.fitnessData ?? null,
    updatedAt: snapshot?.updatedAt.toISOString() ?? null,
    onboardingRevision: snapshot?.onboardingRevision ?? 0,
    fitnessRevision: snapshot?.fitnessRevision ?? 0,
  }), request);
}

function asJson(value: unknown) {
  if (value === null) return Prisma.DbNull;
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export async function PUT(request: Request) {
  if (!requestOriginIsAllowed(request)) return jsonError(request, 'Nguồn gửi yêu cầu không được phép.', 403);
  const session = await authenticateRequest(request);
  if (!session) return jsonError(request, 'Bạn cần đăng nhập.', 401);
  try {
    const parsed = userDataUpdateSchema.safeParse(await readJson(request));
    if (!parsed.success) return jsonError(request, parsed.error.issues[0]?.message ?? 'Dữ liệu đồng bộ không hợp lệ.', 400);
    const hasProfile = Object.prototype.hasOwnProperty.call(parsed.data, 'onboardingProfile');
    const hasFitnessData = Object.prototype.hasOwnProperty.call(parsed.data, 'fitnessData');
    if (hasProfile && parsed.data.baseOnboardingRevision === undefined) return jsonError(request, 'Thiếu revision hồ sơ.', 428);
    if (hasFitnessData && parsed.data.baseFitnessRevision === undefined) return jsonError(request, 'Thiếu revision dữ liệu tập luyện.', 428);

    const snapshot = await getDatabase().$transaction(async (tx) => {
      await tx.userDataSnapshot.upsert({ where: { userId: session.userId }, create: { userId: session.userId }, update: {} });
      if (hasProfile) {
        const result = await tx.userDataSnapshot.updateMany({
          where: { userId: session.userId, onboardingRevision: parsed.data.baseOnboardingRevision },
          data: { onboardingProfile: asJson(parsed.data.onboardingProfile), onboardingRevision: { increment: 1 } },
        });
        if (result.count !== 1) throw new Error('SYNC_CONFLICT');
      }
      if (hasFitnessData) {
        const result = await tx.userDataSnapshot.updateMany({
          where: { userId: session.userId, fitnessRevision: parsed.data.baseFitnessRevision },
          data: { fitnessData: asJson(parsed.data.fitnessData), fitnessRevision: { increment: 1 } },
        });
        if (result.count !== 1) throw new Error('SYNC_CONFLICT');
      }
      return tx.userDataSnapshot.findUniqueOrThrow({ where: { userId: session.userId } });
    });
    return withCors(NextResponse.json({
      updatedAt: snapshot.updatedAt.toISOString(),
      onboardingRevision: snapshot.onboardingRevision,
      fitnessRevision: snapshot.fitnessRevision,
    }), request);
  } catch (error) {
    if (error instanceof Error && error.message === 'SYNC_CONFLICT') {
      const current = await getDatabase().userDataSnapshot.findUnique({ where: { userId: session.userId } });
      return withCors(NextResponse.json({
        error: 'Dữ liệu đã thay đổi trên thiết bị khác. Hãy tải lại trước khi tiếp tục.',
        code: 'SYNC_CONFLICT',
        onboardingRevision: current?.onboardingRevision ?? 0,
        fitnessRevision: current?.fitnessRevision ?? 0,
      }, { status: 409 }), request);
    }
    if (error instanceof Error && error.message === 'UNSUPPORTED_MEDIA_TYPE') return jsonError(request, 'Chỉ chấp nhận JSON.', 415);
    if (error instanceof Error && error.message === 'PAYLOAD_TOO_LARGE') return jsonError(request, 'Dữ liệu đồng bộ vượt quá 1.5 MB.', 413);
    console.error('user_data_sync_failed', error);
    return jsonError(request, 'Không thể đồng bộ dữ liệu lúc này.', 500);
  }
}
