// Script de démo : peuple la base avec des joueurs et matchs factices réalistes.
// Usage : npx tsx scripts/seed-demo.ts
import Database from 'better-sqlite3';

const sqlite = new Database(process.env.DATABASE_URL ?? 'data/who-won.db');
sqlite.pragma('foreign_keys = ON');

// Nettoyer les données de démo existantes (garder les équipes)
sqlite.prepare('DELETE FROM match').run();
sqlite.prepare('DELETE FROM player').run();

// Joueurs
const names = ['rachid', 'moh', 'nadir', 'soheib', 'karim', 'yanis'];
const ids: Record<string, number> = {};
const insPlayer = sqlite.prepare('INSERT INTO player (name) VALUES (?)');
for (const n of names) ids[n] = (insPlayer.run(n).lastInsertRowid) as number;

// Équipes : lookup par nom exact, fallback sur une équipe au hasard bien notée
const teamCache = new Map<string, { id: number; overall: number }>();
const findTeam = sqlite.prepare('SELECT id, overall FROM team WHERE name = ?');
const anyTeam = sqlite.prepare('SELECT id, overall FROM team ORDER BY overall DESC LIMIT 1').get() as { id: number; overall: number };
const T = (name: string) => {
	if (!teamCache.has(name)) {
		const t = findTeam.get(name) as { id: number; overall: number } | undefined;
		teamCache.set(name, t ?? anyTeam);
	}
	return teamCache.get(name)!;
};

// Matchs factices sur les 10 derniers jours
const now = Math.floor(Date.now() / 1000);
const day = 86400;
const games: [string, string, string, string, number, number, number | null, number | null][] = [
	['rachid', 'moh', 'Real Madrid', 'FC Barcelona', 3, 1, null, null],
	['moh', 'nadir', 'Paris Saint-Germain', 'Manchester City', 2, 2, 4, 3],
	['soheib', 'rachid', 'Bayern München', 'Liverpool FC', 0, 2, null, null],
	['karim', 'yanis', 'Arsenal FC', 'Inter Milan', 1, 0, null, null],
	['nadir', 'soheib', 'AC Milan', 'Borussia Dortmund', 1, 1, 5, 4],
	['rachid', 'karim', 'Real Madrid', 'Atlético Madrid', 2, 0, null, null],
	['moh', 'soheib', 'Chelsea FC', 'Juventus', 3, 2, null, null],
	['yanis', 'nadir', 'Manchester United', 'Al Nassr FC', 1, 4, null, null],
	['rachid', 'moh', 'Paris Saint-Germain', 'Real Madrid', 1, 1, 3, 5],
	['soheib', 'karim', 'Liverpool FC', 'Arsenal FC', 2, 3, null, null],
	['moh', 'yanis', 'Manchester City', 'Bayern München', 2, 1, null, null],
	['nadir', 'rachid', 'Borussia Dortmund', 'FC Barcelona', 0, 1, null, null],
	['karim', 'moh', 'Inter Milan', 'AC Milan', 1, 2, null, null],
	['soheib', 'yanis', 'Juventus', 'Chelsea FC', 0, 0, 2, 4],
	['rachid', 'soheib', 'Real Madrid', 'Manchester City', 4, 2, null, null],
	['nadir', 'moh', 'Atlético Madrid', 'Liverpool FC', 1, 1, null, null],
	['yanis', 'karim', 'Al Nassr FC', 'Arsenal FC', 2, 2, 6, 5],
	['moh', 'rachid', 'FC Barcelona', 'Paris Saint-Germain', 0, 3, null, null],
	['soheib', 'nadir', 'Bayern München', 'Borussia Dortmund', 3, 1, null, null],
	['karim', 'rachid', 'Chelsea FC', 'Real Madrid', 1, 2, null, null]
];

const insMatch = sqlite.prepare(`
	INSERT INTO match (played_at, home_player_id, away_player_id, home_team_id, away_team_id,
		home_goals, away_goals, home_pens, away_pens, home_rating, away_rating, created_by)
	VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

let inserted = 0;
for (let i = 0; i < games.length; i++) {
	const [h, a, ht, at, hg, ag, hp, ap] = games[i];
	const hTeam = T(ht);
	const aTeam = T(at);
	const playedAt = now - (games.length - i) * day - Math.floor(Math.random() * 3600 * 12);
	insMatch.run(playedAt, ids[h], ids[a], hTeam.id, aTeam.id, hg, ag, hp, ap, hTeam.overall, aTeam.overall, ids[h]);
	inserted++;
}

console.log(`✅ ${names.length} joueurs, ${inserted} matchs factices insérés.`);
