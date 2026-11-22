<script lang="ts">
	import { onMount } from 'svelte';
	import AppHeader from '#lib/AppHeader.svelte';
	import { americanos } from '#lib/americanos/state.svelte';

	let configOpen = $state(false);
	let roundIndex = $state(0);
	let exporting = $state(false);
	let exportError = $state('');

	const hasSchedule = $derived(americanos.rounds.length > 0);
	const activeRoundIndex = $derived(
		americanos.rounds.length === 0
			? 0
			: Math.min(Math.max(roundIndex, 0), americanos.rounds.length - 1)
	);
	const currentRound = $derived(americanos.rounds[activeRoundIndex] ?? null);
	const durationLabel = $derived(
		`${Math.round(americanos.roundDuration)} min de partido`
	);

	onMount(() => americanos.hydrate());

	function addTeam() {
		americanos.addTeam(americanos.draftName);
	}

	function onNameKey(event: KeyboardEvent) {
		if (event.key === 'Enter') {
			event.preventDefault();
			addTeam();
		}
	}

	function teamName(id: string): string {
		return americanos.teamMap.get(id)?.name ?? '—';
	}

	function saveResult(matchRoundIndex: number, matchId: string, a: string, b: string) {
		const gamesA = Number(a);
		const gamesB = Number(b);
		if (!Number.isInteger(gamesA) || !Number.isInteger(gamesB) || gamesA < 0 || gamesB < 0) {
			return;
		}
		americanos.setResult(matchRoundIndex, matchId, { gamesA, gamesB });
	}

	function clearResult(matchRoundIndex: number, matchId: string) {
		americanos.setResult(matchRoundIndex, matchId, null);
	}

	function generateSchedule() {
		americanos.generateSchedule();
		roundIndex = 0;
		configOpen = false;
	}

	function confirmReset() {
		const ok = confirm('¿Reiniciar todo? Se borrarán parejas, calendario y resultados.');
		if (!ok) return;
		americanos.resetAll();
		roundIndex = 0;
		configOpen = false;
	}

	function prevRound() {
		if (activeRoundIndex <= 0) return;
		roundIndex = activeRoundIndex - 1;
	}

	function nextRound() {
		if (activeRoundIndex >= americanos.rounds.length - 1) return;
		roundIndex = activeRoundIndex + 1;
	}

	function closeConfig() {
		configOpen = false;
	}

	function onBackdrop(event: MouseEvent) {
		if (event.target === event.currentTarget) closeConfig();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && configOpen) closeConfig();
	}

	async function exportPdf() {
		if (!americanos.isComplete || exporting) return;
		exporting = true;
		exportError = '';
		try {
			if (!americanos.standingsRevealed) americanos.revealStandings();
			const { exportAmericanosPdf } = await import('#lib/americanos/exportPdf');
			await exportAmericanosPdf({
				teams: americanos.teams,
				rounds: americanos.rounds,
				rankingMode: americanos.rankingMode,
				totalMinutes: americanos.totalMinutes
			});
		} catch (error) {
			console.error(error);
			exportError = 'No se pudo generar el PDF. Inténtalo de nuevo.';
		} finally {
			exporting = false;
		}
	}
</script>

<svelte:head>
	<title>Americanos · mae-mia</title>
</svelte:head>

<svelte:window onkeydown={onKeydown} />

<AppHeader>
	{#if hasSchedule}
		<button
			type="button"
			class="icon-btn ghost"
			onclick={() => (configOpen = true)}
			aria-label="Configurar americanos"
			title="Configurar"
		>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path
					fill="currentColor"
					d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.07 7.07 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 2h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.58.22-1.13.54-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.48a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94L2.83 14.58a.5.5 0 0 0-.12.64l1.92 3.32c.14.24.43.34.68.22l2.39-.96c.5.4 1.05.72 1.63.94l.36 2.54c.05.24.26.42.49.42h3.8c.24 0 .44-.18.49-.42l.36-2.54c.58-.22 1.13-.54 1.63-.94l2.39.96c.25.1.54 0 .68-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z"
				/>
			</svg>
		</button>
	{/if}
</AppHeader>

<main class="page-shell americanos">
	{#if !hasSchedule}
		<section class="block">
			<h2>Parejas</h2>
			<div class="add-row">
				<input
					type="text"
					placeholder="Nombre de la pareja"
					bind:value={americanos.draftName}
					onkeydown={onNameKey}
				/>
				<button type="button" class="secondary-btn" onclick={addTeam}>Añadir</button>
			</div>
			{#if americanos.teams.length === 0}
				<p class="muted">Añade al menos 2 parejas para generar el calendario.</p>
			{:else}
				<ul class="team-list">
					{#each americanos.teams as team (team.id)}
						<li>
							<span>{team.name}</span>
							<button
								type="button"
								class="text-btn"
								onclick={() => americanos.removeTeam(team.id)}
								aria-label="Quitar {team.name}"
							>
								Quitar
							</button>
						</li>
					{/each}
				</ul>
				{#if americanos.teams.length % 2 === 1}
					<p class="hint">Número impar: cada jornada descansa una pareja.</p>
				{/if}
			{/if}
		</section>

		<section class="block">
			<h2>Configuración</h2>
			<label class="field">
				<span>Tiempo total (min)</span>
				<input
					type="number"
					min="1"
					value={americanos.totalMinutes}
					oninput={(e) => americanos.setTotalMinutes(Number(e.currentTarget.value))}
				/>
			</label>
			<fieldset class="mode">
				<legend>Clasificación</legend>
				<label>
					<input
						type="radio"
						name="ranking"
						checked={americanos.rankingMode === 'points'}
						onchange={() => americanos.setRankingMode('points')}
					/>
					Puntos (3 / 1 / 0)
				</label>
				<label>
					<input
						type="radio"
						name="ranking"
						checked={americanos.rankingMode === 'games'}
						onchange={() => americanos.setRankingMode('games')}
					/>
					Juegos a favor
				</label>
			</fieldset>
			<button
				type="button"
				class="primary-btn"
				onclick={generateSchedule}
				disabled={americanos.teams.length < 2}
			>
				Generar calendario
			</button>
		</section>
	{:else}
		<section class="block carousel">
			<div class="carousel-nav" role="group" aria-label="Navegar jornadas">
				<button
					type="button"
					class="icon-btn"
					onclick={prevRound}
					disabled={activeRoundIndex <= 0}
					aria-label="Jornada anterior"
					title="Anterior"
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path fill="currentColor" d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
					</svg>
				</button>
				<p class="carousel-counter">
					Jornada {activeRoundIndex + 1} / {americanos.rounds.length}
				</p>
				<button
					type="button"
					class="icon-btn"
					onclick={nextRound}
					disabled={activeRoundIndex >= americanos.rounds.length - 1}
					aria-label="Jornada siguiente"
					title="Siguiente"
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path fill="currentColor" d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
					</svg>
				</button>
			</div>

			{#if currentRound}
				<article class="round">
					<header>
						<strong>Jornada {currentRound.index}</strong>
						<span class="duration">{durationLabel}</span>
					</header>
					{#if currentRound.byeTeamId}
						<p class="bye">Descansa: {teamName(currentRound.byeTeamId)}</p>
					{/if}
					<ul class="matches">
						{#each currentRound.matches as match (match.id)}
							<li class="match">
								<div class="vs">
									<span>{teamName(match.teamAId)}</span>
									<span class="sep">vs</span>
									<span>{teamName(match.teamBId)}</span>
								</div>
								{#if match.result}
									<p class="score">
										{match.result.gamesA} – {match.result.gamesB}
										<button
											type="button"
											class="text-btn"
											onclick={() => clearResult(currentRound.index, match.id)}
										>
											Editar
										</button>
									</p>
								{:else}
									<form
										class="result-form"
										onsubmit={(e) => {
											e.preventDefault();
											const fd = new FormData(e.currentTarget);
											saveResult(
												currentRound.index,
												match.id,
												String(fd.get('a') ?? ''),
												String(fd.get('b') ?? '')
											);
											e.currentTarget.reset();
										}}
									>
										<input
											name="a"
											type="number"
											min="0"
											placeholder="Juegos"
											aria-label="Juegos {teamName(match.teamAId)}"
											required
										/>
										<span>–</span>
										<input
											name="b"
											type="number"
											min="0"
											placeholder="Juegos"
											aria-label="Juegos {teamName(match.teamBId)}"
											required
										/>
										<button type="submit" class="secondary-btn">Guardar</button>
									</form>
								{/if}
							</li>
						{/each}
					</ul>
				</article>
			{/if}
		</section>

		<section class="block standings">
			<div class="standings-head">
				<h2>Clasificación</h2>
				{#if americanos.standingsRevealed}
					<button type="button" class="text-btn" onclick={() => americanos.hideStandings()}>
						Ocultar
					</button>
				{:else}
					<button type="button" class="secondary-btn" onclick={() => americanos.revealStandings()}>
						Revelar
					</button>
				{/if}
			</div>

			{#if americanos.standingsRevealed}
				<ol class="table">
					{#each americanos.standings as row, i (row.teamId)}
						<li>
							<span class="pos">{i + 1}</span>
							<span class="name">{teamName(row.teamId)}</span>
							{#if americanos.rankingMode === 'points'}
								<span class="metric">{row.points} pts</span>
							{:else}
								<span class="metric">{row.gamesFor} juegos</span>
							{/if}
							<span class="detail">{row.won}-{row.drawn}-{row.lost}</span>
						</li>
					{/each}
				</ol>
			{:else}
				<p class="locked">Clasificación oculta hasta el final. Guarda resultados con normalidad.</p>
			{/if}
		</section>

		{#if americanos.isComplete}
			<section class="block export-block">
				<p class="done-msg">Americano terminado</p>
				<button
					type="button"
					class="primary-btn"
					onclick={exportPdf}
					disabled={exporting}
				>
					{exporting ? 'Generando PDF…' : 'Exportar PDF'}
				</button>
				{#if exportError}
					<p class="export-error" role="alert">{exportError}</p>
				{/if}
			</section>
		{/if}
	{/if}
</main>

{#if configOpen}
	<div class="backdrop" role="presentation" onclick={onBackdrop}>
		<div class="panel" role="dialog" aria-modal="true" aria-labelledby="config-title">
			<header class="panel-head">
				<h2 id="config-title">Configurar americanos</h2>
				<button type="button" class="text-btn" onclick={closeConfig}>Cerrar</button>
			</header>

			<section class="panel-section">
				<h3>Parejas</h3>
				<div class="add-row">
					<input
						type="text"
						placeholder="Nombre de la pareja"
						bind:value={americanos.draftName}
						onkeydown={onNameKey}
					/>
					<button type="button" class="secondary-btn" onclick={addTeam}>Añadir</button>
				</div>
				{#if americanos.teams.length === 0}
					<p class="muted">Sin parejas.</p>
				{:else}
					<ul class="team-list">
						{#each americanos.teams as team (team.id)}
							<li>
								<span>{team.name}</span>
								<button
									type="button"
									class="text-btn"
									onclick={() => americanos.removeTeam(team.id)}
									aria-label="Quitar {team.name}"
								>
									Quitar
								</button>
							</li>
						{/each}
					</ul>
					{#if americanos.teams.length % 2 === 1}
						<p class="hint">Número impar: cada jornada descansa una pareja.</p>
					{/if}
				{/if}
			</section>

			<section class="panel-section">
				<label class="field">
					<span>Tiempo total (min)</span>
					<input
						type="number"
						min="1"
						value={americanos.totalMinutes}
						oninput={(e) => americanos.setTotalMinutes(Number(e.currentTarget.value))}
					/>
				</label>
				<fieldset class="mode">
					<legend>Clasificación</legend>
					<label>
						<input
							type="radio"
							name="ranking-modal"
							checked={americanos.rankingMode === 'points'}
							onchange={() => americanos.setRankingMode('points')}
						/>
						Puntos (3 / 1 / 0)
					</label>
					<label>
						<input
							type="radio"
							name="ranking-modal"
							checked={americanos.rankingMode === 'games'}
							onchange={() => americanos.setRankingMode('games')}
						/>
						Juegos a favor
					</label>
				</fieldset>
			</section>

			<section class="panel-actions">
				<button
					type="button"
					class="primary-btn"
					onclick={generateSchedule}
					disabled={americanos.teams.length < 2}
				>
					Regenerar calendario
				</button>
				<button type="button" class="secondary-btn danger" onclick={confirmReset}>
					Reiniciar todo
				</button>
			</section>
		</div>
	</div>
{/if}

<style>
	.americanos {
		gap: 1.75rem;
		padding-top: 1.1rem;
	}

	.block {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.block h2 {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.25rem;
		letter-spacing: -0.02em;
		color: var(--color-teal);
	}

	.add-row {
		display: flex;
		gap: 0.5rem;
	}

	.add-row input,
	.field input,
	.result-form input {
		border: none;
		border-radius: 0.75rem;
		padding: 0.7rem 0.8rem;
		font-family: var(--font-body);
		font-size: 1rem;
		color: var(--color-teal);
		background: rgb(15 61 62 / 0.08);
	}

	.add-row input {
		flex: 1;
		font-weight: 600;
	}

	.secondary-btn {
		border: none;
		border-radius: 0.75rem;
		padding: 0.7rem 1rem;
		font-family: var(--font-body);
		font-weight: 700;
		color: var(--color-cream);
		background: var(--color-teal);
	}

	.secondary-btn.danger {
		background: transparent;
		color: var(--color-teal);
		outline: 1.5px solid rgb(15 61 62 / 0.25);
	}

	.text-btn {
		border: none;
		background: transparent;
		color: var(--color-teal);
		font-weight: 700;
		font-size: 0.9rem;
		padding: 0.25rem;
	}

	.team-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.team-list li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.65rem 0.75rem;
		border-radius: 0.75rem;
		background: rgb(15 61 62 / 0.06);
		font-weight: 600;
		color: var(--color-teal);
	}

	.muted,
	.hint,
	.locked {
		margin: 0;
		color: var(--color-ink-muted);
		font-size: 0.95rem;
	}

	.hint {
		font-weight: 600;
	}

	.field {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		font-weight: 600;
		color: var(--color-teal);
	}

	.field input {
		width: 6.5rem;
		text-align: center;
		font-family: var(--font-display);
		font-weight: 700;
	}

	.mode {
		border: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.mode legend {
		padding: 0;
		margin-bottom: 0.35rem;
		font-weight: 700;
		color: var(--color-teal);
	}

	.mode label {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		font-weight: 600;
		color: var(--color-ink);
	}

	.carousel-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.carousel-counter {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.15rem;
		letter-spacing: -0.02em;
		color: var(--color-teal);
		text-align: center;
		font-variant-numeric: tabular-nums;
	}

	.round {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		padding: 0.35rem 0 0;
	}

	.round header {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		color: var(--color-teal);
	}

	.duration {
		font-variant-numeric: tabular-nums;
		font-weight: 700;
		opacity: 0.8;
	}

	.bye {
		margin: 0;
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--color-ink-muted);
	}

	.matches {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.match {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0.75rem;
		border-radius: 0.85rem;
		background: rgb(15 61 62 / 0.05);
	}

	.vs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		font-weight: 700;
		color: var(--color-teal);
	}

	.sep {
		opacity: 0.5;
		font-weight: 600;
		font-size: 0.85rem;
	}

	.result-form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}

	.result-form input {
		width: 4.5rem;
		text-align: center;
	}

	.score {
		margin: 0;
		display: flex;
		align-items: center;
		gap: 0.65rem;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.2rem;
		color: var(--color-teal);
	}

	.standings-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
	}

	.table {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.table li {
		display: grid;
		grid-template-columns: 2rem 1fr auto auto;
		gap: 0.5rem;
		align-items: center;
		padding: 0.65rem 0.75rem;
		border-radius: 0.75rem;
		background: rgb(15 61 62 / 0.06);
		font-weight: 600;
		color: var(--color-teal);
	}

	.pos {
		font-family: var(--font-display);
		font-weight: 800;
	}

	.metric {
		font-variant-numeric: tabular-nums;
	}

	.detail {
		font-size: 0.8rem;
		opacity: 0.65;
		font-variant-numeric: tabular-nums;
	}

	.locked {
		padding: 1rem;
		border-radius: 0.85rem;
		background: rgb(15 61 62 / 0.06);
		text-align: center;
	}

	.export-block {
		align-items: stretch;
		padding-bottom: 1rem;
	}

	.done-msg {
		margin: 0;
		text-align: center;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.15rem;
		letter-spacing: -0.02em;
		color: var(--color-teal);
	}

	.export-error {
		margin: 0;
		text-align: center;
		color: #9b2c2c;
		font-weight: 600;
		font-size: 0.9rem;
	}

	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		align-items: end;
		justify-items: center;
		padding: 1rem;
		background: rgb(15 61 62 / 0.35);
		backdrop-filter: blur(2px);
	}

	.panel {
		width: min(100%, 24rem);
		max-height: min(88dvh, 40rem);
		overflow: auto;
		padding: 1.25rem 1.25rem 1.5rem;
		border-radius: 1.25rem 1.25rem 1rem 1rem;
		background: var(--color-cream);
		color: var(--color-ink);
		box-shadow: 0 -8px 40px rgb(15 61 62 / 0.18);
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.panel-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.panel-head h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.35rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		color: var(--color-teal);
	}

	.panel-section {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		text-align: left;
	}

	.panel-section h3 {
		margin: 0;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 0.95rem;
		color: var(--color-teal);
	}

	.panel-actions {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	@media (min-width: 640px) {
		.backdrop {
			align-items: center;
		}

		.panel {
			border-radius: 1.25rem;
		}
	}
</style>
