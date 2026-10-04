import { randomUUID } from 'node:crypto';

import { getDatabase } from '@fittrack/database';
import type { ExerciseRequestDto } from '@fittrack/shared';
import sharp from 'sharp';

// Vercel Functions gioi han body request 4.5 MB nen giu anh goc <= 4 MB (app da nen truoc khi gui).
export const MAX_EXERCISE_PHOTO_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 40_000_000;
const STORAGE_KEY_PATTERN = /^[0-9a-f-]{36}\.webp$/;

export type StoredExercisePhoto = {
  storageKey: string;
  mimeType: 'image/webp';
  width: number;
  height: number;
};

export async function storeExercisePhoto(file: File): Promise<StoredExercisePhoto> {
  if (file.size <= 0 || file.size > MAX_EXERCISE_PHOTO_BYTES) throw new Error('PHOTO_SIZE');
  const input = Buffer.from(await file.arrayBuffer());
  try {
    const image = sharp(input, { failOn: 'error', limitInputPixels: MAX_IMAGE_PIXELS });
    const metadata = await image.metadata();
    if (!metadata.format || !['jpeg', 'png', 'webp', 'heif'].includes(metadata.format)) throw new Error('PHOTO_TYPE');
    if ((metadata.pages ?? 1) > 1) throw new Error('PHOTO_TYPE');
    const output = await image
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    const storageKey = `${randomUUID()}.webp`;
    await getDatabase().exerciseRequestPhoto.create({
      data: { storageKey, data: new Uint8Array(output.data), mimeType: 'image/webp', byteSize: output.data.byteLength },
    });
    return { storageKey, mimeType: 'image/webp', width: output.info.width, height: output.info.height };
  } catch (error) {
    if (error instanceof Error && (error.message === 'PHOTO_TYPE' || error.message === 'PHOTO_SIZE')) throw error;
    throw new Error('PHOTO_INVALID');
  }
}

export async function deleteExercisePhoto(storageKey: string) {
  if (!STORAGE_KEY_PATTERN.test(storageKey)) return;
  await getDatabase().exerciseRequestPhoto.deleteMany({ where: { storageKey } });
}

export async function readExercisePhoto(storageKey: string): Promise<Buffer> {
  if (!STORAGE_KEY_PATTERN.test(storageKey)) throw new Error('PHOTO_KEY');
  // Anh upload truoc ban nay (luu o /tmp tren may dev) k con doc duoc; production chua tung dung kieu cu.
  const stored = await getDatabase().exerciseRequestPhoto.findUnique({ where: { storageKey }, select: { data: true } });
  if (!stored) throw new Error('PHOTO_NOT_FOUND');
  return Buffer.from(stored.data);
}

type RequestRecord = {
  id: string;
  exerciseName: string;
  machineName: string | null;
  videoUrl: string | null;
  notes: string | null;
  photoStorageKey: string | null;
  status: ExerciseRequestDto['status'];
  adminNotes: string | null;
  submittedAt: Date;
  updatedAt: Date;
  reviewedAt: Date | null;
  submitter?: { id: string; email: string };
};

export function toExerciseRequestDto(record: RequestRecord): ExerciseRequestDto {
  return {
    id: record.id,
    exerciseName: record.exerciseName,
    machineName: record.machineName,
    videoUrl: record.videoUrl,
    notes: record.notes,
    hasPhoto: Boolean(record.photoStorageKey),
    status: record.status,
    adminNotes: record.adminNotes,
    submittedAt: record.submittedAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    reviewedAt: record.reviewedAt?.toISOString() ?? null,
    ...(record.submitter ? { submitter: record.submitter } : {}),
  };
}
