#!/usr/bin/env node

/**
 * Script de test pour vérifier la configuration locale
 * Usage: node scripts/test-local.js
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../src/lib/server/db/schema.js';

const DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/blsos_dev';

async function testDatabaseConnection() {
    console.log('🔍 Test de connexion à la base de données locale...');
    
    try {
        const client = postgres(DATABASE_URL);
        const db = drizzle(client, { schema });
        
        // Test de connexion simple
        const result = await client`SELECT version()`;
        console.log('✅ Connexion réussie !');
        console.log(`📊 Version PostgreSQL: ${result[0].version}`);
        
        // Test des tables
        console.log('🗄️ Vérification des tables...');
        
        // Vérifier si les tables existent
        const tables = await client`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            AND table_name IN ('user', 'session', 'visitor', 'visitor_session')
        `;
        
        console.log(`📋 Tables trouvées: ${tables.map(t => t.table_name).join(', ')}`);
        
        if (tables.length >= 4) {
            console.log('✅ Toutes les tables sont présentes !');
        } else {
            console.log('⚠️ Certaines tables manquent. Exécutez: npm run db:push');
        }
        
        await client.end();
        console.log('🎉 Test terminé avec succès !');
        
    } catch (error) {
        console.error('❌ Erreur de connexion:', error.message);
        console.log('\n💡 Solutions possibles:');
        console.log('1. Vérifiez que PostgreSQL est démarré: docker compose ps');
        console.log('2. Redémarrez PostgreSQL: docker compose restart');
        console.log('3. Vérifiez la configuration: .env.development');
        process.exit(1);
    }
}

async function testEnvironment() {
    console.log('🌍 Test de l\'environnement...');
    
    const requiredEnvVars = ['DATABASE_URL', 'NODE_ENV'];
    const missing = requiredEnvVars.filter(env => !process.env[env]);
    
    if (missing.length > 0) {
        console.log(`⚠️ Variables d'environnement manquantes: ${missing.join(', ')}`);
        console.log('💡 Créez un fichier .env.development avec les variables requises');
    } else {
        console.log('✅ Variables d\'environnement configurées');
    }
}

async function main() {
    console.log('🚀 Test de configuration locale - blsos.fr');
    console.log('==========================================\n');
    
    await testEnvironment();
    console.log('');
    await testDatabaseConnection();
    
    console.log('\n📚 Prochaines étapes:');
    console.log('1. npm run dev - Démarrer le serveur de développement');
    console.log('2. http://localhost:5173 - Ouvrir l\'application');
    console.log('3. http://localhost:8080 - Interface pgAdmin (admin@blsos.local / admin)');
}

main().catch(console.error);
