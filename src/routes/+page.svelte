<script lang="ts">
	import { visitorStore, isVisitor, visitorActions } from '$lib/stores/visitor';
	import { onMount } from 'svelte';

	let demoFicheId = 'demo-fiche-1';
	let demoNote = '';
	let demoPreferences = { theme: 'light' as const };

	onMount(() => {
		// Simuler le chargement des données visiteur
		console.log('Store visiteur:', $visitorStore);
	});

	async function handleMarkFiche() {
		await visitorActions.markFicheAsViewed(demoFicheId);
		alert('Fiche marquée comme vue !');
	}

	async function handleSaveNote() {
		await visitorActions.savePersonalNote('demo-item', demoNote);
		alert('Note sauvegardée !');
	}

	async function handleUpdatePreferences() {
		await visitorActions.updatePreferences(demoPreferences);
		alert('Préférences mises à jour !');
	}
</script>

<svelte:head>
	<title>blsos.fr - Plateforme BLSES</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
	<div class="container mx-auto px-4 py-8">
		<header class="text-center mb-12">
			<h1 class="text-4xl font-bold text-gray-900 mb-4">
				Bienvenue sur <span class="text-blue-600">blsos.fr</span>
			</h1>
			<p class="text-xl text-gray-600 mb-8">
				Plateforme immersive d'aide à la préparation du concours BLSES
			</p>
		</header>

		{#if $isVisitor}
			<div class="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
				<h2 class="text-lg font-semibold text-blue-900 mb-2">
					🎉 Session visiteur active !
				</h2>
				<p class="text-blue-700 mb-4">
					Votre progression est sauvegardée localement. Créez un compte pour la synchroniser.
				</p>
				
				{#if $visitorStore.visitor}
					<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
						<div class="bg-white p-4 rounded-lg shadow">
							<h3 class="font-semibold text-gray-900">Fiches consultées</h3>
							<p class="text-2xl font-bold text-blue-600">
								{$visitorStore.visitor.viewedFiches?.length || 0}
							</p>
						</div>
						<div class="bg-white p-4 rounded-lg shadow">
							<h3 class="font-semibold text-gray-900">Frises consultées</h3>
							<p class="text-2xl font-bold text-green-600">
								{$visitorStore.visitor.viewedFrises?.length || 0}
							</p>
						</div>
						<div class="bg-white p-4 rounded-lg shadow">
							<h3 class="font-semibold text-gray-900">Concepts vus</h3>
							<p class="text-2xl font-bold text-purple-600">
								{$visitorStore.visitor.viewedConcepts?.length || 0}
							</p>
						</div>
					</div>
				{/if}

				<!-- Démonstration des fonctionnalités -->
				<div class="space-y-4">
					<div class="flex flex-wrap gap-2">
						<button
							on:click={handleMarkFiche}
							class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
						>
							Marquer une fiche comme vue
						</button>
					</div>

					<div class="flex gap-2">
						<input
							bind:value={demoNote}
							placeholder="Votre note personnelle..."
							class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
						/>
						<button
							on:click={handleSaveNote}
							class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
						>
							Sauvegarder
						</button>
					</div>

					<div class="flex gap-2">
						<select
							bind:value={demoPreferences.theme}
							class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
						>
							<option value="light">Thème clair</option>
							<option value="dark">Thème sombre</option>
						</select>
						<button
							on:click={handleUpdatePreferences}
							class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
						>
							Mettre à jour
						</button>
					</div>
				</div>
			</div>
		{:else}
			<div class="bg-gray-100 border border-gray-300 rounded-lg p-6 mb-8">
				<h2 class="text-lg font-semibold text-gray-900 mb-2">
					Session utilisateur connecté
				</h2>
				<p class="text-gray-700">
					Vous êtes connecté avec un compte utilisateur.
				</p>
			</div>
		{/if}

		<main class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			<div class="bg-white rounded-lg shadow-md p-6">
				<h3 class="text-xl font-semibold text-gray-900 mb-3">📚 Fiches de cours</h3>
				<p class="text-gray-600 mb-4">
					Accédez à des fiches complètes dans les 6 matières du BLSES.
				</p>
				<button class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
					Explorer les fiches
				</button>
			</div>

			<div class="bg-white rounded-lg shadow-md p-6">
				<h3 class="text-xl font-semibold text-gray-900 mb-3">⏰ Frise chronologique</h3>
				<p class="text-gray-600 mb-4">
					Explorez l'histoire de manière interactive et filtrée.
				</p>
				<button class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
					Voir la frise
				</button>
			</div>

			<div class="bg-white rounded-lg shadow-md p-6">
				<h3 class="text-xl font-semibold text-gray-900 mb-3">🧠 Carte mentale</h3>
				<p class="text-gray-600 mb-4">
					Visualisez les liens entre concepts et personnages.
				</p>
				<button class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
					Explorer la carte
				</button>
			</div>
		</main>
	</div>
</div>
