<script lang="ts">
	import { flip } from 'svelte/animate';
	import { scale } from 'svelte/transition';
	import { rhymeFor } from './rhymes';

	let {
		balls,
		showRhymes = false
	}: {
		balls: number[];
		showRhymes?: boolean;
	} = $props();
</script>

<div class="last-balls" aria-live="polite" aria-atomic="true">
	{#if balls.length === 0}
		<p class="empty">Aún no hay bolas</p>
	{:else}
		<ul class="row">
			{#each balls as n, i (n)}
				{@const rhyme = showRhymes ? rhymeFor(n) : null}
				<li
					class={['slot', i === 0 && 'current', i > 0 && 'prev']}
					animate:flip={{ duration: 320 }}
					in:scale={{ duration: 380, start: 0.55, opacity: 0 }}
				>
					<span class="ball" aria-hidden="true">
						<span class="shine"></span>
						<span class="disc">
							<span class="num">{n}</span>
						</span>
					</span>
					<span class="sr-only">Bola {n}{rhyme ? `, ${rhyme}` : ''}</span>
					{#if i === 0 && rhyme}
						<span class="rhyme">{rhyme}</span>
					{:else if i === 0}
						<span class="label">Actual</span>
					{:else if i === 1}
						<span class="label">Anterior</span>
					{:else}
						<span class="label">Antes</span>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.last-balls {
		display: flex;
		justify-content: center;
		min-height: 10rem;
		align-items: center;
	}

	.empty {
		margin: 0;
		font-family: var(--font-body);
		font-size: 1.125rem;
		color: var(--color-ink-muted);
		letter-spacing: 0.02em;
	}

	.row {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 0.85rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.slot {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.45rem;
		will-change: transform;
	}

	.ball {
		position: relative;
		display: grid;
		place-items: center;
		width: var(--ball-size);
		height: var(--ball-size);
		border-radius: 50%;
		isolation: isolate;
		overflow: hidden;
		box-shadow:
			inset 0 -0.18em 0.35em rgb(0 0 0 / 0.28),
			inset 0 0.18em 0.28em rgb(255 255 255 / 0.22),
			0 0.35em 0.85em rgb(15 61 62 / 0.28);
	}

	.ball::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: radial-gradient(
			circle at 30% 24%,
			rgb(255 255 255 / 0.42) 0%,
			transparent 42%
		);
		pointer-events: none;
		z-index: 1;
	}

	.shine {
		position: absolute;
		top: 12%;
		left: 18%;
		width: 28%;
		height: 18%;
		border-radius: 50%;
		background: rgb(255 255 255 / 0.55);
		filter: blur(0.5px);
		transform: rotate(-18deg);
		z-index: 2;
		pointer-events: none;
	}

	.disc {
		position: relative;
		z-index: 3;
		display: grid;
		place-items: center;
		width: 58%;
		height: 58%;
		border-radius: 50%;
		background: radial-gradient(circle at 40% 35%, #ffffff 0%, #f2f6f7 70%, #d7e0e3 100%);
		box-shadow:
			inset 0 0.05em 0.12em rgb(255 255 255 / 0.9),
			inset 0 -0.08em 0.16em rgb(15 61 62 / 0.18),
			0 0.05em 0.12em rgb(0 0 0 / 0.12);
	}

	.current {
		--ball-size: clamp(6.75rem, 30vw, 8.75rem);
	}

	.current .ball {
		background:
			radial-gradient(circle at 32% 26%, #ff9a8c 0%, var(--color-coral) 48%, var(--color-coral-deep) 100%);
	}

	.prev {
		--ball-size: clamp(3.85rem, 16vw, 4.85rem);
	}

	.prev .ball {
		background:
			radial-gradient(circle at 32% 26%, #2f6d6e 0%, var(--color-teal) 52%, var(--color-teal-deep) 100%);
	}

	.num {
		font-family: var(--font-display);
		font-weight: 800;
		font-optical-sizing: auto;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		color: var(--color-teal-deep);
	}

	.current .num {
		font-size: clamp(1.85rem, 9vw, 2.65rem);
	}

	.prev .num {
		font-size: clamp(1.05rem, 4.8vw, 1.4rem);
	}

	.label {
		font-family: var(--font-body);
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--color-ink-muted);
	}

	.rhyme {
		max-width: 9.5rem;
		text-align: center;
		font-family: var(--font-body);
		font-size: 0.85rem;
		font-weight: 700;
		line-height: 1.2;
		color: var(--color-teal);
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	@media (min-width: 480px) {
		.row {
			gap: 1.25rem;
		}
	}
</style>
