-- Script d'initialisation pour la base de données blsos_dev
-- Ce script s'exécute automatiquement au premier démarrage du conteneur

-- Créer l'extension pour les UUIDs si nécessaire
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Créer l'extension pour les fonctions de hachage
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Message de confirmation
DO $$
BEGIN
    RAISE NOTICE 'Base de données blsos_dev initialisée avec succès !';
    RAISE NOTICE 'Connexion: postgresql://postgres:postgres@localhost:5432/blsos_dev';
END $$;
