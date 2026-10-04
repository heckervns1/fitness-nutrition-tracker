import assert from 'node:assert/strict';
import test from 'node:test';
import { crc32, deflateSync } from 'node:zlib';

import { getDatabase } from '@fittrack/database';
import sharp from 'sharp';

import { deleteExercisePhoto, readExercisePhoto, storeExercisePhoto } from '@/lib/exercise-requests';

// PNG RGB mot mau, tu dung bang zlib de k phu thuoc API tao anh cua sharp.
function solidPng(width: number, height: number) {
  const chunk = (type: string, data: Buffer) => {
    const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4);
  header[8] = 8; header[9] = 2; // 8 bit, RGB
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: width }, () => [40, 120, 75]).flat())]);
  const pixels = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

test('anh de xuat duoc nen WebP, luu trong PostgreSQL va xoa sach', async () => {
  const png = solidPng(2400, 1200);
  const stored = await storeExercisePhoto(new File([new Uint8Array(png)], 'may-tap.png', { type: 'image/png' }));
  try {
    assert.match(stored.storageKey, /^[0-9a-f-]{36}\.webp$/);
    assert.equal(stored.width, 1600);
    const bytes = await readExercisePhoto(stored.storageKey);
    assert.equal((await sharp(bytes).metadata()).format, 'webp');
  } finally {
    await deleteExercisePhoto(stored.storageKey);
  }
  assert.equal(await getDatabase().exerciseRequestPhoto.count({ where: { storageKey: stored.storageKey } }), 0);
  await assert.rejects(readExercisePhoto(stored.storageKey));
});

test('tu choi file k phai anh', async () => {
  await assert.rejects(storeExercisePhoto(new File([new TextEncoder().encode('khong phai anh')], 'x.png', { type: 'image/png' })), /PHOTO_INVALID|PHOTO_TYPE/);
});
