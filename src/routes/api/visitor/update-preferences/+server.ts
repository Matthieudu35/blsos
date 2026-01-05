import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { updateVisitorData } from '$lib/server/visitor';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.visitor) {
		return json({ error: 'Pas de session visiteur' }, { status: 401 });
	}

	try {
		const { preferences } = await request.json();
		
		if (!preferences || typeof preferences !== 'object') {
			return json({ error: 'Préférences invalides' }, { status: 400 });
		}

		// Mettre à jour les préférences
		const updatedPreferences = {
			...locals.visitor.preferences,
			...preferences
		};

		await updateVisitorData(locals.visitor.id, {
			preferences: updatedPreferences
		});

		// Mettre à jour les locals
		locals.visitor.preferences = updatedPreferences;

		return json({ success: true });
	} catch (error) {
		console.error('Erreur lors de la mise à jour des préférences:', error);
		return json({ error: 'Erreur serveur' }, { status: 500 });
	}
};
