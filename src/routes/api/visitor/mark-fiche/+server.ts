import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { updateVisitorData } from '$lib/server/visitor';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.visitor) {
		return json({ error: 'Pas de session visiteur' }, { status: 401 });
	}

	try {
		const { ficheId } = await request.json();
		
		if (!ficheId) {
			return json({ error: 'ID de fiche requis' }, { status: 400 });
		}

		// Ajouter la fiche aux fiches vues si elle n'y est pas déjà
		const updatedFiches = locals.visitor.viewedFiches.includes(ficheId) 
			? locals.visitor.viewedFiches 
			: [...locals.visitor.viewedFiches, ficheId];

		await updateVisitorData(locals.visitor.id, {
			viewedFiches: updatedFiches
		});

		// Mettre à jour les locals
		locals.visitor.viewedFiches = updatedFiches;

		return json({ success: true });
	} catch (error) {
		console.error('Erreur lors du marquage de la fiche:', error);
		return json({ error: 'Erreur serveur' }, { status: 500 });
	}
};
