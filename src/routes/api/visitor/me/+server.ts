import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
	if (locals.visitor) {
		return json({
			visitor: locals.visitor,
			isVisitor: true
		});
	}
	
	return json({
		visitor: null,
		isVisitor: false
	});
};
