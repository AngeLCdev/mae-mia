<script lang="ts">
	import AppHeader from '#lib/AppHeader.svelte';
</script>

<AppHeader />

<main class="page-shell home">
	<p class="brand-hero">mae-mia</p>
	<p class="lead">Elige una actividad</p>

	<nav class="apps" aria-label="Actividades">
		<a class="app-link" href="/bingo">
			<span class="app-name">Bingo</span>
			<span class="app-desc">Sacar bolas al azar</span>
		</a>
		<a class="app-link" href="/sorteo">
			<span class="app-name">Sorteo</span>
			<span class="app-desc">Elegir ganadores de un rango</span>
		</a>
		<a class="app-link" href="/americanos">
			<span class="app-name">Americanos</span>
			<span class="app-desc">Pádel por parejas, todos contra todos</span>
		</a>
	</nav>
</main>

<style>
	.home {
		min-height: min(80dvh, 36rem);
		justify-content: center;
		align-items: stretch;
		text-align: center;
		gap: 1.5rem;
	}

	.brand-hero {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: clamp(3rem, 16vw, 4.75rem);
		line-height: 0.92;
		letter-spacing: -0.03em;
		color: var(--color-teal);
	}

	.lead {
		margin: 0;
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 1.1rem;
		color: var(--color-ink-muted);
	}

	.apps {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		width: 100%;
		max-width: 22rem;
		margin: 0.5rem auto 0;
	}

	.app-link {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.25rem;
		padding: 1.15rem 1.25rem;
		border-radius: 1rem;
		text-decoration: none;
		text-align: left;
		background: rgb(15 61 62 / 0.07);
		transition:
			background-color 0.15s var(--ease-out),
			transform 0.15s var(--ease-out);
	}

	.app-link:hover {
		background: rgb(15 61 62 / 0.12);
		transform: translateY(-1px);
	}

	.app-name {
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.45rem;
		letter-spacing: -0.02em;
		color: var(--color-teal);
	}

	.app-desc {
		font-family: var(--font-body);
		font-size: 0.95rem;
		color: var(--color-ink-muted);
	}
</style>
