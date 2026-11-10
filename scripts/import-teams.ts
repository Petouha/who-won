// Charge data/team_ratings.csv dans la base. À lancer à la main, une seule fois (ou si le CSV change).
//
//   npm run teams:import                 # base data/who-won.db (ou DATABASE_URL)
//   npm run teams:import -- autre.csv    # autre fichier CSV
import { readFileSync } from 'node:fs';
import { openDatabase } from '../src/lib/server/db/connection.ts';
import { importTeams } from '../src/lib/server/db/import-teams.ts';
import { parseTeamsCsv } from '../src/lib/sofifa/teams-csv.ts';

const csv = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'data/team_ratings.csv';
const dbFile = process.env.DATABASE_URL ?? 'data/who-won.db';

const rows = parseTeamsCsv(readFileSync(csv, 'utf-8'));
const summary = importTeams(openDatabase(dbFile), rows);

console.log(`Base : ${dbFile} · CSV : ${csv} (${rows.length} équipes)`);
console.log(`  ${summary.added} ajoutées · ${summary.updated} mises à jour · ${summary.removed} supprimées`);
if (summary.keptBecausePlayed) console.log(`  ${summary.keptBecausePlayed} absente(s) du CSV mais gardée(s) car déjà jouée(s) dans un match`);
