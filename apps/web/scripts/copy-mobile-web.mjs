// Copy ban web cua app (Expo export trong apps/mobile/dist) vao apps/web/public
// de Next.js phuc vu app + API tren cung 1 origin (cookie same-site, k can CORS).
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.resolve(webRoot, '../mobile/dist');
const target = path.join(webRoot, 'public');

if (!existsSync(path.join(source, 'index.html'))) {
  console.error(`Khong thay ${source}/index.html. Chay "pnpm --filter @fittrack/mobile build" truoc.`);
  process.exit(1);
}

// Xoa ban copy cu (chi cac file do script nay tao ra, giu nguyen file tinh khac cua Next).
for (const entry of readdirSync(target)) {
  if (entry === '_expo' || entry === 'assets' || entry === '(app)' || entry.endsWith('.html')) {
    rmSync(path.join(target, entry), { recursive: true, force: true });
  }
}

for (const entry of readdirSync(source)) {
  // Next.js da co src/app/favicon.ico; copy them se bi trung route.
  if (entry === 'favicon.ico') continue;
  cpSync(path.join(source, entry), path.join(target, entry), { recursive: true });
}
console.log(`Da copy Expo web export vao ${target}`);
