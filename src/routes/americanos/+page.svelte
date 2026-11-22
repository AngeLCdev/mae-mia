<script lang="ts">
	import { onMount } from 'svelte';
	import AppHeader from '#lib/AppHeader.svelte';
	import { formatClock } from '#lib/americanos/schedule';
	import { americanos } from '#lib/americanos/state.svelte';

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

	function saveResult(roundIndex: number, matchId: string, a: string, b: string) {
		const gamesA = Number(a);
		const gamesB = Number(b);
		if (!Number.isInteger(gamesA) || !Number.isInteger(gamesB) || gamesA < 0 || gamesB < 0) {
			return;
		}
		americanos.setResult(roundIndex, matchId, { gamesA, gamesB });
	}

	function clearResult(roundIndex: number, matchId: string) {
		americanos.setResult(roundIndex, matchId, null);
	}
</script>

<svelte:head>
	<title>Americanos · mae-mia</title>
</svelte:head>

<AppHeader />

<main class="page-shell americanos">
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
			onclick={() => americanos.generateSchedule()}
			disabled={americanos.teams.length < 2}
		>
			Generar calendario
		</button>
	</section>

	{#if americanos.rounds.length > 0}
		<section class="block">
			<h2>Horario</h2>
			<p class="muted">
				{americanos.rounds.length} jornadas · ~{Math.round(americanos.roundDuration)} min por
				jornada
			</p>
			<ul class="schedule-times">
				{#each americanos.rounds as round (round.index)}
					<li>
						<span>Jornada {round.index}</span>
						<span>
							{formatClock((round.index - 1) * americanos.roundDuration)} –
							{formatClock(round.index * americanos.roundDuration)}
						</span>
					</li>
				{/each}
			</ul>
		</section>

		<section class="block">
			<h2>Partidos</h2>
			{#each americanos.rounds as round (round.index)}
				<article class="round">
					<header>
						<strong>Jornada {round.index}</strong>
						<span class="slot">
							{formatClock((round.index - 1) * americanos.roundDuration)}
						</span>
					</header>
					{#if round.byeTeamId}
						<p class="bye">Descansa: {teamName(round.byeTeamId)}</p>
					{/if}
					<ul class="matches">
						{#each round.matches as match (match.id)}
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
											onclick={() => clearResult(round.index, match.id)}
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
												round.index,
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
			{/each}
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
	{/if}
</main>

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

	.schedule-times {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.schedule-times li {
		display: flex;
		justify-content: space-between;
		font-variant-numeric: tabular-nums;
		font-weight: 600;
		color: var(--color-teal);
	}

	.round {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		padding: 0.9rem 0;
	}

	.round + .round {
		border-top: 1px solid rgb(15 61 62 / 0.1);
	}

	.round header {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		color: var(--color-teal);
	}

	.slot {
		font-variant-numeric: tabular-nums;
		font-weight: 600;
		opacity: 0.75;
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
</style>
