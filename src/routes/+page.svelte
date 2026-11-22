<script lang="ts">
	import { onMount } from 'svelte';
	import Board from '#lib/bingo/Board.svelte';
	import ConfigPanel from '#lib/bingo/ConfigPanel.svelte';
	import LastBalls from '#lib/bingo/LastBalls.svelte';
	import { bingo } from '#lib/bingo/state.svelte';

	let configOpen = $state(false);

	onMount(() => bingo.hydrate());

	function confirmReset() {
		if (bingo.count === 0) return;
		const ok = confirm('¿Reiniciar la partida? Se borrarán todas las bolas sacadas.');
		if (ok) bingo.reset();
	}
</script>

<main class="page">
	<header class="top">
		<div class="titles">
			<p class="brand">mae-mia</p>
			<p class="subtitle">Cantor de bingo</p>
		</div>
		<button type="button" class="text-btn config" onclick={() => (configOpen = true)}>
			Configurar
		</button>
	</header>

	<section class="hero">
		<LastBalls balls={bingo.lastThree} />

		<div class="cta">
			<button
				type="button"
				class="draw"
				onclick={() => bingo.draw()}
				disabled={bingo.isComplete}
			>
				{bingo.isComplete ? 'Bingo completo' : 'Sacar bola'}
			</button>
			<p class="counter" aria-live="polite">
				<span class="count">{bingo.count}</span>
				<span class="sep">/</span>
				<span class="total">{bingo.total}</span>
			</p>
		</div>

		<div class="controls" role="group" aria-label="Controles secundarios">
			<button type="button" class="text-btn" onclick={() => bingo.undo()} disabled={bingo.count === 0}>
				Deshacer
			</button>
			<button type="button" class="text-btn" onclick={confirmReset} disabled={bingo.count === 0}>
				Reiniciar
			</button>
		</div>
	</section>

	<section class="board-section">
		<h2 class="board-title">Tablero</h2>
		<Board />
	</section>
</main>

<ConfigPanel bind:open={configOpen} />

<style>
	.page {
		max-width: 42rem;
		margin: 0 auto;
		padding: 1rem 1rem 2.5rem;
		display: flex;
		flex-direction: column;
		gap: 1.75rem;
	}

	.top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}

	.titles {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}

	.brand {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 800;
		font-optical-sizing: auto;
		font-size: clamp(2.1rem, 10vw, 3.25rem);
		line-height: 0.95;
		letter-spacing: -0.03em;
		color: var(--color-teal);
	}

	.subtitle {
		margin: 0;
		font-family: var(--font-body);
		font-size: clamp(0.95rem, 3vw, 1.1rem);
		font-weight: 600;
		color: var(--color-ink-muted);
		letter-spacing: 0.04em;
	}

	.hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 1.15rem;
		min-height: min(70dvh, 28rem);
		justify-content: center;
	}

	.cta {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		max-width: 20rem;
	}

	.draw {
		width: 100%;
		border: none;
		border-radius: 1rem;
		padding: 1.05rem 1.5rem;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(1.35rem, 5vw, 1.65rem);
		letter-spacing: -0.01em;
		color: var(--color-cream);
		background: linear-gradient(165deg, var(--color-coral) 0%, var(--color-coral-deep) 100%);
		box-shadow: 0 8px 22px rgb(232 93 76 / 0.28);
		transition:
			transform 0.18s var(--ease-out),
			box-shadow 0.18s var(--ease-out),
			opacity 0.18s;
	}

	.draw:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 12px 28px rgb(232 93 76 / 0.34);
	}

	.draw:active:not(:disabled) {
		transform: translateY(1px);
	}

	.draw:disabled {
		opacity: 0.55;
		box-shadow: none;
		background: var(--color-teal-mid);
	}

	.counter {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.35rem;
		font-variant-numeric: tabular-nums;
		color: var(--color-teal);
	}

	.sep {
		margin: 0 0.15rem;
		opacity: 0.45;
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.25rem 1rem;
	}

	.text-btn {
		border: none;
		background: transparent;
		color: var(--color-teal);
		border-radius: 0.5rem;
		padding: 0.45rem 0.35rem;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 0.95rem;
		transition: opacity 0.15s var(--ease-out), color 0.15s var(--ease-out);
	}

	.text-btn:hover:not(:disabled) {
		color: var(--color-coral-deep);
	}

	.text-btn:disabled {
		opacity: 0.35;
	}

	.config {
		flex-shrink: 0;
		margin-top: 0.35rem;
	}

	.board-section {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.board-title {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.05rem;
		color: var(--color-teal);
		letter-spacing: -0.01em;
	}

	@media (min-width: 640px) {
		.page {
			padding: 1.5rem 1.5rem 3rem;
			gap: 2.25rem;
		}

		.hero {
			gap: 1.35rem;
		}
	}
</style>
