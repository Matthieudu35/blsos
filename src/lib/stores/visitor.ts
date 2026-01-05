import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';
import type { Visitor } from '$lib/server/db/schema';

/**
 * Store pour l'état de la session visiteur
 */
export const visitorStore = writable<{
	visitor: Visitor | null;
	isLoading: boolean;
	error: string | null;
}>({
	visitor: null,
	isLoading: true,
	error: null
});

/**
 * Store dérivé pour vérifier si l'utilisateur est un visiteur
 */
export const isVisitor = derived(visitorStore, ($visitorStore) => {
	return $visitorStore.visitor !== null && !$visitorStore.isLoading;
});

/**
 * Store dérivé pour vérifier si l'utilisateur est connecté (pas visiteur)
 */
export const isAuthenticated = derived(visitorStore, ($visitorStore) => {
	return $visitorStore.visitor === null && !$visitorStore.isLoading;
});

/**
 * Actions pour gérer la session visiteur
 */
export const visitorActions = {
	/**
	 * Marque une fiche comme vue
	 */
	async markFicheAsViewed(ficheId: string) {
		if (!browser) return;
		
		try {
			const response = await fetch('/api/visitor/mark-fiche', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ ficheId })
			});
			
			if (response.ok) {
				// Mettre à jour le store localement
				visitorStore.update(state => {
					if (state.visitor && !state.visitor.viewedFiches?.includes(ficheId)) {
						return {
							...state,
							visitor: {
								...state.visitor,
								viewedFiches: [...(state.visitor.viewedFiches || []), ficheId]
							}
						};
					}
					return state;
				});
			}
		} catch (error) {
			console.error('Erreur lors du marquage de la fiche:', error);
		}
	},

	/**
	 * Marque une frise comme vue
	 */
	async markFriseAsViewed(friseId: string) {
		if (!browser) return;
		
		try {
			const response = await fetch('/api/visitor/mark-frise', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ friseId })
			});
			
			if (response.ok) {
				visitorStore.update(state => {
					if (state.visitor && !state.visitor.viewedFrises?.includes(friseId)) {
						return {
							...state,
							visitor: {
								...state.visitor,
								viewedFrises: [...(state.visitor.viewedFrises || []), friseId]
							}
						};
					}
					return state;
				});
			}
		} catch (error) {
			console.error('Erreur lors du marquage de la frise:', error);
		}
	},

	/**
	 * Marque un concept comme vu
	 */
	async markConceptAsViewed(conceptId: string) {
		if (!browser) return;
		
		try {
			const response = await fetch('/api/visitor/mark-concept', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ conceptId })
			});
			
			if (response.ok) {
				visitorStore.update(state => {
					if (state.visitor && !state.visitor.viewedConcepts?.includes(conceptId)) {
						return {
							...state,
							visitor: {
								...state.visitor,
								viewedConcepts: [...(state.visitor.viewedConcepts || []), conceptId]
							}
						};
					}
					return state;
				});
			}
		} catch (error) {
			console.error('Erreur lors du marquage du concept:', error);
		}
	},

	/**
	 * Sauvegarde une note personnelle
	 */
	async savePersonalNote(itemId: string, note: string) {
		if (!browser) return;
		
		try {
			const response = await fetch('/api/visitor/save-note', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ itemId, note })
			});
			
			if (response.ok) {
				visitorStore.update(state => {
					if (state.visitor) {
						return {
							...state,
							visitor: {
								...state.visitor,
								personalNotes: {
									...(state.visitor.personalNotes || {}),
									[itemId]: note
								}
							}
						};
					}
					return state;
				});
			}
		} catch (error) {
			console.error('Erreur lors de la sauvegarde de la note:', error);
		}
	},

	/**
	 * Met à jour les préférences
	 */
	async updatePreferences(preferences: Partial<Visitor['preferences']>) {
		if (!browser) return;
		
		try {
			const response = await fetch('/api/visitor/update-preferences', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ preferences })
			});
			
			if (response.ok) {
				visitorStore.update(state => {
					if (state.visitor) {
						return {
							...state,
							visitor: {
								...state.visitor,
								preferences: {
									...(state.visitor.preferences || {}),
									...preferences
								}
							}
						};
					}
					return state;
				});
			}
		} catch (error) {
			console.error('Erreur lors de la mise à jour des préférences:', error);
		}
	},

	/**
	 * Réinitialise le store
	 */
	reset() {
		visitorStore.set({
			visitor: null,
			isLoading: false,
			error: null
		});
	}
};
