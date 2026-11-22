export type Team = {
	id: string;
	name: string;
};

export type MatchResult = {
	gamesA: number;
	gamesB: number;
};

export type Match = {
	id: string;
	teamAId: string;
	teamBId: string;
	result: MatchResult | null;
};

export type Round = {
	index: number;
	matches: Match[];
	/** Pareja que descansa esta jornada (si el número es impar). */
	byeTeamId: string | null;
};

export type StandingRow = {
	teamId: string;
	played: number;
	won: number;
	drawn: number;
	lost: number;
	gamesFor: number;
	gamesAgainst: number;
	points: number;
};

export type RankingMode = 'points' | 'games';

/** Circle method: todos contra todos. Si hay impar, una pareja descansa por jornada. */
export function buildRounds(teams: Team[]): Round[] {
	if (teams.length < 2) return [];

	const ids = teams.map((t) => t.id);
	const byeToken = '__BYE__';
	const roster = ids.length % 2 === 0 ? [...ids] : [...ids, byeToken];
	const n = roster.length;
	const roundCount = n - 1;
	const half = n / 2;
	const fixed = roster[0]!;
	let rotating = roster.slice(1);

	const rounds: Round[] = [];

	for (let r = 0; r < roundCount; r++) {
		const circle = [fixed, ...rotating];
		const matches: Match[] = [];
		let byeTeamId: string | null = null;

		for (let i = 0; i < half; i++) {
			const a = circle[i]!;
			const b = circle[n - 1 - i]!;
			if (a === byeToken) {
				byeTeamId = b;
				continue;
			}
			if (b === byeToken) {
				byeTeamId = a;
				continue;
			}
			matches.push({
				id: `r${r + 1}-m${matches.length + 1}`,
				teamAId: a,
				teamBId: b,
				result: null
			});
		}

		rounds.push({ index: r + 1, matches, byeTeamId });

		// rotate clockwise: last goes after fixed
		const last = rotating.pop();
		if (last !== undefined) rotating = [last, ...rotating];
	}

	return rounds;
}

export function minutesPerRound(totalMinutes: number, roundCount: number): number {
	if (roundCount <= 0 || totalMinutes <= 0) return 0;
	return totalMinutes / roundCount;
}

export function formatClock(totalMinutesFromStart: number): string {
	const mins = Math.max(0, Math.round(totalMinutesFromStart));
	const h = Math.floor(mins / 60);
	const m = mins % 60;
	return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function computeStandings(
	teams: Team[],
	rounds: Round[],
	mode: RankingMode
): StandingRow[] {
	const rows = new Map<string, StandingRow>();
	for (const team of teams) {
		rows.set(team.id, {
			teamId: team.id,
			played: 0,
			won: 0,
			drawn: 0,
			lost: 0,
			gamesFor: 0,
			gamesAgainst: 0,
			points: 0
		});
	}

	for (const round of rounds) {
		for (const match of round.matches) {
			if (!match.result) continue;
			const a = rows.get(match.teamAId);
			const b = rows.get(match.teamBId);
			if (!a || !b) continue;

			const { gamesA, gamesB } = match.result;
			a.played += 1;
			b.played += 1;
			a.gamesFor += gamesA;
			a.gamesAgainst += gamesB;
			b.gamesFor += gamesB;
			b.gamesAgainst += gamesA;

			if (gamesA > gamesB) {
				a.won += 1;
				b.lost += 1;
				a.points += 3;
			} else if (gamesB > gamesA) {
				b.won += 1;
				a.lost += 1;
				b.points += 3;
			} else {
				a.drawn += 1;
				b.drawn += 1;
				a.points += 1;
				b.points += 1;
			}
		}
	}

	const list = [...rows.values()];
	list.sort((x, y) => {
		if (mode === 'games') {
			if (y.gamesFor !== x.gamesFor) return y.gamesFor - x.gamesFor;
			const diffY = y.gamesFor - y.gamesAgainst;
			const diffX = x.gamesFor - x.gamesAgainst;
			if (diffY !== diffX) return diffY - diffX;
		} else {
			if (y.points !== x.points) return y.points - x.points;
			if (y.won !== x.won) return y.won - x.won;
			const diffY = y.gamesFor - y.gamesAgainst;
			const diffX = x.gamesFor - x.gamesAgainst;
			if (diffY !== diffX) return diffY - diffX;
			if (y.gamesFor !== x.gamesFor) return y.gamesFor - x.gamesFor;
		}
		return 0;
	});

	return list;
}

export function createTeamId(): string {
	return `t-${Math.random().toString(36).slice(2, 9)}`;
}

/** True cuando hay calendario y todos los partidos tienen resultado. */
export function isTournamentComplete(rounds: Round[]): boolean {
	if (rounds.length === 0) return false;
	return rounds.every((round) => round.matches.every((match) => match.result !== null));
}
