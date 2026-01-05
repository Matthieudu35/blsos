# Système de Session Visiteur - blsos.fr

## Vue d'ensemble

Le système de session visiteur permet aux utilisateurs de profiter d'une expérience personnalisée sans créer de compte. Les visiteurs peuvent consulter des fiches, sauvegarder des notes personnelles et personnaliser leurs préférences, le tout avec la possibilité de migrer vers un compte utilisateur plus tard.

## Architecture

### Base de données

#### Table `visitor`
- `id`: Identifiant unique du visiteur
- `createdAt`: Date de création
- `lastSeen`: Dernière activité
- `viewedFiches`: Array des IDs des fiches consultées
- `viewedFrises`: Array des IDs des frises consultées
- `viewedConcepts`: Array des IDs des concepts consultés
- `personalNotes`: Object des notes personnelles (clé: ID d'élément, valeur: note)
- `preferences`: Object des préférences utilisateur
- `migratedToUserId`: ID de l'utilisateur vers lequel le visiteur a migré
- `migratedAt`: Date de migration

#### Table `visitor_session`
- `id`: Identifiant de la session (hash du token)
- `visitorId`: ID du visiteur
- `expiresAt`: Date d'expiration (90 jours)
- `createdAt`: Date de création

### Logique serveur

#### Fichiers principaux
- `src/lib/server/visitor.ts`: Logique de gestion des visiteurs
- `src/hooks.server.ts`: Intégration dans le pipeline de requêtes
- `src/lib/stores/visitor.ts`: Stores Svelte pour l'état client

#### Fonctionnalités
1. **Création automatique**: Un visiteur est créé à la première visite
2. **Session persistante**: Cookie de 90 jours avec renouvellement automatique
3. **Données personnalisées**: Suivi des fiches vues, notes, préférences
4. **Migration**: Possibilité de migrer vers un compte utilisateur

### API Endpoints

#### `GET /api/visitor/me`
Récupère les données du visiteur actuel.

#### `POST /api/visitor/mark-fiche`
Marque une fiche comme consultée.

#### `POST /api/visitor/mark-frise`
Marque une frise comme consultée.

#### `POST /api/visitor/mark-concept`
Marque un concept comme consulté.

#### `POST /api/visitor/save-note`
Sauvegarde une note personnelle.

#### `POST /api/visitor/update-preferences`
Met à jour les préférences du visiteur.

### Interface utilisateur

#### Composant `VisitorBanner`
- Bandeau d'incitation à créer un compte
- Affiché uniquement pour les visiteurs
- Masquable par l'utilisateur
- Redirection vers la page de connexion

#### Stores Svelte
- `visitorStore`: État global du visiteur
- `isVisitor`: Boolean dérivé
- `isAuthenticated`: Boolean dérivé
- `visitorActions`: Actions pour interagir avec l'API

## Utilisation

### Côté client

```typescript
import { visitorStore, visitorActions, isVisitor } from '$lib/stores/visitor';

// Vérifier si l'utilisateur est un visiteur
$: if ($isVisitor) {
    console.log('Utilisateur visiteur');
}

// Marquer une fiche comme vue
await visitorActions.markFicheAsViewed('fiche-123');

// Sauvegarder une note
await visitorActions.savePersonalNote('concept-456', 'Ma note personnelle');
```

### Côté serveur

```typescript
// Dans un load function ou action
export const load = async ({ locals }) => {
    if (locals.visitor) {
        // L'utilisateur est un visiteur
        return {
            visitor: locals.visitor,
            isVisitor: true
        };
    }
    
    if (locals.user) {
        // L'utilisateur est connecté
        return {
            user: locals.user,
            isAuthenticated: true
        };
    }
};
```

## Migration vers compte utilisateur

Quand un visiteur crée un compte, ses données sont automatiquement migrées :

```typescript
// Dans le processus de création de compte
await migrateVisitorToUser(visitorId, newUserId);
```

## Sécurité

- Cookies sécurisés (httpOnly, secure, sameSite)
- Tokens de session hashés avec SHA-256
- Expiration automatique des sessions
- Validation des données côté serveur

## Performance

- Sessions visiteur légères (pas de mot de passe)
- Mise à jour asynchrone des données
- Cache côté client avec stores Svelte
- Requêtes optimisées avec Drizzle ORM

## Évolutions futures

1. **Analytics**: Suivi des parcours de visiteurs
2. **Recommandations**: Suggestions basées sur l'historique
3. **Synchronisation**: Sync entre appareils pour les visiteurs
4. **Limites**: Limitation du nombre de fiches pour inciter à la création de compte
