<script lang="ts">
	import { pwaInfo } from 'virtual:pwa-info';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import './layout.css';

	let { children }: LayoutProps = $props();

	const webManifestLink = $derived(pwaInfo?.webManifest?.linkTag ?? '');
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap"
		rel="stylesheet"
	/>
	<link rel="icon" href={favicon} />
	<meta name="description" content="mae-mia — Cantor de bolas del bingo (1–90)" />
	<meta name="theme-color" content="#0f3d3e" />
	<meta name="apple-mobile-web-app-capable" content="yes" />
	<meta name="apple-mobile-web-app-status-bar-style" content="default" />
	<meta name="apple-mobile-web-app-title" content="mae-mia" />
	<title>mae-mia · Cantor de bingo</title>
	{#if webManifestLink}
		{@html webManifestLink}
	{/if}
</svelte:head>

{@render children()}
