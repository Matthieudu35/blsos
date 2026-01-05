import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ mode }) => {
	// Charger les variables d'environnement selon le mode
	const env = loadEnv(mode, process.cwd(), '');
	
	return {
		plugins: [tailwindcss(), sveltekit()],
		define: {
			// Exposer les variables d'environnement nécessaires
			'process.env.NODE_ENV': JSON.stringify(mode)
		},
		server: {
			port: 5173,
			host: true
		}
	};
});
