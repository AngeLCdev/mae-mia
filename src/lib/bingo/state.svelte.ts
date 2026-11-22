import { browser } from '$app/env';
import { BINGO_MAX, BINGO_MIN, createBag, drawFrom, lastThree } from './numbers';
import { speakNumber, stopSpeaking } from './speech';

const STORAGE_KEY = 'mae-mia-bingo-v2';
export const MAX_BALLS_PRESETS = [75, 90] as const;
export const MAX_BALLS_LIMIT = 90;

type PersistedBingo = {
	drawn: number[];
	voiceEnabled: boolean;
	announceDigits: boolean;
	announceRhymes: boolean;
	maxBalls: number;
};

function clampMax(n: number): number {
	if (!Number.isInteger(n)) return BINGO_MAX;
	return Math.min(MAX_BALLS_LIMIT, Math.max(10, n));
}

function loadPersisted(): PersistedBingo | null {
	if (!browser) return null;
	try {
		const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('mae-mia-bingo-v1');
		if (!raw) return null;
		const data = JSON.parse(raw) as Partial<PersistedBingo>;
		if (!Array.isArray(data.drawn)) return null;
		const maxBalls = clampMax(data.maxBalls ?? BINGO_MAX);
		const drawn = data.drawn.filter(
			(n) => Number.isInteger(n) && n >= BINGO_MIN && n <= maxBalls
		);
		return {
			drawn: [...new Set(drawn)],
			voiceEnabled: data.voiceEnabled !== false,
			announceDigits: data.announceDigits !== false,
			announceRhymes: data.announceRhymes === true,
			maxBalls
		};
	} catch {
		return null;
	}
}

class BingoGame {
	drawn = $state<number[]>([]);
	voiceEnabled = $state(true);
	announceDigits = $state(true);
	announceRhymes = $state(false);
	maxBalls = $state(BINGO_MAX);
	#hydrated = false;

	constructor() {
		const saved = loadPersisted();
		if (saved) {
			this.drawn = saved.drawn;
			this.voiceEnabled = saved.voiceEnabled;
			this.announceDigits = saved.announceDigits;
			this.announceRhymes = saved.announceRhymes;
			this.maxBalls = saved.maxBalls;
		}
	}

	get remaining(): number[] {
		const taken = new Set(this.drawn);
		return createBag(BINGO_MIN, this.maxBalls).filter((n) => !taken.has(n));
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
		return this.maxBalls;
	}

	get isComplete(): boolean {
		return this.drawn.length >= this.maxBalls;
	}

	#persist(): void {
		if (!browser) return;
		localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify({
				drawn: this.drawn,
				voiceEnabled: this.voiceEnabled,
				announceDigits: this.announceDigits,
				announceRhymes: this.announceRhymes,
				maxBalls: this.maxBalls
			})
		);
	}

	hydrate(): void {
		if (this.#hydrated || !browser) return;
		this.#hydrated = true;
		const saved = loadPersisted();
		if (!saved) return;
		this.drawn = saved.drawn;
		this.voiceEnabled = saved.voiceEnabled;
		this.announceDigits = saved.announceDigits;
		this.announceRhymes = saved.announceRhymes;
		this.maxBalls = saved.maxBalls;
	}

	draw(): number | null {
		const next = drawFrom(this.remaining);
		if (next === null) return null;
		this.drawn = [...this.drawn, next];
		this.#persist();
		if (this.voiceEnabled) {
			speakNumber(next, {
				includeDigits: this.announceDigits,
				includeRhyme: this.announceRhymes
			});
		}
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

	setVoiceEnabled(enabled: boolean): void {
		this.voiceEnabled = enabled;
		if (!enabled) stopSpeaking();
		this.#persist();
	}

	setAnnounceDigits(enabled: boolean): void {
		this.announceDigits = enabled;
		this.#persist();
	}

	setAnnounceRhymes(enabled: boolean): void {
		this.announceRhymes = enabled;
		this.#persist();
	}

	/**
	 * Cambia el máximo de bolas. Si hay partida en curso y el máximo cambia,
	 * reinicia la bolsa (el llamador debe confirmar).
	 */
	setMaxBalls(max: number): void {
		const next = clampMax(max);
		if (next === this.maxBalls) return;
		stopSpeaking();
		this.maxBalls = next;
		this.drawn = this.drawn.filter((n) => n <= next);
		this.#persist();
	}

	isDrawn(n: number): boolean {
		return this.drawn.includes(n);
	}
}

export const bingo = new BingoGame();
