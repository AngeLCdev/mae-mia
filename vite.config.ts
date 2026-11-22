import adapter from '@sveltejs/adapter-static';
import { withPwa } from '@vite-pwa/sveltekit';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		withPwa(
			{
				compilerOptions: {
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter({
					fallback: '200.html'
				})
			},
			{
				registerType: 'autoUpdate',
				manifest: {
					name: 'mae-mia Bingo',
					short_name: 'Bingo',
					description: 'Cantor de bolas del bingo (1–90)',
					theme_color: '#0f3d3e',
					background_color: '#f3efe6',
					display: 'standalone',
					lang: 'es',
					start_url: '/',
					icons: [
						{
							src: 'pwa-192.png',
							sizes: '192x192',
							type: 'image/png'
						},
						{
							src: 'pwa-512.png',
							sizes: '512x512',
							type: 'image/png'
						}
					]
				},
				kit: {
					adapterFallback: '200.html'
				}
			}
		)
	]
});
