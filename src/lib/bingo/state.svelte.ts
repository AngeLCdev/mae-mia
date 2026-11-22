import { browser } from '$app/env';
import { BINGO_MAX, BINGO_MIN, createBag, drawFrom, lastThree } from './numbers';
import { speakNumber, stopSpeaking } from './speech';

const STORAGE_KEY = 'mae-mia-bingo-v1';

type PersistedBingo = {
	drawn: number[];
	voiceEnabled: boolean;
};

function loadPersisted(): PersistedBingo | null {
	if (!browser) return null;
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const data = JSON.parse(raw) as PersistedBingo;
		if (!Array.isArray(data.drawn)) return null;
		const drawn = data.drawn.filter(
			(n) => Number.isInteger(n) && n >= BINGO_MIN && n <= BINGO_MAX
		);
		return {
			drawn: [...new Set(drawn)],
			voiceEnabled: data.voiceEnabled !== false
		};
	} catch {
		return null;
	}
}

class BingoGame {
	drawn = $state<number[]>([]);
	voiceEnabled = $state(true);
	#hydrated = false;

	constructor() {
		const saved = loadPersisted();
		if (saved) {
			this.drawn = saved.drawn;
			this.voiceEnabled = saved.voiceEnabled;
		}
	}

	get remaining(): number[] {
		const taken = new Set(this.drawn);
		return createBag().filter((n) => !taken.has(n));
	}

	get lastThree(): number[] {
		return lastThree(this.drawn);
	}

	get current(): number | null {
		return this.drawn.at(-1) ?? null;
	}

	get count(): number {
		return this.drawn.length;
	}

	get total(): number {
		return BINGO_MAX;
	}

	get isComplete(): boolean {
		return this.drawn.length >= BINGO_MAX;
	}

	#persist(): void {
		if (!browser) return;
		localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify({ drawn: this.drawn, voiceEnabled: this.voiceEnabled })
		);
	}

	/** Recarga desde localStorage en el cliente (tras montar). */
	hydrate(): void {
		if (this.#hydrated || !browser) return;
		this.#hydrated = true;
		const saved = loadPersisted();
		if (!saved) return;
		this.drawn = saved.drawn;
		this.voiceEnabled = saved.voiceEnabled;
	}

	draw(): number | null {
		const next = drawFrom(this.remaining);
		if (next === null) return null;
		this.drawn = [...this.drawn, next];
		this.#persist();
		if (this.voiceEnabled) speakNumber(next);
		return next;
	}

	undo(): void {
		if (this.drawn.length === 0) return;
		stopSpeaking();
		this.drawn = this.drawn.slice(0, -1);
		this.#persist();
	}

	reset(): void {
		stopSpeaking();
		this.drawn = [];
		this.#persist();
	}

	toggleVoice(): void {
		this.voiceEnabled = !this.voiceEnabled;
		if (!this.voiceEnabled) stopSpeaking();
		this.#persist();
	}

	isDrawn(n: number): boolean {
		return this.drawn.includes(n);
	}
}

export const bingo = new BingoGame();
