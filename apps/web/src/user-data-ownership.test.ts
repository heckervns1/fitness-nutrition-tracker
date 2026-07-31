import assert from 'node:assert/strict';
import test from 'node:test';

import { getDatabase, Prisma } from '@fittrack/database';

import { DELETE as deleteAccount } from '@/app/api/account/route';
import { GET as getUserData, PUT as updateUserData } from '@/app/api/user-data/route';
import { hashPassword, tokenHash } from '@/lib/auth';

const profileA = {
  startingWeightKg: 63,
  goal: 'muscle_gain' as const,
  goalPace: 'moderate' as const,
  age: 24,
  heightCm: 172,
  biologicalSex: 'male' as const,
  activityLevel: 'moderate' as const,
  plannedActivities: [],
  cardioPreference: 'none' as const,
  equipmentIds: ['bodyweight'] as const,
  availableDays: ['mon', 'wed', 'fri'] as const,
  sessionDurationMinutes: 60 as const,
  trainingLocation: 'home' as const,
  selectedProgramId: 'full-body-3',
  focusMuscleGroups: [],
  focusVolumeStrategy: 'redistribute' as const,
  completedAt: new Date().toISOString(),
};

test('token user A k the doc, sua hoac xoa snapshot cua user B', async () => {
  const database = getDatabase();
  const passwordHash = await hashPassword('mat-khau-test-123456');
  const userA = await database.user.create({
    data: {
      email: `idor-a-${crypto.randomUUID()}@example.com`, passwordHash, emailVerifiedAt: new Date(),
      profile: { create: {} }, dataSnapshot: { create: { onboardingProfile: profileA as Prisma.InputJsonValue } },
    },
  });
  const profileB = { ...profileA, startingWeightKg: 88, selectedProgramId: 'private-b' };
  const userB = await database.user.create({
    data: {
      email: `idor-b-${crypto.randomUUID()}@example.com`, passwordHash, emailVerifiedAt: new Date(),
      profile: { create: {} }, dataSnapshot: { create: { onboardingProfile: profileB as Prisma.InputJsonValue } },
    },
  });
  const rawTokenA = crypto.randomUUID();
  await database.authSession.create({
    data: { userId: userA.id, tokenHash: tokenHash(rawTokenA), expiresAt: new Date(Date.now() + 60_000) },
  });
  const authHeaders = { Authorization: `Bearer ${rawTokenA}` };
  try {
    const readResponse = await getUserData(new Request(`http://localhost/api/user-data?userId=${userB.id}`, { headers: authHeaders }));
    assert.equal(readResponse.status, 200);
    const readBody = await readResponse.json() as { onboardingProfile: { startingWeightKg: number } };
    assert.equal(readBody.onboardingProfile.startingWeightKg, 63);

    const updateResponse = await updateUserData(new Request('http://localhost/api/user-data', {
      method: 'PUT',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userB.id, onboardingProfile: { ...profileA, startingWeightKg: 64 }, baseOnboardingRevision: 0 }),
    }));
    assert.equal(updateResponse.status, 200);
    const [snapshotA, snapshotB] = await Promise.all([
      database.userDataSnapshot.findUniqueOrThrow({ where: { userId: userA.id } }),
      database.userDataSnapshot.findUniqueOrThrow({ where: { userId: userB.id } }),
    ]);
    assert.equal((snapshotA.onboardingProfile as { startingWeightKg: number }).startingWeightKg, 64);
    assert.equal((snapshotB.onboardingProfile as { startingWeightKg: number }).startingWeightKg, 88);

    const deleteResponse = await deleteAccount(new Request(`http://localhost/api/account?userId=${userB.id}`, {
      method: 'DELETE', headers: authHeaders,
    }));
    assert.equal(deleteResponse.status, 204);
    assert.equal(await database.user.findUnique({ where: { id: userA.id } }), null);
    assert.ok(await database.user.findUnique({ where: { id: userB.id } }));
  } finally {
    await database.user.deleteMany({ where: { id: { in: [userA.id, userB.id] } } });
  }
});
