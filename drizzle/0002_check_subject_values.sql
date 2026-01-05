-- Script de vérification des valeurs subject existantes
-- À exécuter AVANT d'appliquer la migration 0002_productive_dagger.sql
--
-- Ce script liste toutes les valeurs distinctes de subject dans la table fiche
-- pour identifier les valeurs qui devront être nettoyées avant la conversion vers enum

-- Lister toutes les valeurs distinctes avec leur nombre d'occurrences
SELECT 
    subject, 
    COUNT(*) as count,
    CASE 
        WHEN subject IN ('histoire', 'philosophie', 'litterature', 'ses', 'maths', 'anglais') THEN '✅ OK'
        ELSE '❌ À nettoyer'
    END as status
FROM fiche
GROUP BY subject
ORDER BY count DESC, subject;

-- Compter le total de fiches
SELECT COUNT(*) as total_fiches FROM fiche;

-- Identifier les valeurs problématiques (qui ne correspondent pas à l'enum)
SELECT DISTINCT subject
FROM fiche
WHERE subject NOT IN ('histoire', 'philosophie', 'litterature', 'ses', 'maths', 'anglais')
ORDER BY subject;

