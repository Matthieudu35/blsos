# Configuration des environnements - blsos.fr

## 1. Fichiers d'environnement à créer

### `.env.development` (à la racine du projet)
```bash
# Configuration de développement - Base de données locale
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blsos_dev"

# Configuration Supabase (optionnelle pour le dev)
SUPABASE_URL="https://ksjyjqrrndcpqhjoaqzd.supabase.co"
SUPABASE_ANON_KEY="your-anon-key-here"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key-here"

# Mode de développement
NODE_ENV=development
```

### `.env.production` (à la racine du projet)
```bash
# Configuration de production - Supabase
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.ksjyjqrrndcpqhjoaqzd.supabase.co:5432/postgres"
SUPABASE_URL="https://ksjyjqrrndcpqhjoaqzd.supabase.co"
SUPABASE_ANON_KEY="your-anon-key-here"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key-here"

# Mode de production
NODE_ENV=production
```

## 2. Configuration Vite pour les environnements

Le chargement des variables pour Drizzle est automatique via `drizzle.config.ts` qui lit `.env.[NODE_ENV]`. Vite/SvelteKit charge déjà `.env` selon l'environnement.

## 3. Onboarding en une commande

```bash
# Linux/macOS
./scripts/dev-setup.sh

# Windows
scripts\dev-setup.bat
```
Ce script:
- Vérifie Docker et Docker Compose
- Démarre `docker compose up -d` (Postgres 16 + pgAdmin)
- Crée `.env.development` si absent
- Exécute `npm install` (si nécessaire) puis `npm run db:push`

## 4. Flux dev → prod

1. Développer et tester localement sur Postgres (Docker)
2. Générer des migrations: `npm run db:generate`
3. Appliquer localement: `npm run db:migrate`
4. Déployer sur prod (Supabase): positionner `NODE_ENV=production` et `DATABASE_URL` Supabase puis `npm run db:push` (ou via CI)
