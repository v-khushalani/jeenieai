import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dest = process.argv[2];
if (!dest || !path.isAbsolute(dest) || dest.startsWith(root + '/')) throw new Error('Provide an absolute staging directory outside the project.');
mkdirSync(dest, { recursive: true });
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const skipped = /(^|\/)(\.git|\.lovable|\.oj-cache|node_modules|dist|coverage|build|\.gradle)(\/|$)|(^|\/)\.env(\.|$)|(^|\/)(bun\.lockb?|package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$|^scripts\/export-independent\.mjs$|^e2e\/|^supabase\/\.temp\/|(^|\/)(local.properties|.*\.jks|.*\.keystore)$|^android\/app\/src\/main\/assets\/public\//;
for (const file of files) {
  if (skipped.test(file) || !existsSync(path.join(root, file))) continue;
  const target = path.join(dest, file);
  mkdirSync(path.dirname(target), { recursive: true });
  cpSync(path.join(root, file), target);
}
// Editor dev dependencies are injected in the working project, not the independent release.
const pkgPath = path.join(dest, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
for (const section of ['dependencies', 'devDependencies']) {
  for (const name of Object.keys(pkg[section] || {})) {
    if (name.includes('lovable')) delete pkg[section][name];
  }
}
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
cpSync(path.join(root, '.env.example'), path.join(dest, '.env.example'));
// Only explicitly public values can enter a production frontend build.
const allowed = new Set(['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_PROJECT_ID', 'VITE_VAPID_PUBLIC_KEY', 'VITE_RAZORPAY_KEY_ID', 'VITE_GA_ID', 'VITE_MIXPANEL_TOKEN', 'VITE_SENTRY_DSN']);
const env = existsSync(path.join(root, '.env')) ? readFileSync(path.join(root, '.env'), 'utf8') : '';
writeFileSync(path.join(dest, '.env.production'), env.split('\n').filter(line => allowed.has(line.split('=')[0].trim())).join('\n') + '\n');
console.log(`Prepared ${files.length} candidate source paths for independent release.`);
