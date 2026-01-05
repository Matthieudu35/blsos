import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { env } from '$env/dynamic/private';

if (!env.DATABASE_URL) {
	throw new Error('DATABASE_URL is not set. Please check your environment configuration.');
}

// Configuration de la connexion avec options optimisées
const client = postgres(env.DATABASE_URL, {
	// Options pour le développement local
	debug: env.NODE_ENV === 'development',
	// Pool de connexions
	max: 10,
	idle_timeout: 20,
	connect_timeout: 10,
	// SSL pour Supabase en production
	ssl: env.DATABASE_URL.includes('supabase.co') ? 'require' : false
});

export const db = drizzle(client, { schema });
