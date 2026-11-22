/**
 * Rimas familiares del bingo español.
 * Solo 1–9 y números que terminan en 5.
 */
export const BINGO_RHYMES: Record<number, string> = {
	1: 'El gallito',
	2: 'El patito',
	3: 'El trébol',
	4: 'La sillita',
	5: 'La mano abierta',
	6: 'El elefante',
	7: 'El de la suerte',
	8: 'El muñeco',
	9: 'El gato',
	15: 'La niña bonita',
	25: 'Navidad',
	35: 'Salta y brinca',
	45: 'Medio cartón',
	55: 'Los gemelos',
	65: 'La edad de oro',
	75: 'Los setenta y cinco',
	85: 'Mantenerse vivo'
};

export function rhymeFor(n: number): string | null {
	return BINGO_RHYMES[n] ?? null;
}
