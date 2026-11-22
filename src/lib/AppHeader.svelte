<script lang="ts">
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';

	let {
		children
	}: {
		children?: Snippet;
	} = $props();

	const path = $derived(page.url.pathname);
</script>

<header class="app-header">
	<a class="brand" href="/">mae-mia</a>
	<nav class="menu" aria-label="Menú">
		<a
			class={['nav-link', path.startsWith('/bingo') && 'active']}
			href="/bingo"
			aria-current={path.startsWith('/bingo') ? 'page' : undefined}
		>
			Bingo
		</a>
		<a
			class={['nav-link', path.startsWith('/sorteo') && 'active']}
			href="/sorteo"
			aria-current={path.startsWith('/sorteo') ? 'page' : undefined}
		>
			Sorteo
		</a>
		<a
			class={['nav-link', path.startsWith('/americanos') && 'active']}
			href="/americanos"
			aria-current={path.startsWith('/americanos') ? 'page' : undefined}
		>
			Pádel
		</a>
		{#if children}
			{@render children()}
		{/if}
	</nav>
</header>

<style>
	.app-header {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.85rem 1rem;
		background: color-mix(in srgb, var(--color-paper) 88%, transparent);
		backdrop-filter: blur(10px);
	}

	.brand {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 800;
		font-optical-sizing: auto;
		font-size: clamp(1.55rem, 6vw, 2rem);
		line-height: 1;
		letter-spacing: -0.03em;
		color: var(--color-teal);
		text-decoration: none;
	}

	.menu {
		display: flex;
		align-items: center;
		gap: 0.15rem;
	}

	.nav-link {
		padding: 0.4rem 0.55rem;
		border-radius: 0.65rem;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 0.88rem;
		color: var(--color-teal);
		text-decoration: none;
		opacity: 0.7;
		transition:
			background-color 0.15s var(--ease-out),
			opacity 0.15s var(--ease-out);
	}

	.nav-link:hover {
		opacity: 1;
		background: rgb(15 61 62 / 0.08);
	}

	.nav-link.active {
		opacity: 1;
		background: rgb(15 61 62 / 0.1);
	}

	@media (min-width: 640px) {
		.app-header {
			padding: 1rem 1.5rem;
		}
	}
</style>
