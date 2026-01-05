import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import pkg from 'pg';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

const { Client } = pkg;

async function main(): Promise<void> {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        throw new Error('DATABASE_URL is not set');
    }

    const client = new Client({ connectionString });
    await client.connect();

    const db = drizzle(client);

    await migrate(db, { migrationsFolder: 'drizzle' });

    await client.end();
    console.log('✅ Migrations appliquées');
}

main().catch((err) => {
    console.error('❌ Migration failed:', err);
    process.exit(1);
});



