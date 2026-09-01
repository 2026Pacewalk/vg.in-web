/**
 * Changes a password in the local JSON database.
 *
 *   node scripts/set-local-password.mjs admin@videogiri.test 'a long passphrase'
 *
 * `npm run seed:local` creates accounts with published passwords — they are
 * printed in the README and sit in the public repo. That is fine on a laptop
 * and is not fine on a domain anyone can reach, so change them straight after
 * seeding a server.
 *
 * Pass the new password as a quoted argument rather than typing it into a
 * prompt, then clear it from your shell history:
 *   history -d $(history 1)
 */
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const [email, password] = process.argv.slice(2);

if (!email || !password) {
  console.error("usage: node scripts/set-local-password.mjs <email> '<new password>'");
  process.exit(1);
}
if (password.length < 12) {
  console.error('Use at least 12 characters — this account can read every couple\'s guest list.');
  process.exit(1);
}

const DB_FILE = path.join(process.cwd(), '.localdb', 'db.json');
if (!existsSync(DB_FILE)) {
  console.error('No .localdb/db.json — run `npm run seed:local` first.');
  process.exit(1);
}

// Must match hashPassword() in src/lib/localdb/store.ts.
const SALT = 'videogiri-local-dev';
const hash = (p) => createHash('sha256').update(p + SALT).digest('hex');

const db = JSON.parse(readFileSync(DB_FILE, 'utf8'));
const user = (db.users ?? []).find((u) => u.email.toLowerCase() === email.toLowerCase());

if (!user) {
  console.error(`No account for ${email}. Accounts present:`);
  for (const u of db.users ?? []) console.error('  ' + u.email);
  process.exit(1);
}

user.password_hash = hash(password);

// Same atomic write the app uses, so a running server never reads a half file.
const tmp = `${DB_FILE}.pw.tmp`;
writeFileSync(tmp, JSON.stringify(db, null, 2));
renameSync(tmp, DB_FILE);

const profile = (db.profiles ?? []).find((p) => p.id === user.id);
console.log(`Password changed for ${user.email}${profile ? ` (${profile.role})` : ''}.`);
console.log('Restart the app so it reads the new file:  pm2 reload videogiri');
