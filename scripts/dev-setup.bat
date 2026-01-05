@echo off
REM Script de configuration pour le développement local (Windows)
REM Usage: scripts\dev-setup.bat

echo 🚀 Configuration de l'environnement de développement blsos.fr
echo ==================================================

REM Vérifier si Docker est installé
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker n'est pas installé. Veuillez installer Docker Desktop.
    pause
    exit /b 1
)

echo ✅ Docker détecté

REM Créer le fichier .env.development s'il n'existe pas
if not exist ".env.development" (
    echo 📝 Création du fichier .env.development...
    (
        echo # Configuration de développement - Base de données locale
        echo DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blsos_dev"
        echo NODE_ENV=development
        echo.
        echo # Configuration Supabase (optionnelle pour le dev)
        echo SUPABASE_URL="https://ksjyjqrrndcpqhjoaqzd.supabase.co"
        echo SUPABASE_ANON_KEY="your-anon-key-here"
        echo SUPABASE_SERVICE_ROLE_KEY="your-service-role-key-here"
    ) > .env.development
    echo ✅ Fichier .env.development créé
) else (
    echo ✅ Fichier .env.development existe déjà
)

REM Démarrer PostgreSQL
echo 🐳 Démarrage de PostgreSQL...
docker compose up -d

REM Attendre que PostgreSQL soit prêt
echo ⏳ Attente du démarrage de PostgreSQL...
timeout /t 10 /nobreak >nul

REM Vérifier la connexion
echo 🔍 Vérification de la connexion à la base de données...
docker exec blsos-postgres pg_isready -U postgres -d blsos_dev
if %errorlevel% equ 0 (
    echo ✅ PostgreSQL est prêt !
) else (
    echo ❌ Erreur de connexion à PostgreSQL
    pause
    exit /b 1
)

REM Installer les dépendances si nécessaire
if not exist "node_modules" (
    echo 📦 Installation des dépendances npm...
    npm install
)

REM Exécuter les migrations
echo 🗄️ Application des migrations de base de données...
npm run db:push

echo.
echo 🎉 Configuration terminée !
echo ==================================================
echo 📊 Base de données: postgresql://postgres:postgres@localhost:5432/blsos_dev
echo 🌐 pgAdmin: http://localhost:8080 (admin@blsos.local / admin)
echo 🚀 Serveur de développement: npm run dev
echo.
echo Pour démarrer le serveur de développement:
echo   npm run dev
echo.
echo Pour arrêter PostgreSQL:
echo   docker compose down
pause
