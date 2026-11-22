<script lang="ts">
	import { onMount } from 'svelte';
	import Board from '#lib/bingo/Board.svelte';
	import LastBalls from '#lib/bingo/LastBalls.svelte';
	import { bingo } from '#lib/bingo/state.svelte';

	onMount(() => bingo.hydrate());

	function confirmReset() {
		if (bingo.count === 0) return;
		const ok = confirm('¿Reiniciar la partida? Se borrarán todas las bolas sacadas.');
		if (ok) bingo.reset();
	}
</script>

<main class="page">
	<header class="hero">
		<p class="brand">mae-mia</p>
		<p class="subtitle">Cantor de bingo</p>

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
			<button type="button" class="ghost" onclick={() => bingo.undo()} disabled={bingo.count === 0}>
				Deshacer
			</button>
			<button type="button" class="ghost" onclick={confirmReset} disabled={bingo.count === 0}>
				Reiniciar
			</button>
			<button
				type="button"
				class={['ghost', bingo.voiceEnabled && 'on']}
				onclick={() => bingo.toggleVoice()}
				aria-pressed={bingo.voiceEnabled}
			>
				Voz {bingo.voiceEnabled ? 'on' : 'off'}
			</button>
		</div>
	</header>

	<section class="board-section">
		<h2 class="board-title">Tablero</h2>
		<Board />
	</section>
</main>

<style>
	.page {
		max-width: 42rem;
		margin: 0 auto;
		padding: 1.25rem 1rem 2.5rem;
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}

	.hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 1.15rem;
		min-height: min(100dvh - 2.5rem, 36rem);
		justify-content: center;
	}

	.brand {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 800;
		font-optical-sizing: auto;
		font-size: clamp(2.75rem, 14vw, 4.25rem);
		line-height: 0.95;
		letter-spacing: -0.03em;
		color: var(--color-teal);
	}

	.subtitle {
		margin: -0.55rem 0 0;
		font-family: var(--font-body);
		font-size: clamp(1rem, 3.5vw, 1.2rem);
		font-weight: 600;
		color: var(--color-ink-muted);
		letter-spacing: 0.04em;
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
		border-radius: 9999px;
		padding: 1.05rem 1.5rem;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(1.35rem, 5vw, 1.65rem);
		letter-spacing: -0.01em;
		color: var(--color-cream);
		background: linear-gradient(165deg, var(--color-coral) 0%, var(--color-coral-deep) 100%);
		box-shadow:
			0 10px 28px rgb(232 93 76 / 0.35),
			inset 0 1px 0 rgb(255 255 255 / 0.25);
		transition:
			transform 0.18s var(--ease-out),
			box-shadow 0.18s var(--ease-out),
			opacity 0.18s;
	}

	.draw:hover:not(:disabled) {
		transform: translateY(-2px) scale(1.02);
		box-shadow:
			0 14px 32px rgb(232 93 76 / 0.42),
			inset 0 1px 0 rgb(255 255 255 / 0.28);
	}

	.draw:active:not(:disabled) {
		transform: translateY(1px) scale(0.99);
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
		gap: 0.5rem;
	}

	.ghost {
		border: 2px solid var(--color-teal);
		background: transparent;
		color: var(--color-teal);
		border-radius: 9999px;
		padding: 0.55rem 1rem;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 0.95rem;
		transition:
			background-color 0.18s var(--ease-out),
			color 0.18s var(--ease-out),
			opacity 0.18s;
	}

	.ghost:hover:not(:disabled) {
		background: var(--color-teal);
		color: var(--color-paper);
	}

	.ghost:disabled {
		opacity: 0.4;
	}

	.ghost.on {
		background: var(--color-teal);
		color: var(--color-paper);
	}

	.board-section {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.board-title {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.15rem;
		color: var(--color-teal);
		letter-spacing: -0.01em;
	}

	@media (min-width: 640px) {
		.page {
			padding: 1.75rem 1.5rem 3rem;
			gap: 2.5rem;
		}

		.hero {
			gap: 1.35rem;
		}
	}
</style>
