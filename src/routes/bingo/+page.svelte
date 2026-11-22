<script lang="ts">
	import { onMount } from 'svelte';
	import AppHeader from '#lib/AppHeader.svelte';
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

<svelte:head>
	<title>Bingo · mae-mia</title>
</svelte:head>

<AppHeader>
	<button
		type="button"
		class="icon-btn ghost"
		onclick={() => (configOpen = true)}
		aria-label="Configurar bingo"
		title="Configurar"
	>
		<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
			<path
				fill="currentColor"
				d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.07 7.07 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 2h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.58.22-1.13.54-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.48a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94L2.83 14.58a.5.5 0 0 0-.12.64l1.92 3.32c.14.24.43.34.68.22l2.39-.96c.5.4 1.05.72 1.63.94l.36 2.54c.05.24.26.42.49.42h3.8c.24 0 .44-.18.49-.42l.36-2.54c.58-.22 1.13-.54 1.63-.94l2.39.96c.25.1.54 0 .68-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z"
			/>
		</svg>
	</button>
</AppHeader>

<main class="page-shell">
	<section class="hero">
		<LastBalls balls={bingo.lastThree} showRhymes={bingo.announceRhymes} />

		<div class="cta">
			<button
				type="button"
				class="primary-btn"
				onclick={() => bingo.draw()}
				disabled={bingo.isComplete}
			>
				{bingo.isComplete ? 'Bingo completo' : 'Sacar bola'}
			</button>

			<div class="controls" role="group" aria-label="Controles de partida">
				<button
					type="button"
					class="icon-btn"
					onclick={() => bingo.undo()}
					disabled={bingo.count === 0}
					aria-label="Deshacer"
					title="Deshacer"
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path
							fill="currentColor"
							d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62A7.46 7.46 0 0 1 12.5 11c3.31 0 6.13 2.13 7.14 5.1l2.36-.78C20.6 11.07 16.94 8 12.5 8Z"
						/>
					</svg>
				</button>
				<button
					type="button"
					class="icon-btn"
					onclick={confirmReset}
					disabled={bingo.count === 0}
					aria-label="Reiniciar"
					title="Reiniciar"
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path
							fill="currentColor"
							d="M12 6V3L8 7l4 4V8c2.76 0 5 2.24 5 5a5 5 0 0 1-8.66 3.54l-1.42 1.42A7 7 0 0 0 19 13c0-3.87-3.13-7-7-7Zm-5.54.46L5.04 5.04A7 7 0 0 0 5 13c0 3.87 3.13 7 7 7v3l4-4-4-4v3a5 5 0 0 1-5-5c0-1.48.65-2.81 1.46-3.54Z"
						/>
					</svg>
				</button>
			</div>
		</div>
	</section>

	<section class="board-section">
		<h2 class="board-title">Tablero</h2>
		<Board />
	</section>
</main>

<ConfigPanel bind:open={configOpen} />

<style>
	.hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 1.15rem;
		min-height: min(68dvh, 26rem);
		justify-content: center;
	}

	.cta {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.85rem;
		width: 100%;
		max-width: 20rem;
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.85rem;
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
		.hero {
			gap: 1.35rem;
		}
	}
</style>
