<script lang="ts">
	import { onMount } from 'svelte';
	import { scale } from 'svelte/transition';
	import AppHeader from '#lib/AppHeader.svelte';
	import { sorteo } from '#lib/sorteo/state.svelte';

	onMount(() => sorteo.hydrate());

	function onWinnersInput(event: Event) {
		const value = Number((event.currentTarget as HTMLInputElement).value);
		sorteo.setWinnerCount(value);
	}

	function onMinInput(event: Event) {
		const value = Number((event.currentTarget as HTMLInputElement).value);
		sorteo.setMin(value);
	}

	function onMaxInput(event: Event) {
		const value = Number((event.currentTarget as HTMLInputElement).value);
		sorteo.setMax(value);
	}
</script>

<svelte:head>
	<title>Sorteo · mae-mia</title>
</svelte:head>

<AppHeader />

<main class="page-shell sorteo">
	<section class="form-block">
		<label class="field">
			<span>Ganadores</span>
			<input
				type="number"
				min="1"
				max="9999"
				value={sorteo.winnerCount}
				oninput={onWinnersInput}
			/>
		</label>
		<label class="field">
			<span>Número mínimo</span>
			<input type="number" value={sorteo.min} oninput={onMinInput} />
		</label>
		<label class="field">
			<span>Número máximo</span>
			<input type="number" value={sorteo.max} oninput={onMaxInput} />
		</label>
	</section>

	<div class="actions">
		<button type="button" class="primary-btn" onclick={() => sorteo.draw()}>Sortear</button>
		{#if sorteo.winners.length > 0}
			<button type="button" class="text-clear" onclick={() => sorteo.clear()}>Limpiar</button>
		{/if}
	</div>

	{#if sorteo.error}
		<p class="error" role="alert">{sorteo.error}</p>
	{/if}

	{#if sorteo.winners.length > 0}
		<section class="results" aria-live="polite">
			<h2>Ganadores</h2>
			<ul>
				{#each sorteo.winners as n, i (n)}
					<li in:scale={{ duration: 280, start: 0.7, delay: i * 40 }}>
						<span class="place">{i + 1}</span>
						<span class="num">{n}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</main>

<style>
	.sorteo {
		gap: 1.5rem;
		padding-top: 1.25rem;
	}

	.form-block {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.field {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 1rem;
		color: var(--color-teal);
	}

	.field input {
		width: 7rem;
		border: none;
		border-radius: 0.75rem;
		padding: 0.7rem 0.8rem;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.15rem;
		text-align: center;
		color: var(--color-teal);
		background: rgb(15 61 62 / 0.08);
	}

	.actions {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		max-width: 20rem;
		width: 100%;
		margin: 0 auto;
	}

	.text-clear {
		border: none;
		background: transparent;
		color: var(--color-teal);
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 0.95rem;
		padding: 0.35rem;
	}

	.error {
		margin: 0;
		text-align: center;
		color: var(--color-coral-deep);
		font-weight: 600;
	}

	.results {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		text-align: center;
	}

	.results h2 {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.35rem;
		color: var(--color-teal);
		letter-spacing: -0.02em;
	}

	.results ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
	}

	.results li {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.2rem;
		min-width: 4.5rem;
		padding: 0.85rem 1rem;
		border-radius: 1rem;
		background: radial-gradient(
			circle at 32% 26%,
			#ff9a8c 0%,
			var(--color-coral) 52%,
			var(--color-coral-deep) 100%
		);
		color: var(--color-cream);
		box-shadow: 0 0.2em 0.55em rgb(15 61 62 / 0.2);
	}

	.place {
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		opacity: 0.85;
	}

	.num {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.75rem;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
</style>
