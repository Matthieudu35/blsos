import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { updateVisitorData } from '$lib/server/visitor';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.visitor) {
		return json({ error: 'Pas de session visiteur' }, { status: 401 });
	}

	try {
		const { itemId, note } = await request.json();
		
		if (!itemId) {
			return json({ error: 'ID d\'élément requis' }, { status: 400 });
		}

		// Mettre à jour les notes personnelles
		const updatedNotes = {
			...locals.visitor.personalNotes,
			[itemId]: note || ''
		};

		await updateVisitorData(locals.visitor.id, {
			personalNotes: updatedNotes
		});

		// Mettre à jour les locals
		locals.visitor.personalNotes = updatedNotes;

		return json({ success: true });
	} catch (error) {
		console.error('Erreur lors de la sauvegarde de la note:', error);
		return json({ error: 'Erreur serveur' }, { status: 500 });
	}
};
