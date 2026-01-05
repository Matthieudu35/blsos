import type { Handle } from '@sveltejs/kit';
import * as auth from '$lib/server/auth';
import * as visitor from '$lib/server/visitor';

const handleAuth: Handle = async ({ event, resolve }) => {
	const sessionToken = event.cookies.get(auth.sessionCookieName);
	const visitorToken = event.cookies.get(visitor.visitorCookieName);

	// Priorité à l'authentification utilisateur
	if (sessionToken) {
		const { session, user } = await auth.validateSessionToken(sessionToken);

		if (session) {
			auth.setSessionTokenCookie(event, sessionToken, session.expiresAt);
			event.locals.user = user;
			event.locals.session = session;
			event.locals.visitor = null;
			event.locals.visitorSession = null;
		} else {
			auth.deleteSessionTokenCookie(event);
			// Si la session utilisateur est invalide, essayer de créer une session visiteur
			await handleVisitorSession(event);
		}
	} else if (visitorToken) {
		// Gérer la session visiteur
		await handleVisitorSession(event, visitorToken);
	} else {
		// Aucune session, créer une nouvelle session visiteur
		await handleVisitorSession(event);
	}

	return resolve(event);
};

/**
 * Gère la session visiteur
 */
async function handleVisitorSession(event: RequestEvent, existingToken?: string) {
	if (existingToken) {
		const { visitor: visitorData, visitorSession } = await visitor.validateVisitorSessionToken(existingToken);
		
		if (visitorData && visitorSession) {
			visitor.setVisitorSessionCookie(event, existingToken, visitorSession.expiresAt);
			event.locals.visitor = visitorData;
			event.locals.visitorSession = visitorSession;
			event.locals.user = null;
			event.locals.session = null;
			return;
		} else {
			// Token invalide, le supprimer
			visitor.deleteVisitorSessionCookie(event);
		}
	}

	// Créer une nouvelle session visiteur
	try {
		const newVisitor = await visitor.createVisitor();
		const newVisitorSession = await visitor.createVisitorSession(newVisitor.id);
		const newToken = generateVisitorTokenFromSession(newVisitorSession);
		
		visitor.setVisitorSessionCookie(event, newToken, newVisitorSession.expiresAt);
		event.locals.visitor = newVisitor;
		event.locals.visitorSession = newVisitorSession;
		event.locals.user = null;
		event.locals.session = null;
	} catch (error) {
		console.error('Erreur lors de la création de la session visiteur:', error);
		event.locals.visitor = null;
		event.locals.visitorSession = null;
		event.locals.user = null;
		event.locals.session = null;
	}
}

/**
 * Génère un token visiteur à partir d'une session (pour la reconstruction)
 */
function generateVisitorTokenFromSession(session: any): string {
	// Cette fonction devrait être implémentée selon votre logique de token
	// Pour l'instant, on utilise une approche simple
	return session.id;
}

export const handle: Handle = handleAuth;
