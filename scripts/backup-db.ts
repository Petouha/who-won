// Copie cohérente de la base SQLite (même pendant que l'app tourne).
//
//   node scripts/backup-db.ts /data/backups/who-won-2026-11-10.db
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';

const dest = process.argv[2];
if (!dest) {
	console.error('Usage : node scripts/backup-db.ts <fichier-de-sauvegarde.db>');
	process.exit(1);
}
const source = process.env.DATABASE_URL ?? 'data/who-won.db';

mkdirSync(dirname(dest), { recursive: true });
const db = new Database(source, { readonly: true, fileMustExist: true });
await db.backup(dest);
db.close();
console.log(`Sauvegarde : ${source} -> ${dest}`);
