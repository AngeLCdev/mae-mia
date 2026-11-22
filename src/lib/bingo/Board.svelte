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
		border-radius: 0.45rem;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: clamp(0.7rem, 2.8vw, 0.95rem);
		font-variant-numeric: tabular-nums;
		border: 2px solid var(--color-teal);
		color: var(--color-teal);
		background: transparent;
		transition:
			background-color 0.28s var(--ease-out),
			color 0.28s var(--ease-out),
			border-color 0.28s var(--ease-out),
			transform 0.28s var(--ease-out),
			box-shadow 0.28s var(--ease-out);
	}

	.cell.drawn {
		background: var(--color-teal);
		color: var(--color-paper);
		border-color: var(--color-teal-deep);
		transform: scale(0.96);
		box-shadow: inset 0 0 0 1px rgb(255 250 240 / 0.12);
		animation: mark-pop 0.35s var(--ease-out);
	}

	.cell[aria-current='true'] {
		background: var(--color-coral);
		border-color: var(--color-coral-deep);
		color: var(--color-cream);
		box-shadow: 0 0 0 2px rgb(232 93 76 / 0.35);
		transform: scale(1.04);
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
			border-radius: 0.55rem;
			font-size: 1.05rem;
		}
	}
</style>
