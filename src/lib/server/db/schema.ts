import { pgTable, serial, integer, text, timestamp, jsonb, boolean, pgEnum } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const user = pgTable('user', {
	id: text('id').primaryKey(),
	age: integer('age'),
	username: text('username').notNull().unique(),
	passwordHash: text('password_hash').notNull()
});

export const session = pgTable('session', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id),
	expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'date' }).notNull()
});

// Table pour les visiteurs (sessions anonymes)
export const visitor = pgTable('visitor', {
	id: text('id').primaryKey(),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
	lastSeen: timestamp('last_seen', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
	// Données de progression du visiteur
	viewedFiches: jsonb('viewed_fiches').$type<string[]>().notNull().default([]),
	viewedFrises: jsonb('viewed_frises').$type<string[]>().notNull().default([]),
	viewedConcepts: jsonb('viewed_concepts').$type<string[]>().notNull().default([]),
	// Notes personnelles du visiteur
	personalNotes: jsonb('personal_notes').$type<Record<string, string>>().notNull().default({}),
	// Préférences du visiteur
	preferences: jsonb('preferences').$type<{
		theme?: 'light' | 'dark';
		subjects?: string[];
		revisionReminders?: boolean;
	}>().notNull().default({}),
	// Migration vers compte utilisateur
	migratedToUserId: text('migrated_to_user_id').references(() => user.id),
	migratedAt: timestamp('migrated_at', { withTimezone: true, mode: 'date' })
});

// Table pour les sessions de visiteurs (cookies)
export const visitorSession = pgTable('visitor_session', {
	id: text('id').primaryKey(),
	visitorId: text('visitor_id')
		.notNull()
		.references(() => visitor.id),
	expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'date' }).notNull(),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

export type Session = typeof session.$inferSelect;
export type User = typeof user.$inferSelect;
export type Visitor = typeof visitor.$inferSelect;
export type VisitorSession = typeof visitorSession.$inferSelect;

// --- Domain tables ---
// Enum pour les matières: histoire, philosophie, litterature, ses, maths, anglais
// Valeurs DB stables (lowercase, sans accents) pour l'UI: Histoire / Philosophie / Littérature / SES / Maths / Anglais
export const subjectEnum = pgEnum('subject_enum', ['histoire', 'philosophie', 'litterature', 'ses', 'maths', 'anglais']);

export const fiche = pgTable('fiche', {
    id: text('id').primaryKey(),
    // matière: histoire, philosophie, litterature, ses, maths, anglais (lowercase, sans accents)
    subject: subjectEnum('subject').notNull(),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    contentMarkdown: text('content_markdown').notNull().default(''),
    content: jsonb('content').$type<{
        blocks: Array<{ type: string; data: unknown }>;
    }>().notNull().default({ blocks: [] }),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    published: boolean('published').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
    authorUserId: text('author_user_id').references(() => user.id)
});

export const event = pgTable('event', {
    id: text('id').primaryKey(),
    // type: view_fiche, view_frise, view_concept, add_note, update_pref, etc.
    type: text('type').notNull(),
    visitorId: text('visitor_id').references(() => visitor.id),
    userId: text('user_id').references(() => user.id),
    ficheSlug: text('fiche_slug'),
    payload: jsonb('payload').$type<Record<string, unknown> | null>().default(null),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

export type Fiche = typeof fiche.$inferSelect;
export type Event = typeof event.$inferSelect;

// Links associated to fiches
export const link = pgTable('link', {
    id: text('id').primaryKey().default(sql`gen_random_uuid()`),
    ficheId: text('fiche_id')
        .notNull()
        .references(() => fiche.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    url: text('url').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

export type Link = typeof link.$inferSelect;
