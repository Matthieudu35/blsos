# Phase I - Audit détaillé : Fondations produit + socle technique

## État global : ⚠️ **PARTIELLEMENT TERMINÉE** (60%)

---

## A) Modèle de contenu "source de vérité" (DB) + conventions

### ✅ **FAIT**
- **Schéma DB complet** : Tables `fiche`, `user`, `session`, `visitor`, `visitor_session`, `event`, `link`
- **Drizzle ORM** : Schéma typé avec TypeScript
- **Types générés** : `Fiche`, `User`, `Visitor`, etc. via `$inferSelect`
- **Format de contenu** : JSONB avec structure `{ blocks: Array<{ type: string; data: unknown }> }`
- **Conventions de nommage DB** : snake_case (ex: `created_at`, `author_user_id`)
- **Migrations** : Système Drizzle configuré avec historique

### ❌ **MANQUE**
- **Documentation du modèle** : Pas de doc explicite sur la structure des `blocks`
- **Conventions de slugs** : Pas de validation/format défini pour les slugs de fiches
- **Enum pour `subject`** : Actuellement `text`, devrait être un enum avec valeurs fixes
- **Versioning du contenu** : Pas de système de versions/historique des fiches
- **Contraintes métier** : Pas de validation explicite (ex: tags max, longueur titre)
- **Conventions de nommage** : Pas de guide écrit pour les IDs, slugs, etc.

### 🔧 **RECOMMANDATIONS**
1. Créer un enum TypeScript pour `subject` (histoire, philosophie, littérature, ses, maths, anglais)
2. Documenter le format des `blocks` (ex: Editor.js, BlockNote, ou format custom)
3. Ajouter des validations dans le schéma (maxLength, regex pour slugs)
4. Créer `docs/content-model.md` avec conventions

---

## B) Architecture des routes (public/admin/api) + garde-fous

### ✅ **FAIT**
- **Structure SvelteKit** : Routes organisées dans `src/routes/`
- **API routes** : `/api/visitor/*` bien structurées
- **Layout global** : `+layout.svelte` avec initialisation visiteur
- **Hooks serveur** : `hooks.server.ts` pour auth/sessions

### ❌ **MANQUE**
- **Séparation public/admin** : Pas de routes `/admin/*` distinctes
- **Garde-fous (middleware)** : Pas de protection des routes admin
- **Groupes de routes** : Pas de structure claire (public vs admin vs api)
- **Gestion d'erreurs centralisée** : Pas de `+error.svelte` global
- **Protection API** : Pas de rate limiting, CSRF protection
- **Validation des routes** : Pas de vérification de permissions par route

### 🔧 **RECOMMANDATIONS**
1. Créer structure :
   ```
   src/routes/
   ├── (public)/          # Routes publiques
   │   ├── +layout.svelte
   │   ├── +page.svelte
   │   └── fiches/
   ├── (admin)/           # Routes admin (protégées)
   │   ├── +layout.server.ts  # Vérification admin
   │   └── fiches/
   │       └── [slug]/
   │           └── edit/
   └── api/
       ├── public/        # API publiques
       └── admin/         # API admin (protégées)
   ```
2. Créer `src/lib/server/middleware/` avec :
   - `requireAuth.ts` : Vérifie user connecté
   - `requireAdmin.ts` : Vérifie rôle admin
   - `rateLimit.ts` : Rate limiting
3. Ajouter `+error.svelte` global pour gestion d'erreurs

---

## C) Auth minimale admin + stratégie d'évolution

### ✅ **FAIT**
- **Auth utilisateur** : Login/register fonctionnel (`/demo/lucia`)
- **Sessions** : Système de sessions avec cookies
- **Hash sécurisé** : Argon2 pour les mots de passe
- **Validation** : Username/password validation
- **Hooks d'auth** : Intégration dans `hooks.server.ts`
- **Types Locals** : `App.Locals` avec `user` et `session`

### ❌ **MANQUE**
- **Rôles utilisateur** : Pas de champ `role` dans la table `user`
- **Auth admin** : Pas de système pour identifier les admins
- **Stratégie d'évolution** : Pas de plan pour ajouter des rôles sans refactor
- **Permissions** : Pas de système de permissions granulaire
- **Migration visiteur→user** : Fonction créée mais pas intégrée au register

### 🔧 **RECOMMANDATIONS**
1. **Ajouter champ `role` au schéma** :
   ```typescript
   role: text('role').notNull().default('user') // 'user' | 'editor' | 'admin'
   ```
2. **Créer helpers d'auth** :
   ```typescript
   // src/lib/server/auth/roles.ts
   export function requireAdmin(user: User | null) {
     if (!user || user.role !== 'admin') throw error(403);
   }
   ```
3. **Stratégie d'évolution** :
   - Commencer simple : `role` text avec valeurs fixes
   - Évoluer vers table `permissions` si besoin
   - Garder compatibilité : default = 'user'
4. **Intégrer migration visiteur** dans le register

---

## D) Pipeline Markdown (stockage → rendu → sécurité)

### ⚠️ **PARTIELLEMENT FAIT**
- **mdsvex installé** : `mdsvex` dans `package.json` et `svelte.config.js`
- **Support .svx** : Extensions configurées

### ❌ **MANQUE**
- **Stockage Markdown** : Le schéma `fiche.content` est en JSONB (blocks), pas Markdown
- **Pipeline de rendu** : Pas de composant pour rendre le contenu
- **Sécurité** : Pas de sanitization (XSS protection)
- **Conversion** : Pas de système Markdown → blocks ou blocks → HTML
- **Extensions Markdown** : Pas de configuration mdsvex (math, syntax highlighting)

### 🔧 **RECOMMANDATIONS**
1. **Décider du format** :
   - Option A : Stocker Markdown brut, convertir en HTML à la volée
   - Option B : Garder JSONB blocks, ajouter champ `markdown` optionnel
   - Option C : Stocker les deux (Markdown source + blocks rendu)
2. **Créer pipeline** :
   ```typescript
   // src/lib/server/content/markdown.ts
   export function renderMarkdown(md: string): string {
     // Utiliser marked + DOMPurify
   }
   ```
3. **Composant Svelte** :
   ```svelte
   <!-- src/lib/components/MarkdownRenderer.svelte -->
   <script>
     import { marked } from 'marked';
     import DOMPurify from 'isomorphic-dompurify';
   </script>
   ```
4. **Sécurité** :
   - Installer `isomorphic-dompurify` ou `sanitize-html`
   - Configurer mdsvex avec plugins sécurisés

---

## E) Environnement dev/prod (Docker/Supabase/Vercel) + migrations propres

### ✅ **FAIT**
- **Docker Compose** : PostgreSQL 16 + pgAdmin configurés
- **Supabase** : Configuration production dans README
- **Vercel** : Adapter configuré (`@sveltejs/adapter-vercel`)
- **Migrations Drizzle** : Système de migrations avec `migrate.ts`
- **Environnements** : `.env.development` / `.env.production` supportés
- **drizzle.config.ts** : Charge automatiquement le bon `.env.[NODE_ENV]`
- **Scripts** : `db:push`, `db:generate`, `db:migrate` fonctionnels
- **Documentation** : `docs/environment-setup.md`

### ⚠️ **PARTIELLEMENT FAIT**
- **Scripts d'onboarding** : `dev-setup.sh` / `dev-setup.bat` existent mais pas testés partout

### ❌ **MANQUE**
- **CI/CD** : Pas de pipeline GitHub Actions / Vercel
- **Migrations automatiques** : Pas d'auto-migration au déploiement
- **Backups** : Pas de stratégie de backup Supabase
- **Variables d'env** : Pas de validation au démarrage
- **Health checks** : Pas de endpoint `/health` pour monitoring

### 🔧 **RECOMMANDATIONS**
1. **Créer `.github/workflows/ci.yml`** pour tests/lint
2. **Ajouter validation env** :
   ```typescript
   // src/lib/server/env.ts
   export const env = {
     DATABASE_URL: process.env.DATABASE_URL!,
     // ... avec validation
   };
   ```
3. **Health check endpoint** : `/api/health`
4. **Documenter stratégie backups** Supabase

---

## F) Standards projet (naming, dossiers, types, erreurs, logs)

### ✅ **FAIT**
- **TypeScript strict** : `strict: true` dans `tsconfig.json`
- **ESLint + Prettier** : Configurés avec règles Svelte
- **Naming DB** : snake_case cohérent
- **Structure dossiers** : `src/lib/server/`, `src/routes/`, etc.
- **Types App** : `app.d.ts` avec `Locals` typés

### ⚠️ **PARTIELLEMENT FAIT**
- **Naming code** : camelCase pour variables, mais pas de guide écrit
- **Gestion d'erreurs** : `console.error` utilisé, mais pas de système centralisé

### ❌ **MANQUE**
- **Guide de style** : Pas de document `CONTRIBUTING.md` ou `docs/coding-standards.md`
- **Système de logs** : Pas de logger structuré (ex: pino, winston)
- **Gestion d'erreurs** : Pas de types d'erreurs custom, pas de `App.Error`
- **Conventions de nommage** : Pas documentées (IDs, slugs, fonctions, etc.)
- **Types d'erreurs** : Pas de hiérarchie d'erreurs (ValidationError, NotFoundError, etc.)

### 🔧 **RECOMMANDATIONS**
1. **Créer `docs/coding-standards.md`** avec :
   - Naming conventions (IDs, slugs, fonctions, composants)
   - Structure de dossiers
   - Patterns à suivre
2. **Système de logs** :
   ```typescript
   // src/lib/server/logger.ts
   export const logger = {
     info: (msg: string, meta?: object) => console.log(...),
     error: (msg: string, error?: Error) => console.error(...),
   };
   ```
3. **Types d'erreurs** :
   ```typescript
   // src/lib/server/errors.ts
   export class AppError extends Error { ... }
   export class ValidationError extends AppError { ... }
   ```
4. **App.Error** : Implémenter `App.Error` dans `app.d.ts`

---

## Résumé des actions prioritaires

### 🔴 **CRITIQUE** (bloquant pour Phase II)
1. **A)** Documenter format `blocks` + créer enum `subject`
2. **B)** Créer structure routes admin + middleware de protection
3. **C)** Ajouter champ `role` + helpers `requireAdmin`
4. **D)** Décider format contenu + créer pipeline Markdown/rendu

### 🟡 **IMPORTANT** (améliore la qualité)
5. **E)** Ajouter validation env + health check
6. **F)** Créer guide standards + système de logs

### 🟢 **NICE TO HAVE** (peut attendre)
7. **E)** CI/CD pipeline
8. **F)** Types d'erreurs custom

---

## Checklist de complétion Phase I

- [ ] **A)** Enum `subject` + documentation format blocks
- [ ] **A)** Conventions de nommage documentées
- [ ] **B)** Routes `/admin/*` avec protection
- [ ] **B)** Middleware `requireAuth` / `requireAdmin`
- [ ] **B)** `+error.svelte` global
- [ ] **C)** Champ `role` dans `user` + helpers
- [ ] **C)** Migration visiteur intégrée au register
- [ ] **D)** Pipeline Markdown (stockage → rendu → sécurité)
- [ ] **D)** Composant `MarkdownRenderer` sécurisé
- [ ] **E)** Validation env au démarrage
- [ ] **E)** Endpoint `/api/health`
- [ ] **F)** Guide `docs/coding-standards.md`
- [ ] **F)** Système de logs structuré
- [ ] **F)** Types d'erreurs custom

**Progression estimée : 60% → 100%** (après complétion des items critiques)

