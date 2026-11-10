import { and, not, notInArray, sql } from 'drizzle-orm';
import type { Db } from './connection.ts';
import { match, team } from './schema.ts';
import type { TeamRow } from '../../sofifa/teams-csv.ts';

export interface ImportSummary {
	added: number;
	updated: number;
	removed: number;
	/** Équipes absentes du CSV mais gardées parce qu'elles ont été jouées dans un match. */
	keptBecausePlayed: number;
}

/**
 * Aligne la table `team` sur le CSV, par id sofifa :
 * ajoute les nouvelles équipes, met à jour les notes, supprime celles qui ne sont plus dans le CSV
 * (sauf si un match les référence : l'historique prime).
 */
export function importTeams(db: Db, rows: TeamRow[]): ImportSummary {
	const ids = rows.map((r) => r.sourceId);
	if (new Set(ids).size !== ids.length) throw new Error('Le CSV contient plusieurs fois le même id d’équipe.');
	if (rows.length === 0) throw new Error('Le CSV ne contient aucune équipe.');

	const playedTeam = sql`${team.id} IN (SELECT ${match.homeTeamId} FROM ${match} UNION SELECT ${match.awayTeamId} FROM ${match})`;

	return db.transaction((tx) => {
		const known = new Set(tx.select({ id: team.sourceId }).from(team).all().map((t) => t.id));
		for (const r of rows) {
			tx.insert(team)
				.values(r)
				.onConflictDoUpdate({
					target: team.sourceId,
					set: { name: r.name, league: r.league, overall: r.overall, attack: r.attack, midfield: r.midfield, defence: r.defence, updatedAt: sql`(unixepoch())` }
				})
				.run();
		}
		const stale = and(notInArray(team.sourceId, ids));
		const keptBecausePlayed = tx.select({ id: team.id }).from(team).where(and(stale, playedTeam)).all().length;
		const removed = tx.delete(team).where(and(stale, not(playedTeam))).run().changes;
		return {
			added: rows.filter((r) => !known.has(r.sourceId)).length,
			updated: rows.filter((r) => known.has(r.sourceId)).length,
			removed,
			keptBecausePlayed
		};
	});
}
