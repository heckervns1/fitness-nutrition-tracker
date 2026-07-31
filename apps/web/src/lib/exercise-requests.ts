import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { ExerciseRequestDto } from '@fittrack/shared';
import sharp from 'sharp';

export const MAX_EXERCISE_PHOTO_BYTES = 6 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 40_000_000;
const STORAGE_KEY_PATTERN = /^[0-9a-f-]{36}\.webp$/;

function uploadDirectory() {
  if (process.env.EXERCISE_UPLOAD_DIR) {
    if (!path.isAbsolute(process.env.EXERCISE_UPLOAD_DIR)) throw new Error('EXERCISE_UPLOAD_DIR_MUST_BE_ABSOLUTE');
    return process.env.EXERCISE_UPLOAD_DIR;
  }
  // Local prototype dung /tmp; production phai set storage tuyet doi va ben vung.
  return '/tmp/fittrack-exercise-requests';
}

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
    await mkdir(uploadDirectory(), { recursive: true });
    await writeFile(path.join(/*turbopackIgnore: true*/ uploadDirectory(), storageKey), output.data, { flag: 'wx' });
    return { storageKey, mimeType: 'image/webp', width: output.info.width, height: output.info.height };
  } catch (error) {
    if (error instanceof Error && (error.message === 'PHOTO_TYPE' || error.message === 'PHOTO_SIZE')) throw error;
    throw new Error('PHOTO_INVALID');
  }
}

export async function deleteExercisePhoto(storageKey: string) {
  if (!STORAGE_KEY_PATTERN.test(storageKey)) return;
  await unlink(path.join(/*turbopackIgnore: true*/ uploadDirectory(), storageKey)).catch(() => undefined);
}

export async function readExercisePhoto(storageKey: string) {
  if (!STORAGE_KEY_PATTERN.test(storageKey)) throw new Error('PHOTO_KEY');
  return readFile(path.join(/*turbopackIgnore: true*/ uploadDirectory(), storageKey));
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
