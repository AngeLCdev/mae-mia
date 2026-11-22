export const BINGO_MIN = 1;
export const BINGO_MAX = 90;

export function createBag(min = BINGO_MIN, max = BINGO_MAX): number[] {
	return Array.from({ length: max - min + 1 }, (_, i) => min + i);
}

/** Saca un número al azar de la bolsa restante. */
export function drawFrom(remaining: readonly number[]): number | null {
	if (remaining.length === 0) return null;
	const index = Math.floor(Math.random() * remaining.length);
	return remaining[index] ?? null;
}

export function lastThree(drawn: readonly number[]): number[] {
	return drawn.slice(-3).reverse();
}
