# ARCH_SPECS.md — ECC Platform · Architecture Specification

> Objectif : rendre l'app 100 % dynamique — toutes les données proviennent de PostgreSQL via l'API NestJS. Aucune donnée statique ou mockée en production.

---

## 1. Stack technique

### Backend (existant)
| Couche | Technologie |
|--------|-------------|
| Framework | NestJS 10 + TypeScript |
| ORM | Prisma 5 → PostgreSQL 16 |
| Auth | JWT access (15 min) + refresh (7 j) · bcrypt |
| Validation | class-validator + class-transformer |
| Tests | Jest |

### Frontend (à créer — `client/`)
| Couche | Technologie |
|--------|-------------|
| Framework | Next.js 14 (App Router) + TypeScript |
| Server state | TanStack Query v5 |
| Client state | Zustand |
| Styles | Tailwind CSS + shadcn/ui |
| Formulaires | React Hook Form + Zod |
| HTTP | Axios (intercepteurs JWT refresh automatique) |

---

## 2. Vue d'ensemble

```
┌──────────────────────────────────────────────────────────────┐
│                    Client (Browser)                           │
│   Next.js 14 App Router · TanStack Query · Zustand           │
│                                                              │
│   /auth  /catalogue  /cours/:id                             │
│   /cours/:id/chapitres/:chId  /dashboard                   │
│   /formateur/cours  /formateur/cours/:id/edit               │
└─────────────────────────┬────────────────────────────────────┘
                          │ HTTPS · Bearer JWT
┌─────────────────────────▼────────────────────────────────────┐
│                  NestJS API  (port 3000)                      │
│                  Global prefix : /api                         │
│                                                              │
│  AuthModule · CoursesModule · ChaptersModule                 │
│  EnrollmentsModule · ProgressModule · QuizModule            │
│  ReviewsModule · DashboardModule · FormateurModule           │
└─────────────────────────┬────────────────────────────────────┘
                          │ Prisma Client
┌─────────────────────────▼────────────────────────────────────┐
│               PostgreSQL 16  (Docker :5432)                   │
│                                                              │
│  users · courses · chapters · enrollments · progresses       │
│  quizzes · questions · options · quiz_attempts · reviews     │
└──────────────────────────────────────────────────────────────┘
```

---

## 3. Schéma Prisma — état actuel et extensions

### 3.1 Schéma actuel (`prisma/schema.prisma`)

Modèles existants, relations et types énumérés :

```
User          id · email · hash · role · refreshToken · createdAt · updatedAt
Course        id · title · shortDescription · description · category · level
              thumbnailUrl · status · objectives[] · prerequisites[]
              instructorId · createdAt · updatedAt
Chapter       id · title · type · content · order · courseId · createdAt · updatedAt
Enrollment    id · userId · courseId · enrolledAt
Progress      id · userId · chapterId · completed · completedAt · createdAt · updatedAt
Quiz          id · title · passingScore · courseId? · chapterId? · createdAt · updatedAt
Question      id · quizId · text · type · order · imageUrl?
Option        id · questionId · text · isCorrect · order
QuizAttempt   id · userId · quizId · score · passed · answers(JSON) · createdAt
Review        id · userId · courseId · rating · comment? · createdAt

Enums: Role(APPRENANT|FORMATEUR|ADMIN) · Level · CourseStatus · ChapterType · QuestionType
```

### 3.2 Extension requise — champ `durationMinutes` sur `Chapter`

Le catalogue et le dashboard affichent la durée totale d'un cours (ex : "32 h").
La valeur est saisie par le formateur à la création du chapitre.

```prisma
model Chapter {
  // ... champs existants ...
  durationMinutes Int @default(0)   // ← à ajouter
}
```

Migration à générer :
```bash
npx prisma migrate dev --name add-chapter-duration
```

La durée totale d'un cours est calculée côté service :
```
totalMinutes = SUM(chapters.durationMinutes)
```

Aucune autre modification du schéma n'est nécessaire pour le MVP.

---

## 4. Modules backend à créer

### 4.1 `CoursesModule` — `src/courses/`

```
src/courses/
├── courses.module.ts
├── courses.controller.ts
├── courses.service.ts
└── dto/
    ├── course-query.dto.ts       # search, category, level, page, limit
    └── course-response.dto.ts
```

**Endpoints :**
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/courses` | Non | Catalogue paginé + filtres |
| GET | `/api/courses/:id` | Optionnel | Détail + chapitres + avis |

**Prisma — catalogue (`GET /courses`) :**
```typescript
prisma.course.findMany({
  where: { status: 'PUBLIE', ...filtres },
  include: {
    instructor: { select: { id: true, email: true } },
    _count: { select: { enrollments: true, chapters: true } },
  },
  skip: (page - 1) * limit,
  take: limit,
  orderBy: { createdAt: 'desc' },
})
```
Si JWT présent → inclure les `enrollments` et `progresses` de l'utilisateur pour calculer le statut de la card (non-inscrit / en cours / terminé).

**Prisma — détail (`GET /courses/:id`) :**
```typescript
prisma.course.findUnique({
  where: { id },
  include: {
    instructor: { select: { id: true, email: true } },
    chapters: { orderBy: { order: 'asc' } },
    reviews: { include: { /* userId masqué */ }, orderBy: { createdAt: 'desc' } },
    _count: { select: { enrollments: true } },
    quiz: { select: { id: true, title: true, passingScore: true } },
  },
})
```
Agrégat note : `AVG(reviews.rating)` calculé en service.

---

### 4.2 `EnrollmentsModule` — `src/enrollments/`

```
src/enrollments/
├── enrollments.module.ts
├── enrollments.controller.ts
├── enrollments.service.ts
└── dto/
    └── create-enrollment.dto.ts  # courseId: string
```

**Endpoints :**
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/enrollments` | JwtGuard · APPRENANT | Inscription à un cours |

**Prisma :**
```typescript
// Vérifier que le cours est PUBLIE
// Puis upsert (idempotent)
prisma.enrollment.upsert({
  where: { userId_courseId: { userId, courseId } },
  create: { userId, courseId },
  update: {},
})
```

---

### 4.3 `ChaptersModule` — `src/chapters/`

```
src/chapters/
├── chapters.module.ts
├── chapters.controller.ts
├── chapters.service.ts
└── dto/
    └── chapter-response.dto.ts
```

**Endpoints :**
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/courses/:id/chapters/:chapterId` | JwtGuard · enrollment requis | Contenu chapitre |

**Prisma :**
```typescript
// 1. Vérifier enrollment de l'utilisateur
prisma.enrollment.findUniqueOrThrow({
  where: { userId_courseId: { userId, courseId } },
})
// 2. Retourner chapitre + quiz associé (sans isCorrect)
prisma.chapter.findUniqueOrThrow({
  where: { id: chapterId },
  include: {
    quiz: {
      include: {
        questions: {
          include: { options: { select: { id: true, text: true, order: true } } },
          orderBy: { order: 'asc' },
        },
      },
    },
    course: { select: { id: true, title: true } },
  },
})
```

---

### 4.4 `ProgressModule` — `src/progress/`

```
src/progress/
├── progress.module.ts
├── progress.controller.ts
├── progress.service.ts
└── dto/
    └── update-progress.dto.ts  # chapterId: string · completed: boolean
```

**Endpoints :**
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/progress` | JwtGuard · enrollment requis | Marquer chapitre lu |

**Prisma :**
```typescript
prisma.progress.upsert({
  where: { userId_chapterId: { userId, chapterId } },
  create: { userId, chapterId, completed, completedAt: completed ? new Date() : null },
  update: { completed, completedAt: completed ? new Date() : null },
})
```
Retourner en réponse le pourcentage de complétion du cours :
```typescript
const total = await prisma.chapter.count({ where: { courseId } })
const done  = await prisma.progress.count({ where: { userId, chapter: { courseId }, completed: true } })
return { progressPercent: Math.round((done / total) * 100) }
```

---

### 4.5 `QuizModule` — `src/quiz/`

```
src/quiz/
├── quiz.module.ts
├── quiz.controller.ts
├── quiz.service.ts
└── dto/
    ├── quiz-response.dto.ts    # options sans isCorrect
    └── submit-quiz.dto.ts      # answers: [{ questionId, selectedOptionIds }]
```

**Endpoints :**
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/quizzes/:quizId` | JwtGuard | Questions (isCorrect masqué) |
| POST | `/api/quizzes/:quizId/submit` | JwtGuard | Soumission + score |

**Prisma — GET (masquer isCorrect) :**
```typescript
prisma.quiz.findUniqueOrThrow({
  where: { id: quizId },
  include: {
    questions: {
      orderBy: { order: 'asc' },
      include: {
        options: {
          select: { id: true, text: true, order: true }, // isCorrect exclu
          orderBy: { order: 'asc' },
        },
      },
    },
  },
})
```

**Service — soumission :**
```typescript
// 1. Charger les options avec isCorrect
// 2. Comparer selectedOptionIds vs isCorrect
// 3. Calculer score = (bonnes réponses / total) * 100
// 4. Persister QuizAttempt
prisma.quizAttempt.create({
  data: { userId, quizId, score, passed: score >= quiz.passingScore, answers },
})
```

---

### 4.6 `ReviewsModule` — `src/reviews/`

```
src/reviews/
├── reviews.module.ts
├── reviews.controller.ts
├── reviews.service.ts
└── dto/
    └── create-review.dto.ts  # courseId · rating (1-5) · comment?
```

**Endpoints :**
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/reviews` | JwtGuard · enrollment requis | Déposer un avis |

**Prisma :**
```typescript
prisma.review.upsert({
  where: { userId_courseId: { userId, courseId } },
  create: { userId, courseId, rating, comment },
  update: { rating, comment },
})
```

---

### 4.7 `DashboardModule` — `src/dashboard/`

```
src/dashboard/
├── dashboard.module.ts
├── dashboard.controller.ts
└── dashboard.service.ts
```

**Endpoints :**
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/users/me/progress` | JwtGuard · APPRENANT | Stats + enrollments + activité |

**Prisma — agrégats :**
```typescript
// Cours inscrits
const enrollments = await prisma.enrollment.findMany({
  where: { userId },
  include: {
    course: {
      include: {
        chapters: { select: { id: true, durationMinutes: true } },
        _count: { select: { chapters: true } },
      },
    },
  },
})

// Progression par cours
const progresses = await prisma.progress.findMany({
  where: { userId, completed: true },
  include: { chapter: { select: { courseId: true, durationMinutes: true } } },
})

// Quiz réussis
const quizPassed = await prisma.quizAttempt.count({ where: { userId, passed: true } })
const quizTotal  = await prisma.quizAttempt.count({ where: { userId } })

// Activité récente (10 dernières entrées)
// Union Progress + QuizAttempt triés par date
```

**Réponse calculée :**
```typescript
{
  kpi: {
    enrolled: number,          // nb cours inscrits
    completed: number,         // cours où progressPercent = 100
    learnedMinutes: number,    // SUM(durationMinutes des chapitres complétés)
    quizPassed: number,
    quizTotal: number,
  },
  inProgress: CourseProgressItem[],  // progression < 100%
  completed:  CourseProgressItem[],  // progression = 100%
  recentActivity: ActivityItem[],    // 10 dernières actions horodatées
}
```

---

### 4.8 `FormateurModule` — `src/formateur/`

```
src/formateur/
├── formateur.module.ts
├── formateur.controller.ts
├── formateur.service.ts
└── dto/
    ├── create-course.dto.ts
    ├── update-course.dto.ts
    ├── create-chapter.dto.ts
    ├── update-chapter.dto.ts
    ├── reorder-chapters.dto.ts
    └── create-quiz.dto.ts
```

**Endpoints :**
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/formateur/courses` | JwtGuard · FORMATEUR | Liste cours de l'instructeur |
| POST | `/api/formateur/courses` | JwtGuard · FORMATEUR | Créer un cours |
| PUT | `/api/formateur/courses/:id` | JwtGuard · FORMATEUR | Modifier les infos cours |
| PATCH | `/api/formateur/courses/:id/publish` | JwtGuard · FORMATEUR | Publier / dépublier |
| DELETE | `/api/formateur/courses/:id` | JwtGuard · FORMATEUR | Supprimer (brouillon only) |
| POST | `/api/formateur/courses/:id/chapters` | JwtGuard · FORMATEUR | Ajouter chapitre |
| PUT | `/api/formateur/courses/:id/chapters/:chId` | JwtGuard · FORMATEUR | Modifier chapitre |
| DELETE | `/api/formateur/courses/:id/chapters/:chId` | JwtGuard · FORMATEUR | Supprimer chapitre |
| PATCH | `/api/formateur/courses/:id/chapters/reorder` | JwtGuard · FORMATEUR | Réordonner chapitres |
| POST | `/api/formateur/courses/:id/quiz` | JwtGuard · FORMATEUR | Créer quiz cours |
| PUT | `/api/formateur/courses/:id/quiz/:quizId` | JwtGuard · FORMATEUR | Modifier quiz |

**Règle de sécurité impérative (dans chaque service) :**
```typescript
const course = await prisma.course.findUniqueOrThrow({ where: { id } })
if (course.instructorId !== userId) throw new ForbiddenException()
```

**Prisma — réordonnement chapitres :**
```typescript
// Transaction atomique
await prisma.$transaction(
  orderedIds.map((id, index) =>
    prisma.chapter.update({ where: { id }, data: { order: index + 1 } })
  )
)
```

---

### 4.9 `RolesGuard` — `src/auth/guards/`

Guard partagé à créer pour le contrôle d'accès par rôle :

```
src/auth/
├── guards/
│   ├── jwt.guard.ts          # existant
│   ├── jwt-refresh.guard.ts  # existant
│   └── roles.guard.ts        # ← à créer
└── decorators/
    ├── get-user.decorator.ts # existant
    └── roles.decorator.ts    # ← à créer
```

Usage :
```typescript
@UseGuards(JwtGuard, RolesGuard)
@Roles(Role.FORMATEUR)
@Get('formateur/courses')
```

---

## 5. Structure frontend — `client/`

```
client/
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .env.local              # NEXT_PUBLIC_API_URL=http://localhost:3000/api
│
└── src/
    ├── app/                            # Next.js App Router
    │   ├── layout.tsx                  # Providers : QueryClient + AuthStore
    │   ├── middleware.ts               # Redirection selon rôle + token
    │   ├── auth/
    │   │   └── page.tsx               # SCR-01 · Connexion / Inscription
    │   ├── catalogue/
    │   │   └── page.tsx               # SCR-02 · Catalogue
    │   ├── cours/
    │   │   └── [id]/
    │   │       ├── page.tsx           # SCR-03 · Détail cours
    │   │       └── chapitres/
    │   │           └── [chapterId]/
    │   │               ├── page.tsx   # SCR-04 · Lecture chapitre
    │   │               └── quiz/
    │   │                   └── page.tsx # SCR-05 · Quiz
    │   ├── dashboard/
    │   │   └── page.tsx               # SCR-06 · Dashboard progression
    │   └── formateur/
    │       └── cours/
    │           ├── page.tsx           # SCR-07 · Liste cours formateur
    │           └── [id]/
    │               └── edit/
    │                   └── page.tsx   # SCR-08 · Édition cours
    │
    ├── components/
    │   ├── auth/
    │   │   ├── LoginForm.tsx
    │   │   └── SignupForm.tsx
    │   ├── catalogue/
    │   │   ├── CourseCard.tsx         # badge non-inscrit / en cours / terminé
    │   │   ├── CourseGrid.tsx
    │   │   ├── SearchBar.tsx
    │   │   └── FilterBar.tsx
    │   ├── cours/
    │   │   ├── CourseHero.tsx
    │   │   ├── CourseSyllabus.tsx
    │   │   ├── CourseReviews.tsx
    │   │   └── EnrollButton.tsx
    │   ├── chapter/
    │   │   ├── ChapterSidebar.tsx
    │   │   ├── VideoPlayer.tsx
    │   │   └── TextContent.tsx
    │   ├── quiz/
    │   │   ├── QuizQuestion.tsx
    │   │   └── QuizResults.tsx
    │   ├── dashboard/
    │   │   ├── KpiCard.tsx
    │   │   ├── EnrolledCourseCard.tsx
    │   │   └── ActivityFeed.tsx
    │   ├── formateur/
    │   │   ├── CourseTable.tsx
    │   │   ├── CourseEditor.tsx
    │   │   ├── ChapterList.tsx        # drag & drop réordonnement
    │   │   └── QuizBuilder.tsx
    │   └── ui/                        # primitives shadcn/ui
    │       ├── Button.tsx
    │       ├── Input.tsx
    │       ├── Card.tsx
    │       └── ProgressBar.tsx
    │
    ├── hooks/                         # TanStack Query wrappers
    │   ├── useCourses.ts              # GET /courses (infinite ou paginé)
    │   ├── useCourseDetail.ts         # GET /courses/:id
    │   ├── useEnrollment.ts           # POST /enrollments
    │   ├── useChapter.ts              # GET /courses/:id/chapters/:chId
    │   ├── useProgress.ts             # POST /progress
    │   ├── useQuiz.ts                 # GET + POST /quizzes/:id
    │   ├── useDashboard.ts            # GET /users/me/progress
    │   └── useFormateurCourses.ts     # CRUD /formateur/courses
    │
    ├── lib/
    │   ├── api.ts                     # Axios instance + intercepteur refresh 401
    │   ├── auth.ts                    # Helpers token (cookie httpOnly via /api route)
    │   └── query-client.ts            # QueryClient (staleTime, retry config)
    │
    ├── store/
    │   └── auth.store.ts              # Zustand : { user, role, isAuthenticated, logout }
    │
    └── types/
        ├── course.types.ts
        ├── chapter.types.ts
        ├── quiz.types.ts
        └── dashboard.types.ts
```

---

## 6. Mapping écrans → API → Prisma

| Écran | Endpoints | Modèles Prisma |
|-------|-----------|----------------|
| SCR-01 Auth | POST /auth/login · /auth/signup | `User` |
| SCR-02 Catalogue | GET /courses | `Course` · `Enrollment` · `Progress` · `Chapter` |
| SCR-03 Détail cours | GET /courses/:id · POST /enrollments | `Course` · `Chapter` · `Review` · `Enrollment` |
| SCR-04 Lecture chapitre | GET /courses/:id/chapters/:chId · POST /progress | `Chapter` · `Progress` · `Quiz` · `Enrollment` |
| SCR-05 Quiz | GET /quizzes/:id · POST /quizzes/:id/submit | `Quiz` · `Question` · `Option` · `QuizAttempt` |
| SCR-06 Dashboard | GET /users/me/progress | `Enrollment` · `Progress` · `QuizAttempt` · `Course` · `Chapter` |
| SCR-07 Liste formateur | GET /formateur/courses | `Course` · `Chapter` · `Review` · `Enrollment` |
| SCR-08 Édition cours | POST/PUT /formateur/courses · /chapters · /quiz | `Course` · `Chapter` · `Quiz` · `Question` · `Option` |

---

## 7. Conventions API

### Enveloppe de réponse uniforme

```json
{
  "success": true,
  "data": { },
  "error": null,
  "meta": { "total": 100, "page": 1, "limit": 12 }
}
```

### Authentification frontend

```
Access token  → header Authorization: Bearer <token>
Refresh token → cookie httpOnly refresh_token (SameSite=Strict)
```

Intercepteur Axios (src/lib/api.ts) :
1. Requête 401 reçue → appel silencieux `POST /auth/refresh`
2. Retry de la requête originale avec le nouveau token
3. Si refresh échoue → `logout()` + redirection `/auth`

### Pagination catalogue

```
GET /api/courses?search=&category=&level=DEBUTANT&page=1&limit=12
```

---

## 8. Règles de sécurité données

| Règle | Où appliquer |
|-------|-------------|
| `instructorId === userId` avant toute mutation formateur | `FormateurService` |
| `isCorrect` jamais retourné en GET quiz | `QuizService` (select explicite) |
| Vérifier enrollment avant accès chapitre | `ChaptersService` |
| Rate limit 10 req/min sur `/auth/*` | `@nestjs/throttler` dans `AuthModule` |
| Cours `status === PUBLIE` requis pour inscription | `EnrollmentsService` |

---

## 9. Ordre d'implémentation

### Phase 1 — Backend P0 (débloque le frontend)
- [ ] Migration Prisma `add-chapter-duration`
- [ ] `RolesGuard` + décorateur `@Roles()`
- [ ] `CoursesModule` (catalogue + détail)
- [ ] `EnrollmentsModule`
- [ ] `ChaptersModule`
- [ ] `ProgressModule`
- [ ] `FormateurModule` (CRUD complet)

### Phase 2 — Scaffolding frontend
- [ ] Init Next.js 14 dans `client/`
- [ ] Axios instance + intercepteurs JWT
- [ ] Zustand auth store
- [ ] Middleware Next.js (routes protégées + redirect rôle)
- [ ] Layout global + navigation

### Phase 3 — Écrans P0
- [ ] SCR-02 Catalogue
- [ ] SCR-03 Détail cours + inscription
- [ ] SCR-04 Lecture chapitre
- [ ] SCR-06 Dashboard

### Phase 4 — Écrans formateur
- [ ] SCR-07 Liste cours formateur
- [ ] SCR-08 Édition cours (onglets Info · Chapitres · Quiz)

### Phase 5 — Backend P1 + écrans quiz
- [ ] `QuizModule` (soumission + correction)
- [ ] `ReviewsModule`
- [ ] `DashboardModule` (agrégats complets)
- [ ] SCR-05 Quiz complet
