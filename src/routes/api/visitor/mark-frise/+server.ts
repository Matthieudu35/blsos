import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { updateVisitorData } from '$lib/server/visitor';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.visitor) {
		return json({ error: 'Pas de session visiteur' }, { status: 401 });
	}

	try {
		const { friseId } = await request.json();
		
		if (!friseId) {
			return json({ error: 'ID de frise requis' }, { status: 400 });
		}

		// Ajouter la frise aux frises vues si elle n'y est pas déjà
		const updatedFrises = locals.visitor.viewedFrises.includes(friseId) 
			? locals.visitor.viewedFrises 
			: [...locals.visitor.viewedFrises, friseId];

		await updateVisitorData(locals.visitor.id, {
			viewedFrises: updatedFrises
		});

		// Mettre à jour les locals
		locals.visitor.viewedFrises = updatedFrises;

		return json({ success: true });
	} catch (error) {
		console.error('Erreur lors du marquage de la frise:', error);
		return json({ error: 'Erreur serveur' }, { status: 500 });
	}
};
