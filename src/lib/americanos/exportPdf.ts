import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import {
	computeStandings,
	type RankingMode,
	type Round,
	type Team
} from './schedule';

let fontsReady = false;

function ensureFonts(): void {
	if (fontsReady) return;
	pdfMake.addVirtualFileSystem(pdfFonts);
	fontsReady = true;
}

function teamLabel(teams: Team[], id: string): string {
	return teams.find((t) => t.id === id)?.name ?? '—';
}

function todayStamp(): string {
	const d = new Date();
	const dd = String(d.getDate()).padStart(2, '0');
	const mm = String(d.getMonth() + 1).padStart(2, '0');
	const yyyy = d.getFullYear();
	return `${yyyy}-${mm}-${dd}`;
}

export async function exportAmericanosPdf(input: {
	teams: Team[];
	rounds: Round[];
	rankingMode: RankingMode;
	totalMinutes: number;
}): Promise<void> {
	ensureFonts();

	const { teams, rounds, rankingMode, totalMinutes } = input;
	const standings = computeStandings(teams, rounds, rankingMode);
	const modeLabel =
		rankingMode === 'points' ? 'Puntos (3 / 1 / 0)' : 'Juegos a favor';

	const standingBody: Content[][] = [
		[
			{ text: '#', style: 'th', alignment: 'center' },
			{ text: 'Pareja', style: 'th' },
			{ text: 'PJ', style: 'th', alignment: 'center' },
			{ text: 'G', style: 'th', alignment: 'center' },
			{ text: 'E', style: 'th', alignment: 'center' },
			{ text: 'P', style: 'th', alignment: 'center' },
			{
				text: rankingMode === 'points' ? 'Pts' : 'Juegos',
				style: 'th',
				alignment: 'center'
			},
			{ text: 'JF-JC', style: 'th', alignment: 'center' }
		],
		...standings.map((row, i) => [
			{ text: String(i + 1), alignment: 'center' as const },
			teamLabel(teams, row.teamId),
			{ text: String(row.played), alignment: 'center' as const },
			{ text: String(row.won), alignment: 'center' as const },
			{ text: String(row.drawn), alignment: 'center' as const },
			{ text: String(row.lost), alignment: 'center' as const },
			{
				text: String(rankingMode === 'points' ? row.points : row.gamesFor),
				alignment: 'center' as const,
				bold: true
			},
			{
				text: `${row.gamesFor}-${row.gamesAgainst}`,
				alignment: 'center' as const
			}
		])
	];

	const resultBlocks: Content[] = rounds.map((round) => {
		const lines: Content[] = [
			{
				text: `Jornada ${round.index}`,
				style: 'roundTitle',
				margin: [0, 10, 0, 4]
			}
		];
		if (round.byeTeamId) {
			lines.push({
				text: `Descansa: ${teamLabel(teams, round.byeTeamId)}`,
				italics: true,
				color: '#555555',
				margin: [0, 0, 0, 4]
			});
		}
		for (const match of round.matches) {
			const a = teamLabel(teams, match.teamAId);
			const b = teamLabel(teams, match.teamBId);
			const score = match.result
				? `${match.result.gamesA} – ${match.result.gamesB}`
				: 'sin resultado';
			lines.push({
				text: `${a}  vs  ${b}    ${score}`,
				margin: [0, 1, 0, 1]
			});
		}
		return { stack: lines };
	});

	const doc: TDocumentDefinitions = {
		info: {
			title: `Americanos mae-mia ${todayStamp()}`,
			author: 'mae-mia',
			subject: 'Clasificación y resultados'
		},
		pageMargins: [40, 48, 40, 48],
		content: [
			{ text: 'mae-mia', style: 'brand' },
			{ text: 'Americanos de pádel', style: 'title' },
			{
				text: `Fecha: ${todayStamp()}  ·  ${teams.length} parejas  ·  ${totalMinutes} min  ·  ${modeLabel}`,
				style: 'meta',
				margin: [0, 0, 0, 16]
			},
			{ text: 'Clasificación', style: 'section' },
			{
				table: {
					headerRows: 1,
					widths: [22, '*', 28, 22, 22, 22, 40, 48],
					body: standingBody
				},
				layout: {
					fillColor: (rowIndex: number) => (rowIndex === 0 ? '#0f3d3e' : null),
					hLineColor: () => '#d5e0e0',
					vLineColor: () => '#d5e0e0'
				},
				margin: [0, 0, 0, 18]
			},
			{ text: 'Resultados', style: 'section' },
			...resultBlocks
		],
		styles: {
			brand: {
				fontSize: 18,
				bold: true,
				color: '#0f3d3e',
				margin: [0, 0, 0, 2]
			},
			title: {
				fontSize: 14,
				bold: true,
				color: '#0f3d3e',
				margin: [0, 0, 0, 4]
			},
			meta: {
				fontSize: 9,
				color: '#555555'
			},
			section: {
				fontSize: 12,
				bold: true,
				color: '#0f3d3e',
				margin: [0, 4, 0, 8]
			},
			th: {
				color: '#ffffff',
				bold: true,
				fontSize: 9
			},
			roundTitle: {
				fontSize: 11,
				bold: true,
				color: '#0f3d3e'
			}
		},
		defaultStyle: {
			font: 'Roboto',
			fontSize: 10,
			color: '#1a1a1a'
		}
	};

	const filename = `americanos-mae-mia-${todayStamp()}.pdf`;
	const pdf = pdfMake.createPdf(doc);

	// En móvil download suele fallar; getBlob + object URL es más fiable.
	const blob = await pdf.getBlob();
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	anchor.rel = 'noopener';
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
	setTimeout(() => URL.revokeObjectURL(url), 2_000);
}
