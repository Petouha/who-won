import { describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { openDatabase } from './connection.ts';
import { importTeams } from './import-teams.ts';
import { match, player, team } from './schema.ts';

const row = (sourceId: number, name: string, overall = 80) => ({ sourceId, name, league: 'L', overall, attack: overall, midfield: overall, defence: overall });

describe('importTeams', () => {
	it('adds, updates, removes unplayed teams and keeps played ones', () => {
		const db = openDatabase(':memory:');
		expect(importTeams(db, [row(1, 'A'), row(2, 'B'), row(3, 'C')])).toEqual({ added: 3, updated: 0, removed: 0, keptBecausePlayed: 0 });

		db.insert(player).values([{ name: 'P1' }, { name: 'P2' }]).run();
		const teamB = db.select().from(team).where(eq(team.sourceId, 2)).get()!;
		const teamA = db.select().from(team).where(eq(team.sourceId, 1)).get()!;
		db.insert(match).values({ homePlayerId: 1, awayPlayerId: 2, homeTeamId: teamA.id, awayTeamId: teamB.id, homeGoals: 1, awayGoals: 0, homeRating: 80, awayRating: 80 }).run();

		// CSV : A modifiée, B et C disparues, D nouvelle
		const r = importTeams(db, [row(1, 'A bis', 90), row(4, 'D')]);
		expect(r).toEqual({ added: 1, updated: 1, removed: 1, keptBecausePlayed: 1 }); // C supprimée, B gardée (jouée)

		const names = db.select({ n: team.name }).from(team).all().map((t) => t.n).sort();
		expect(names).toEqual(['A bis', 'B', 'D']);
		expect(db.select().from(team).where(eq(team.sourceId, 1)).get()).toMatchObject({ id: teamA.id, overall: 90 }); // même id
		expect(db.select().from(match).get()).toMatchObject({ homeRating: 80, homeTeamId: teamA.id }); // historique intact
	});
	it('is idempotent and rejects empty or duplicated input', () => {
		const db = openDatabase(':memory:');
		importTeams(db, [row(1, 'A')]);
		expect(importTeams(db, [row(1, 'A')])).toEqual({ added: 0, updated: 1, removed: 0, keptBecausePlayed: 0 });
		expect(() => importTeams(db, [])).toThrow(/aucune équipe/);
		expect(() => importTeams(db, [row(1, 'A'), row(1, 'A2')])).toThrow(/plusieurs fois/);
	});
});
