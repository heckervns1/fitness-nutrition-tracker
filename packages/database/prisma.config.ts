import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Migrate can ket noi truc tiep (Neon: DIRECT_URL k qua pgbouncer); runtime van dung DATABASE_URL.
    url: process.env.DIRECT_URL || env('DATABASE_URL'),
  },
});
