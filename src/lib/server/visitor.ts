import type { RequestEvent } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { sha256 } from '@oslojs/crypto/sha2';
import { encodeBase64url, encodeHexLowerCase } from '@oslojs/encoding';
import { db } from '$lib/server/db';
import * as table from '$lib/server/db/schema';

const DAY_IN_MS = 1000 * 60 * 60 * 24;
const VISITOR_SESSION_DURATION = DAY_IN_MS * 90; // 90 jours pour les visiteurs

export const visitorCookieName = 'blsos-visitor';

/**
 * Génère un ID unique pour un visiteur
 */
export function generateVisitorId(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(16));
	return encodeBase64url(bytes);
}

/**
 * Génère un token de session pour un visiteur
 */
export function generateVisitorSessionToken(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(18));
	return encodeBase64url(bytes);
}

/**
 * Crée un nouveau visiteur dans la base de données
 */
export async function createVisitor(): Promise<table.Visitor> {
	const visitorId = generateVisitorId();
	const visitor: table.Visitor = {
		id: visitorId,
		createdAt: new Date(),
		lastSeen: new Date(),
		viewedFiches: [],
		viewedFrises: [],
		viewedConcepts: [],
		personalNotes: {},
		preferences: {}
	};
	
	await db.insert(table.visitor).values(visitor);
	return visitor;
}

/**
 * Crée une session pour un visiteur
 */
export async function createVisitorSession(visitorId: string): Promise<table.VisitorSession> {
	const token = generateVisitorSessionToken();
	const sessionId = encodeHexLowerCase(sha256(new TextEncoder().encode(token)));
	const session: table.VisitorSession = {
		id: sessionId,
		visitorId,
		expiresAt: new Date(Date.now() + VISITOR_SESSION_DURATION),
		createdAt: new Date()
	};
	
	await db.insert(table.visitorSession).values(session);
	return session;
}

/**
 * Valide un token de session visiteur
 */
export async function validateVisitorSessionToken(token: string) {
	const sessionId = encodeHexLowerCase(sha256(new TextEncoder().encode(token)));
	const [result] = await db
		.select({
			visitor: table.visitor,
			visitorSession: table.visitorSession
		})
		.from(table.visitorSession)
		.innerJoin(table.visitor, eq(table.visitorSession.visitorId, table.visitor.id))
		.where(eq(table.visitorSession.id, sessionId));

	if (!result) {
		return { visitor: null, visitorSession: null };
	}

	const { visitor, visitorSession } = result;

	// Vérifier si la session a expiré
	const sessionExpired = Date.now() >= visitorSession.expiresAt.getTime();
	if (sessionExpired) {
		await db.delete(table.visitorSession).where(eq(table.visitorSession.id, visitorSession.id));
		return { visitor: null, visitorSession: null };
	}

	// Mettre à jour lastSeen
	await db
		.update(table.visitor)
		.set({ lastSeen: new Date() })
		.where(eq(table.visitor.id, visitor.id));

	return { visitor, visitorSession };
}

export type VisitorSessionValidationResult = Awaited<ReturnType<typeof validateVisitorSessionToken>>;

/**
 * Invalide une session visiteur
 */
export async function invalidateVisitorSession(sessionId: string) {
	await db.delete(table.visitorSession).where(eq(table.visitorSession.id, sessionId));
}

/**
 * Définit le cookie de session visiteur
 */
export function setVisitorSessionCookie(event: RequestEvent, token: string, expiresAt: Date) {
	event.cookies.set(visitorCookieName, token, {
		expires: expiresAt,
		path: '/',
		httpOnly: true,
		secure: true,
		sameSite: 'lax'
	});
}

/**
 * Supprime le cookie de session visiteur
 */
export function deleteVisitorSessionCookie(event: RequestEvent) {
	event.cookies.delete(visitorCookieName, {
		path: '/'
	});
}

/**
 * Met à jour les données d'un visiteur
 */
export async function updateVisitorData(
	visitorId: string, 
	updates: Partial<Pick<table.Visitor, 'viewedFiches' | 'viewedFrises' | 'viewedConcepts' | 'personalNotes' | 'preferences'>>
) {
	await db
		.update(table.visitor)
		.set(updates)
		.where(eq(table.visitor.id, visitorId));
}

/**
 * Migre un visiteur vers un compte utilisateur
 */
export async function migrateVisitorToUser(visitorId: string, userId: string) {
	await db
		.update(table.visitor)
		.set({ 
			migratedToUserId: userId, 
			migratedAt: new Date() 
		})
		.where(eq(table.visitor.id, visitorId));
}

/**
 * Récupère les données d'un visiteur par son ID
 */
export async function getVisitorById(visitorId: string) {
	const [visitor] = await db
		.select()
		.from(table.visitor)
		.where(eq(table.visitor.id, visitorId));
	
	return visitor;
}
