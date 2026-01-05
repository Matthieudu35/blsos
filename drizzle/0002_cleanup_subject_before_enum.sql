-- Script de nettoyage des valeurs subject avant conversion vers enum
-- À exécuter AVANT d'appliquer la migration 0002_productive_dagger.sql
-- 
-- Ce script normalise les valeurs de subject pour qu'elles correspondent
-- aux valeurs de l'enum : histoire, philosophie, litterature, ses, maths, anglais
--
-- Usage:
--   1. Vérifier les valeurs actuelles: SELECT DISTINCT subject FROM fiche;
--   2. Exécuter ce script si nécessaire
--   3. Puis appliquer la migration: npm run db:migrate

-- Normaliser les variations de "littérature" vers "litterature"
UPDATE fiche 
SET subject = 'litterature' 
WHERE LOWER(TRIM(subject)) IN ('littérature', 'litterature', 'Littérature', 'LITTERATURE');

-- Normaliser les variations de "histoire" (lowercase)
UPDATE fiche 
SET subject = 'histoire' 
WHERE LOWER(TRIM(subject)) IN ('histoire', 'Histoire', 'HISTOIRE');

-- Normaliser les variations de "philosophie" (lowercase)
UPDATE fiche 
SET subject = 'philosophie' 
WHERE LOWER(TRIM(subject)) IN ('philosophie', 'Philosophie', 'PHILOSOPHIE');

-- Normaliser les variations de "ses" (lowercase)
UPDATE fiche 
SET subject = 'ses' 
WHERE LOWER(TRIM(subject)) IN ('ses', 'SES', 'Ses');

-- Normaliser les variations de "maths" (lowercase)
UPDATE fiche 
SET subject = 'maths' 
WHERE LOWER(TRIM(subject)) IN ('maths', 'Maths', 'MATHS', 'mathématiques', 'mathematiques');

-- Normaliser les variations de "anglais" (lowercase)
UPDATE fiche 
SET subject = 'anglais' 
WHERE LOWER(TRIM(subject)) IN ('anglais', 'Anglais', 'ANGLAIS', 'english');

-- Vérification finale: lister les valeurs qui ne correspondent pas à l'enum
-- Si cette requête retourne des lignes, il faudra les corriger manuellement
SELECT DISTINCT subject, COUNT(*) as count
FROM fiche
WHERE subject NOT IN ('histoire', 'philosophie', 'litterature', 'ses', 'maths', 'anglais')
GROUP BY subject;

