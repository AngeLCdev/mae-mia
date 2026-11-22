import { rhymeFor } from './rhymes';

const DIGIT_WORDS = [
	'cero',
	'uno',
	'dos',
	'tres',
	'cuatro',
	'cinco',
	'seis',
	'siete',
	'ocho',
	'nueve'
] as const;

const NUMBER_WORDS: Record<number, string> = {
	1: 'uno',
	2: 'dos',
	3: 'tres',
	4: 'cuatro',
	5: 'cinco',
	6: 'seis',
	7: 'siete',
	8: 'ocho',
	9: 'nueve',
	10: 'diez',
	11: 'once',
	12: 'doce',
	13: 'trece',
	14: 'catorce',
	15: 'quince',
	16: 'dieciséis',
	17: 'diecisiete',
	18: 'dieciocho',
	19: 'diecinueve',
	20: 'veinte',
	21: 'veintiuno',
	22: 'veintidós',
	23: 'veintitrés',
	24: 'veinticuatro',
	25: 'veinticinco',
	26: 'veintiséis',
	27: 'veintisiete',
	28: 'veintiocho',
	29: 'veintinueve',
	30: 'treinta',
	40: 'cuarenta',
	50: 'cincuenta',
	60: 'sesenta',
	70: 'setenta',
	80: 'ochenta',
	90: 'noventa'
};

export function numberToSpanish(n: number): string {
	if (NUMBER_WORDS[n]) return NUMBER_WORDS[n];
	if (n < 1 || n > 90) return String(n);

	const tens = Math.floor(n / 10) * 10;
	const ones = n % 10;
	const tensWord = NUMBER_WORDS[tens];
	const onesWord = NUMBER_WORDS[ones];
	if (!tensWord || !onesWord) return String(n);
	return `${tensWord} y ${onesWord}`;
}

export function digitsToSpanish(n: number): string[] {
	return String(n)
		.split('')
		.map((d) => DIGIT_WORDS[Number(d)] ?? d);
}

/** Ej.: 25 → "Navidad, veinticinco, dos, cinco". */
export function announcePhrase(
	n: number,
	options: { includeDigits?: boolean; includeRhyme?: boolean } = {}
): string {
	const { includeDigits = true, includeRhyme = false } = options;
	const parts: string[] = [];
	if (includeRhyme) {
		const rhyme = rhymeFor(n);
		if (rhyme) parts.push(rhyme);
	}
	parts.push(numberToSpanish(n));
	if (includeDigits) parts.push(...digitsToSpanish(n));
	return parts.join(', ');
}

export function speakNumber(
	n: number,
	options: { includeDigits?: boolean; includeRhyme?: boolean; lang?: string } = {}
): void {
	if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

	const { includeDigits = true, includeRhyme = false, lang = 'es-ES' } = options;
	window.speechSynthesis.cancel();

	const utterance = new SpeechSynthesisUtterance(
		announcePhrase(n, { includeDigits, includeRhyme })
	);
	utterance.lang = lang;
	utterance.rate = 0.95;

	const voices = window.speechSynthesis.getVoices();
	const spanish =
		voices.find((v) => v.lang === 'es-ES') ?? voices.find((v) => v.lang.startsWith('es'));
	if (spanish) utterance.voice = spanish;

	window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
	if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
	window.speechSynthesis.cancel();
}
