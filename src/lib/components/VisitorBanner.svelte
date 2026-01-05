<script lang="ts">
	import { onMount } from 'svelte';
	import { visitorStore, isVisitor } from '$lib/stores/visitor';
	import { page } from '$app/stores';

	let showBanner = false;
	let isDismissed = false;

	// Afficher le bandeau seulement pour les visiteurs et pas sur la page de connexion
	$: showBanner = $isVisitor && !isDismissed && !$page.url.pathname.includes('/login');

	onMount(() => {
		// Vérifier si le bandeau a été masqué dans le localStorage
		const dismissed = localStorage.getItem('blsos-visitor-banner-dismissed');
		if (dismissed === 'true') {
			isDismissed = true;
		}
	});

	function dismissBanner() {
		isDismissed = true;
		localStorage.setItem('blsos-visitor-banner-dismissed', 'true');
	}

	function goToLogin() {
		// Rediriger vers la page de connexion
		window.location.href = '/login';
	}
</script>

{#if showBanner}
	<div class="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
		<div class="container mx-auto px-4 py-3">
			<div class="flex items-center justify-between">
				<div class="flex items-center space-x-3">
					<div class="flex-shrink-0">
						<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
							<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path>
						</svg>
					</div>
					<div>
						<p class="text-sm font-medium">
							📌 Crée un compte pour enregistrer ta progression
						</p>
						<p class="text-xs opacity-90">
							Sauvegarde tes fiches consultées, tes notes personnelles et tes préférences
						</p>
					</div>
				</div>
				<div class="flex items-center space-x-2">
					<button
						on:click={goToLogin}
						class="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors duration-200"
					>
						Créer un compte
					</button>
					<button
						on:click={dismissBanner}
						class="text-white hover:text-gray-200 transition-colors duration-200 p-1"
						aria-label="Fermer le bandeau"
					>
						<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
							<path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
						</svg>
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	/* Animation d'entrée */
	:global(.visitor-banner-enter) {
		animation: slideDown 0.3s ease-out;
	}

	@keyframes slideDown {
		from {
			transform: translateY(-100%);
			opacity: 0;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}
</style>
