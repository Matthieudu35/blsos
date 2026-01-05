<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import VisitorBanner from '$lib/components/VisitorBanner.svelte';
	import { onMount } from 'svelte';
	import { visitorStore } from '$lib/stores/visitor';
	import { page } from '$app/stores';

	let { children } = $props();

	// Initialiser le store visiteur au chargement
	onMount(async () => {
		try {
			// Récupérer les données du visiteur depuis le serveur
			const response = await fetch('/api/visitor/me');
			if (response.ok) {
				const data = await response.json();
				visitorStore.set({
					visitor: data.visitor,
					isLoading: false,
					error: null
				});
			} else {
				visitorStore.set({
					visitor: null,
					isLoading: false,
					error: null
				});
			}
		} catch (error) {
			console.error('Erreur lors du chargement des données visiteur:', error);
			visitorStore.set({
				visitor: null,
				isLoading: false,
				error: 'Erreur de chargement'
			});
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<VisitorBanner />

{@render children?.()}
