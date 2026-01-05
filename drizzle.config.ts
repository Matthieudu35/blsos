import { defineConfig } from 'drizzle-kit';
import { config as loadEnv } from 'dotenv';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Load env file based on NODE_ENV (defaults to development)
const nodeEnv = process.env.NODE_ENV || 'development';
const envFile = `.env.${nodeEnv}`;
const envPath = resolve(process.cwd(), envFile);
if (existsSync(envPath)) {
    loadEnv({ path: envPath });
}

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');

export default defineConfig({
    schema: './src/lib/server/db/schema.ts',
    dialect: 'postgresql',
    dbCredentials: { url: process.env.DATABASE_URL },
    verbose: true,
    strict: true
});
