import { browser } from '$app/env';
import { drawWinners } from './draw';

const STORAGE_KEY = 'mae-mia-sorteo-v1';

type PersistedSorteo = {
	winnerCount: number;
	min: number;
	max: number;
	winners: number[];
};

function load(): PersistedSorteo | null {
	if (!browser) return null;
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const data = JSON.parse(raw) as Partial<PersistedSorteo>;
		return {
			winnerCount: Number(data.winnerCount) || 1,
			min: Number.isInteger(data.min) ? (data.min as number) : 1,
			max: Number.isInteger(data.max) ? (data.max as number) : 100,
			winners: Array.isArray(data.winners) ? data.winners.filter(Number.isInteger) : []
		};
	} catch {
		return null;
	}
}

class SorteoGame {
	winnerCount = $state(1);
	min = $state(1);
	max = $state(100);
	winners = $state<number[]>([]);
	error = $state<string | null>(null);
	#hydrated = false;

	constructor() {
		const saved = load();
		if (!saved) return;
		this.winnerCount = saved.winnerCount;
		this.min = saved.min;
		this.max = saved.max;
		this.winners = saved.winners;
	}

	#persist(): void {
		if (!browser) return;
		localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify({
				winnerCount: this.winnerCount,
				min: this.min,
				max: this.max,
				winners: this.winners
			})
		);
	}

	hydrate(): void {
		if (this.#hydrated || !browser) return;
		this.#hydrated = true;
		const saved = load();
		if (!saved) return;
		this.winnerCount = saved.winnerCount;
		this.min = saved.min;
		this.max = saved.max;
		this.winners = saved.winners;
	}

	draw(): void {
		try {
			this.winners = drawWinners(this.winnerCount, this.min, this.max);
			this.error = null;
			this.#persist();
		} catch (err) {
			this.error = err instanceof Error ? err.message : 'No se pudo realizar el sorteo';
		}
	}

	clear(): void {
		this.winners = [];
		this.error = null;
		this.#persist();
	}

	setWinnerCount(n: number): void {
		this.winnerCount = n;
		this.#persist();
	}

	setMin(n: number): void {
		this.min = n;
		this.#persist();
	}

	setMax(n: number): void {
		this.max = n;
		this.#persist();
	}
}

export const sorteo = new SorteoGame();
