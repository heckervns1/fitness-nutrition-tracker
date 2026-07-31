import 'dotenv/config';

import { getDatabase } from '../src/index';

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('Cach dung: pnpm admin:set <email-da-xac-minh>');

  const database = getDatabase();
  const target = await database.user.findUnique({ where: { email } });
  if (!target) throw new Error(`Khong tim thay tai khoan ${email}.`);
  if (!target.emailVerifiedAt) throw new Error('Tai khoan phai xac minh email truoc khi duoc gan quyen admin.');

  const [demoted, promoted] = await database.$transaction([
    database.user.updateMany({
      where: { role: 'ADMIN', id: { not: target.id } },
      data: { role: 'USER' },
    }),
    database.user.update({
      where: { id: target.id },
      data: { role: 'ADMIN' },
      select: { id: true, email: true, role: true, emailVerifiedAt: true },
    }),
  ]);

  console.info(JSON.stringify({ promoted, demotedAdminCount: demoted.count }, null, 2));
  await database.$disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
