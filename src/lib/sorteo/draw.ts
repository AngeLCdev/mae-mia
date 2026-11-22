/** Elige `count` ganadores únicos al azar entre min y max (inclusive). */
export function drawWinners(count: number, min: number, max: number): number[] {
	if (!Number.isInteger(count) || count < 1) {
		throw new Error('El número de ganadores debe ser un entero ≥ 1');
	}
	if (!Number.isInteger(min) || !Number.isInteger(max)) {
		throw new Error('Mínimo y máximo deben ser enteros');
	}
	if (max < min) {
		throw new Error('El máximo debe ser ≥ al mínimo');
	}

	const poolSize = max - min + 1;
	if (count > poolSize) {
		throw new Error(`Solo hay ${poolSize} números posibles en el rango`);
	}

	const pool = Array.from({ length: poolSize }, (_, i) => min + i);
	for (let i = pool.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		const a = pool[i]!;
		pool[i] = pool[j]!;
		pool[j] = a;
	}

	return pool.slice(0, count).sort((a, b) => a - b);
}
