import { browser } from '$app/env';
import {
	buildRounds,
	computeStandings,
	createTeamId,
	isTournamentComplete,
	minutesPerRound,
	type MatchResult,
	type RankingMode,
	type Round,
	type Team
} from './schedule';

const STORAGE_KEY = 'mae-mia-americanos-v1';

type Persisted = {
	teams: Team[];
	rounds: Round[];
	totalMinutes: number;
	rankingMode: RankingMode;
	standingsRevealed: boolean;
};

function load(): Persisted | null {
	if (!browser) return null;
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		return JSON.parse(raw) as Persisted;
	} catch {
		return null;
	}
}

class AmericanosGame {
	teams = $state<Team[]>([]);
	rounds = $state<Round[]>([]);
	totalMinutes = $state(120);
	rankingMode = $state<RankingMode>('points');
	standingsRevealed = $state(false);
	draftName = $state('');
	#hydrated = false;

	constructor() {
		const saved = load();
		if (!saved) return;
		this.#apply(saved);
	}

	get roundDuration(): number {
		return minutesPerRound(this.totalMinutes, this.rounds.length);
	}

	get standings() {
		return computeStandings(this.teams, this.rounds, this.rankingMode);
	}

	get teamMap(): Map<string, Team> {
		return new Map(this.teams.map((t) => [t.id, t]));
	}

	get isComplete(): boolean {
		return isTournamentComplete(this.rounds);
	}

	#apply(saved: Persisted): void {
		this.teams = saved.teams ?? [];
		this.rounds = saved.rounds ?? [];
		this.totalMinutes = saved.totalMinutes ?? 120;
		this.rankingMode = saved.rankingMode === 'games' ? 'games' : 'points';
		this.standingsRevealed = Boolean(saved.standingsRevealed);
	}

	#persist(): void {
		if (!browser) return;
		localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify({
				teams: this.teams,
				rounds: this.rounds,
				totalMinutes: this.totalMinutes,
				rankingMode: this.rankingMode,
				standingsRevealed: this.standingsRevealed
			} satisfies Persisted)
		);
	}

	hydrate(): void {
		if (this.#hydrated || !browser) return;
		this.#hydrated = true;
		const saved = load();
		if (saved) this.#apply(saved);
	}

	addTeam(name: string): void {
		const trimmed = name.trim();
		if (!trimmed) return;
		this.teams = [...this.teams, { id: createTeamId(), name: trimmed }];
		this.draftName = '';
		this.rounds = [];
		this.standingsRevealed = false;
		this.#persist();
	}

	removeTeam(id: string): void {
		this.teams = this.teams.filter((t) => t.id !== id);
		this.rounds = [];
		this.standingsRevealed = false;
		this.#persist();
	}

	setTotalMinutes(n: number): void {
		if (!Number.isFinite(n) || n <= 0) return;
		this.totalMinutes = n;
		this.#persist();
	}

	setRankingMode(mode: RankingMode): void {
		this.rankingMode = mode;
		this.#persist();
	}

	generateSchedule(): void {
		if (this.teams.length < 2) return;
		this.rounds = buildRounds(this.teams);
		this.standingsRevealed = false;
		this.#persist();
	}

	setResult(roundIndex: number, matchId: string, result: MatchResult | null): void {
		this.rounds = this.rounds.map((round) => {
			if (round.index !== roundIndex) return round;
			return {
				...round,
				matches: round.matches.map((m) => (m.id === matchId ? { ...m, result } : m))
			};
		});
		this.#persist();
	}

	revealStandings(): void {
		this.standingsRevealed = true;
		this.#persist();
	}

	hideStandings(): void {
		this.standingsRevealed = false;
		this.#persist();
	}

	resetAll(): void {
		this.teams = [];
		this.rounds = [];
		this.standingsRevealed = false;
		this.draftName = '';
		this.#persist();
	}
}

export const americanos = new AmericanosGame();
