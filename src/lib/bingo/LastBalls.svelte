<script lang="ts">
	import { flip } from 'svelte/animate';
	import { scale } from 'svelte/transition';

	let { balls }: { balls: number[] } = $props();
</script>

<div class="last-balls" aria-live="polite" aria-atomic="true">
	{#if balls.length === 0}
		<p class="empty">Aún no hay bolas</p>
	{:else}
		<ul class="row">
			{#each balls as n, i (n)}
				<li
					class={['slot', i === 0 && 'current', i > 0 && 'prev']}
					animate:flip={{ duration: 320 }}
					in:scale={{ duration: 380, start: 0.55, opacity: 0 }}
				>
					<span class="ball">
						<span class="num">{n}</span>
					</span>
					{#if i === 0}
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
		gap: 0.4rem;
		will-change: transform;
	}

	.ball {
		display: grid;
		place-items: center;
		border-radius: var(--radius-ball);
		aspect-ratio: 1;
	}

	.current .ball {
		width: clamp(6.5rem, 28vw, 8.5rem);
		height: clamp(6.5rem, 28vw, 8.5rem);
		background: radial-gradient(circle at 32% 28%, #ff8a7a, var(--color-coral) 55%, var(--color-coral-deep));
		box-shadow: var(--shadow-ball);
		color: var(--color-cream);
	}

	.prev .ball {
		width: clamp(3.75rem, 16vw, 4.75rem);
		height: clamp(3.75rem, 16vw, 4.75rem);
		background: radial-gradient(circle at 30% 25%, var(--color-teal-mid), var(--color-teal));
		color: var(--color-paper);
		opacity: 0.92;
	}

	.num {
		font-family: var(--font-display);
		font-weight: 800;
		font-optical-sizing: auto;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	.current .num {
		font-size: clamp(2.5rem, 12vw, 3.5rem);
	}

	.prev .num {
		font-size: clamp(1.35rem, 6vw, 1.85rem);
	}

	.label {
		font-family: var(--font-body);
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--color-ink-muted);
	}

	@media (min-width: 480px) {
		.row {
			gap: 1.25rem;
		}
	}
</style>
