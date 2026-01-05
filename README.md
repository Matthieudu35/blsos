# blsos.fr - Plateforme BLSES

Plateforme immersive d'aide à la préparation du concours **BLSES** (équivalent B/L hypokhâgne / ENS) destinée aux étudiants en sciences humaines.

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+
- Docker & Docker Compose
- npm ou pnpm

### Installation
```bash
# Cloner le projet
git clone <repository-url>
cd blsos

# Installer les dépendances
npm install

# Configurer l'environnement (voir section Configuration)
```

## 🗄️ Configuration de la base de données

### Développement local (recommandé)

1. **Démarrer PostgreSQL local :**
```bash
# Démarrer la base de données locale (PostgreSQL 16 + pgAdmin)
docker compose up -d

# Vérifier que le service est actif
docker compose ps
```

2. **Configurer l'environnement :**
Créez un fichier `.env.development` à la racine (les scripts le créent si absent) :
```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blsos_dev"
NODE_ENV=development
```

3. **Exécuter les migrations :**
```bash
# Créer les tables
npm run db:push

# Ou générer et appliquer les migrations
npm run db:generate
npm run db:migrate
```

4. **Onboarding en une commande (optionnel) :**
```bash
# Linux/macOS
./scripts/dev-setup.sh

# Windows
scripts\\dev-setup.bat
```
Ce script démarre Docker, crée `.env.development` si nécessaire et applique les migrations.

### Production (Supabase)

1. **Configurer l'environnement :**
Créez un fichier `.env.production` :
```bash
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.ksjyjqrrndcpqhjoaqzd.supabase.co:5432/postgres"
SUPABASE_URL="https://ksjyjqrrndcpqhjoaqzd.supabase.co"
SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
NODE_ENV=production
```

2. **Déployer les migrations :**
```bash
# Assurez-vous d'avoir NODE_ENV=production avant d'exécuter
npm run db:push
```

## 🛠️ Développement

### Démarrer le serveur de développement
```bash
# Avec base de données locale
npm run dev

# Le serveur sera disponible sur http://localhost:5173
```

### Commandes utiles
```bash
# Base de données
npm run db:push          # Appliquer les changements de schéma
npm run db:generate      # Générer les migrations
npm run db:migrate       # Exécuter les migrations
npm run db:studio        # Interface graphique Drizzle

# Développement
npm run dev              # Serveur de développement
npm run build            # Build de production
npm run preview          # Prévisualiser le build
npm run lint             # Linter le code
npm run format           # Formater le code
```

### Flux dev ↔ prod (Postgres local ↔ Supabase)
- Développez localement sur Postgres via `docker compose up -d` et `.env.development`.
- Générez des migrations avec `npm run db:generate`.
- Validez les migrations localement avec `npm run db:migrate`.
- Pour la production, exportez/chargez `NODE_ENV=production` (Vercel le fait) et exécutez `npm run db:push` pour synchroniser le schéma sur Supabase via `DATABASE_URL` production.
- Sur Vercel, définissez les variables d'environnement: `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

## 🐳 Base de données locale

### Services disponibles
- **PostgreSQL** : `localhost:5432`
- **pgAdmin** : `http://localhost:8080` (admin@blsos.local / admin)

### Connexion directe
```bash
# Avec psql
psql postgresql://postgres:postgres@localhost:5432/blsos_dev

# Avec Docker
docker exec -it blsos-postgres psql -U postgres -d blsos_dev
```

### Gestion des données
```bash
# Arrêter les services
docker compose down

# Supprimer les données (⚠️ ATTENTION)
docker compose down -v

# Redémarrer proprement
docker compose restart
```

## 🏗️ Architecture

### Stack technique
- **Frontend** : SvelteKit + TypeScript + TailwindCSS
- **Backend** : SvelteKit + Drizzle ORM
- **Base de données** : PostgreSQL (local) / Supabase (production)
- **Authentification** : Lucia Auth
- **Déploiement** : Vercel

### Fonctionnalités
- ✅ **Session visiteur persistante** : Expérience fluide sans compte
- ✅ **Fiches de cours** : 6 matières (Histoire, Philosophie, Littérature, SES, Maths, Anglais)
- ✅ **Frise chronologique interactive** : Filtrable par thème/personnage
- ✅ **Carte mentale des liens** : Concepts interconnectés
- ✅ **Expérience personnalisée** : Notes, préférences, progression
- ✅ **Migration vers compte** : Transition fluide visiteur → utilisateur

## 📚 Documentation

- [Système de session visiteur](docs/visitor-session-system.md)
- [Configuration des environnements](docs/environment-setup.md)

## 🚀 Déploiement

### Vercel (recommandé)
```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel --prod
```

### Variables d'environnement Vercel
Configurer dans le dashboard Vercel :
- `DATABASE_URL` : URL Supabase
- `SUPABASE_URL` : URL du projet
- `SUPABASE_ANON_KEY` : Clé publique
- `SUPABASE_SERVICE_ROLE_KEY` : Clé de service

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/amazing-feature`)
3. Commit (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing-feature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.
