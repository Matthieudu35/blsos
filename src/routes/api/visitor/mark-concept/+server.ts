import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { updateVisitorData } from '$lib/server/visitor';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.visitor) {
		return json({ error: 'Pas de session visiteur' }, { status: 401 });
	}

	try {
		const { conceptId } = await request.json();
		
		if (!conceptId) {
			return json({ error: 'ID de concept requis' }, { status: 400 });
		}

		// Ajouter le concept aux concepts vus si il n'y est pas déjà
		const updatedConcepts = locals.visitor.viewedConcepts.includes(conceptId) 
			? locals.visitor.viewedConcepts 
			: [...locals.visitor.viewedConcepts, conceptId];

		await updateVisitorData(locals.visitor.id, {
			viewedConcepts: updatedConcepts
		});

		// Mettre à jour les locals
		locals.visitor.viewedConcepts = updatedConcepts;

		return json({ success: true });
	} catch (error) {
		console.error('Erreur lors du marquage du concept:', error);
		return json({ error: 'Erreur serveur' }, { status: 500 });
	}
};
