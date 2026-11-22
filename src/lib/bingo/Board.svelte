<script lang="ts">
	import { createBag } from './numbers';
	import { bingo } from './state.svelte';

	const numbers = createBag();
</script>

<section class="board-wrap" aria-label="Tablero del bingo del 1 al 90">
	<ul class="board">
		{#each numbers as n (n)}
			<li
				class={['cell', bingo.isDrawn(n) && 'drawn']}
				aria-current={bingo.current === n ? 'true' : undefined}
			>
				{n}
			</li>
		{/each}
	</ul>
</section>

<style>
	.board-wrap {
		width: 100%;
	}

	.board {
		display: grid;
		grid-template-columns: repeat(10, minmax(0, 1fr));
		gap: 0.35rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.cell {
		aspect-ratio: 1;
		display: grid;
		place-items: center;
		border-radius: 50%;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: clamp(0.7rem, 2.8vw, 0.95rem);
		font-variant-numeric: tabular-nums;
		border: 2px solid var(--color-teal);
		color: var(--color-teal);
		background: transparent;
		transition:
			background 0.28s var(--ease-out),
			color 0.28s var(--ease-out),
			border-color 0.28s var(--ease-out),
			transform 0.28s var(--ease-out),
			box-shadow 0.28s var(--ease-out);
	}

	.cell.drawn {
		border-color: transparent;
		color: var(--color-cream);
		background:
			radial-gradient(circle at 32% 26%, #2f6d6e 0%, var(--color-teal) 55%, var(--color-teal-deep) 100%);
		box-shadow:
			inset 0 -0.08em 0.16em rgb(0 0 0 / 0.25),
			inset 0 0.08em 0.12em rgb(255 255 255 / 0.2),
			0 0.12em 0.28em rgb(15 61 62 / 0.22);
		transform: scale(0.96);
		animation: mark-pop 0.35s var(--ease-out);
	}

	.cell[aria-current='true'] {
		border-color: transparent;
		color: var(--color-cream);
		background:
			radial-gradient(circle at 32% 26%, #ff9a8c 0%, var(--color-coral) 52%, var(--color-coral-deep) 100%);
		box-shadow:
			inset 0 -0.08em 0.16em rgb(0 0 0 / 0.22),
			inset 0 0.08em 0.12em rgb(255 255 255 / 0.28),
			0 0 0 2px rgb(226 75 59 / 0.28),
			0 0.16em 0.35em rgb(15 61 62 / 0.24);
		transform: scale(1.06);
		z-index: 1;
	}

	@keyframes mark-pop {
		0% {
			transform: scale(1.18);
		}
		100% {
			transform: scale(0.96);
		}
	}

	@media (min-width: 640px) {
		.board {
			gap: 0.45rem;
		}

		.cell {
			font-size: 1.05rem;
		}
	}
</style>
