#!/bin/bash

# Script de configuration pour le développement local
# Usage: ./scripts/dev-setup.sh

echo "🚀 Configuration de l'environnement de développement blsos.fr"
echo "=================================================="

# Vérifier si Docker est installé
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé. Veuillez installer Docker Desktop."
    exit 1
fi

# Vérifier si Docker Compose est disponible
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose n'est pas disponible."
    exit 1
fi

echo "✅ Docker détecté"

# Créer le fichier .env.development s'il n'existe pas
if [ ! -f ".env.development" ]; then
    echo "📝 Création du fichier .env.development..."
    cat > .env.development << EOF
# Configuration de développement - Base de données locale
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blsos_dev"
NODE_ENV=development

# Configuration Supabase (optionnelle pour le dev)
SUPABASE_URL="https://ksjyjqrrndcpqhjoaqzd.supabase.co"
SUPABASE_ANON_KEY="your-anon-key-here"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key-here"
EOF
    echo "✅ Fichier .env.development créé"
else
    echo "✅ Fichier .env.development existe déjà"
fi

# Démarrer PostgreSQL
echo "🐳 Démarrage de PostgreSQL..."
docker compose up -d

# Attendre que PostgreSQL soit prêt
echo "⏳ Attente du démarrage de PostgreSQL..."
sleep 10

# Vérifier la connexion
echo "🔍 Vérification de la connexion à la base de données..."
if docker exec blsos-postgres pg_isready -U postgres -d blsos_dev; then
    echo "✅ PostgreSQL est prêt !"
else
    echo "❌ Erreur de connexion à PostgreSQL"
    exit 1
fi

# Installer les dépendances si nécessaire
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances npm..."
    npm install
fi

# Exécuter les migrations
echo "🗄️ Application des migrations de base de données..."
npm run db:push

echo ""
echo "🎉 Configuration terminée !"
echo "=================================================="
echo "📊 Base de données: postgresql://postgres:postgres@localhost:5432/blsos_dev"
echo "🌐 pgAdmin: http://localhost:8080 (admin@blsos.local / admin)"
echo "🚀 Serveur de développement: npm run dev"
echo ""
echo "Pour démarrer le serveur de développement:"
echo "  npm run dev"
echo ""
echo "Pour arrêter PostgreSQL:"
echo "  docker compose down"
