# Journal de développement

## dc721 — Front: dynamiser l'app (données 100% DB)
**Date:** 2026-04-28

### Objectif

Brancher l'intégralité du front-end Next.js sur la base de données PostgreSQL via une API NestJS complète, en remplaçant toutes les données statiques/mockées.

### Ce qui a été fait

#### Backend — NestJS (8 nouveaux modules)

| Module | Route(s) principale(s) | Rôle |
|--------|------------------------|------|
| `CoursesModule` | `GET /courses`, `GET /courses/:id` | Catalogue et détail cours |
| `ChaptersModule` | `GET /courses/:id/chapters/:chId` | Lecture d'un chapitre |
| `EnrollmentsModule` | `POST /enrollments` | Inscription à un cours |
| `ProgressModule` | `PATCH /progress` | Mise à jour progression apprenant |
| `QuizModule` | `GET /quiz/:id`, `POST /quiz/:id/submit` | Récupération et soumission de quiz |
| `ReviewsModule` | `POST /reviews` | Dépôt d'avis sur un cours |
| `DashboardModule` | `GET /dashboard` | Tableau de bord apprenant |
| `FormateurModule` | `GET/POST/PATCH /formateur/courses` + chapitres + quiz | CRUD formateur |

- **`RolesGuard`** avec décorateur `@Roles()` : protège les routes `FormateurModule` (rôle `FORMATEUR` requis).
- **`GET /auth/me`** ajouté sur `AuthController` : réhydratation de session à partir du JWT.
- **`@nestjs/throttler`** : rate limiting global — 20 requêtes / minute / IP.
- **Prisma schema** : ajout du champ `durationMinutes Int @default(0)` sur le modèle `Chapter`.
- **`prisma/seed.ts`** : alice (FORMATEUR) + bob (APPRENANT) + 2 cours avec chapitres, quiz et avis.

#### Frontend — Next.js 14 App Router (client/)

9 routes entièrement dynamiques, toutes alimentées par PostgreSQL :

| Route | Page |
|-------|------|
| `/auth` | Connexion / Inscription |
| `/catalogue` | Catalogue des cours (filtres, recherche) |
| `/cours/[id]` | Détail d'un cours |
| `/cours/[id]/chapitres/[chapterId]` | Lecture d'un chapitre |
| `/cours/[id]/chapitres/[chapterId]/quiz` | Quiz post-chapitre |
| `/dashboard` | Tableau de bord apprenant |
| `/formateur/cours` | Liste des cours (formateur) |
| `/formateur/cours/[id]/edit` | Éditeur de cours (formateur) |
| `/` | Redirect vers catalogue |

**Couche data :**
- **TanStack Query v5** : hooks `useCourses`, `useCourseDetail`, `useChapter`, `useQuiz`, `useDashboard`, `useFormateurCourses`, `useEnrollment`, `useProgress` — cache, revalidation, états loading/error.
- **Zustand + persist** (`auth.store.ts`) : token JWT et profil utilisateur persistés en `localStorage`.
- **Axios** (`lib/api.ts`) : intercepteur de requête injectant le Bearer token ; intercepteur de réponse pour refresh automatique.
- **`useSessionHydration`** : appel `GET /auth/me` au montage pour réhydrater le store Zustand depuis un JWT existant.
- **Middleware Next.js** : redirection des routes protégées si pas de token.

### Décisions techniques

- **App Router Next.js 14** plutôt que Pages Router : layouts imbriqués, Server Components pour les métadonnées, Client Components pour l'interactivité.
- **TanStack Query** pour le server state, **Zustand** pour le client state (auth) — pas de duplication entre les deux.
- Rate limiting côté NestJS plutôt que dans le middleware Next.js : single source of truth côté API.
- `durationMinutes` ajouté au schema Prisma pour afficher la durée estimée par chapitre sans calcul côté client.

### Fichiers clés créés / modifiés

- `client/` — intégralité du projet Next.js (nouveau)
- `src/*/` — 8 modules NestJS + DTOs + guards
- `prisma/schema.prisma` — champ `durationMinutes`
- `prisma/seed.ts` — jeu de données de développement
- `ARCH_SPECS.md` — spécifications d'architecture complètes (665 lignes)
