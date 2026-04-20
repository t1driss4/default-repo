# Définition des écrans MVP — Plateforme ECC

Chaque fiche contient : objectif, composants, données requises, états, et wireframe ASCII (largeur 80 chars).

---

## SCR-01 · Connexion / Inscription

**Rôle :** Tous  
**Route :** `/auth`  
**Objectif :** Permettre à un utilisateur de créer un compte ou de se connecter.

### Composants
| Zone | Éléments |
|------|----------|
| Header | Logo + nom de la plateforme |
| Onglets | "Se connecter" / "Créer un compte" |
| Formulaire login | Champ email, champ mot de passe, bouton Connexion |
| Formulaire signup | Champ email, champ mot de passe, choix rôle (Apprenant / Formateur), bouton Inscription |
| Pied | Lien mot de passe oublié |

### Données requises (API)
- `POST /auth/login` → `{ email, password }` → `{ accessToken, refreshToken, role }`
- `POST /auth/signup` → `{ email, password, role }` → `{ accessToken, refreshToken, role }`

### États
- **idle** : formulaire vierge
- **loading** : bouton désactivé + spinner
- **error** : message d'erreur inline (email invalide, mauvais mdp)
- **success** : redirection selon rôle

### Wireframe

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│                           ◈ ECC Platform                                    │
│                                                                              │
│              ┌──────────────────────────────────────────┐                   │
│              │  [ Se connecter ]  │  Créer un compte    │                   │
│              └────────────────────┴─────────────────────┘                   │
│                                                                              │
│              ┌──────────────────────────────────────────┐                   │
│              │  Email                                   │                   │
│              │  ┌────────────────────────────────────┐  │                   │
│              │  │ ex: jean@exemple.com               │  │                   │
│              │  └────────────────────────────────────┘  │                   │
│              │                                          │                   │
│              │  Mot de passe                            │                   │
│              │  ┌────────────────────────────────────┐  │                   │
│              │  │ ••••••••••••                       │  │                   │
│              │  └────────────────────────────────────┘  │                   │
│              │                                          │                   │
│              │  ┌────────────────────────────────────┐  │                   │
│              │  │         SE CONNECTER               │  │                   │
│              │  └────────────────────────────────────┘  │                   │
│              │                                          │                   │
│              │         Mot de passe oublié ?            │                   │
│              └──────────────────────────────────────────┘                   │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘

── Onglet "Créer un compte" ──────────────────────────────────────────────────

              ┌──────────────────────────────────────────┐
              │  Email                                   │
              │  ┌────────────────────────────────────┐  │
              │  │                                    │  │
              │  └────────────────────────────────────┘  │
              │                                          │
              │  Mot de passe                            │
              │  ┌────────────────────────────────────┐  │
              │  │                                    │  │
              │  └────────────────────────────────────┘  │
              │                                          │
              │  Je suis                                 │
              │  ◉ Apprenant   ○ Formateur               │
              │                                          │
              │  ┌────────────────────────────────────┐  │
              │  │           S'INSCRIRE               │  │
              │  └────────────────────────────────────┘  │
              └──────────────────────────────────────────┘
```

---

## SCR-02 · Catalogue

**Rôle :** Apprenant  
**Route :** `/catalogue`  
**Objectif :** Parcourir et rechercher des cours disponibles.

### Composants
| Zone | Éléments |
|------|----------|
| Navigation | Logo, liens (Catalogue, Mon espace, Dashboard), avatar utilisateur |
| Barre de recherche | Champ texte + bouton Rechercher |
| Filtres | Catégorie (dropdown), Niveau (Débutant/Intermédiaire/Avancé), Durée |
| Grille de cours | Cards : miniature, titre, formateur, niveau, durée, nb apprenants, badge progression |
| Pagination | Précédent / Page X / Suivant |

### Données requises (API — à créer)
- `GET /courses?search=&category=&level=&page=` → liste paginée de cours

### États de la card cours
- **non-inscrit** : bouton "Voir le cours"
- **en cours** : barre de progression + bouton "Reprendre"
- **terminé** : badge ✓ Complété

### Wireframe

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◈ ECC    Catalogue   Mon espace   Dashboard                     [👤 Jean ▾] │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────┐  [ RECHERCHER ]     │
│  │  🔍  Rechercher un cours...                        │                     │
│  └────────────────────────────────────────────────────┘                     │
│                                                                              │
│  Filtrer par :  [Catégorie ▾]  [Niveau ▾]  [Durée ▾]                       │
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│  │ ┌──────────────┐ │  │ ┌──────────────┐ │  │ ┌──────────────┐ │          │
│  │ │  [miniature] │ │  │ │  [miniature] │ │  │ │  [miniature] │ │          │
│  │ │              │ │  │ │              │ │  │ │              │ │          │
│  │ └──────────────┘ │  │ └──────────────┘ │  │ └──────────────┘ │          │
│  │ JavaScript ES6+  │  │ Python Data Sci  │  │ UX / UI Design   │          │
│  │ par Marc Dupont  │  │ par Lila Chen    │  │ par Sara Martin  │          │
│  │ ⭐ 4.8  · 32 h   │  │ ⭐ 4.6  · 28 h   │  │ ⭐ 4.9  · 15 h   │          │
│  │ 🔰 Débutant      │  │ 🎯 Intermédiaire │  │ 🔰 Débutant      │          │
│  │ ────────── 45%   │  │                  │  │ ✓ Complété       │          │
│  │ [  Reprendre  ]  │  │ [ Voir le cours ]│  │ [ Voir le cours ]│          │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘          │
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│  │       ...        │  │       ...        │  │       ...        │          │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘          │
│                                                                              │
│                   ◀ Préc   1  [2]  3  4   Suiv ▶                           │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## SCR-03 · Détail cours

**Rôle :** Apprenant  
**Route :** `/cours/:id`  
**Objectif :** Présenter toutes les informations d'un cours avant ou après inscription.

### Composants
| Zone | Éléments |
|------|----------|
| Hero | Miniature large, titre, description courte, formateur, note, nb inscrits, niveau, durée |
| CTA | Bouton "S'inscrire" (non-inscrit) ou "Reprendre le cours" (inscrit) |
| Onglets | À propos · Syllabus · Avis |
| À propos | Description complète, objectifs (liste), prérequis |
| Syllabus | Liste des chapitres avec durée, icône type (vidéo/texte), statut (verrouillé/ouvert/complété) |
| Avis | Note globale, barres de distribution, liste d'avis |

### Données requises (API — à créer)
- `GET /courses/:id` → détail cours + chapitres + avis
- `POST /enrollments` → `{ courseId }` → inscription

### Wireframe

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◈ ECC    Catalogue   Mon espace   Dashboard                     [👤 Jean ▾] │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────────────────────────────┐  ┌──────────────────────────────┐ │
│  │                                      │  │ JavaScript ES6+              │ │
│  │          [  Miniature du cours  ]    │  │ Maîtrisez le JS moderne       │ │
│  │                                      │  │                              │ │
│  │                                      │  │ par Marc Dupont              │ │
│  │                                      │  │ ⭐ 4.8  (243 avis)           │ │
│  │                                      │  │ 👥 1 204 inscrits            │ │
│  │                                      │  │ 🔰 Débutant · ⏱ 32 heures   │ │
│  └──────────────────────────────────────┘  │                              │ │
│                                            │  ┌──────────────────────────┐│ │
│                                            │  │     S'INSCRIRE           ││ │
│                                            │  └──────────────────────────┘│ │
│                                            └──────────────────────────────┘ │
│                                                                              │
│  [ À propos ]  [ Syllabus ]  [ Avis ]                                       │
│  ────────────────────────────────────────────────────────────────────────   │
│                                                                              │
│  Syllabus (12 chapitres)                                                    │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ ✓  Ch.1  Variables & types            🎬 vidéo   12 min   [Complété]  │ │
│  │ ✓  Ch.2  Fonctions & closures         🎬 vidéo   18 min   [Complété]  │ │
│  │ ▶  Ch.3  Promises & async/await       🎬 vidéo   22 min   [En cours]  │ │
│  │ 🔒 Ch.4  Modules ES6                  📄 texte   10 min   [Verrouillé]│ │
│  │ 🔒 Ch.5  Classes & héritage           🎬 vidéo   20 min   [Verrouillé]│ │
│  │    ...                                                                 │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## SCR-04 · Lecture chapitre

**Rôle :** Apprenant  
**Route :** `/cours/:id/chapitres/:chapterId`  
**Objectif :** Consommer le contenu d'un chapitre (vidéo ou texte).

### Composants
| Zone | Éléments |
|------|----------|
| Sidebar gauche | Titre du cours, barre de progression globale, liste chapitres (état chacun) |
| Zone principale | Lecteur vidéo ou contenu texte enrichi |
| Sous la zone | Titre chapitre, description, ressources téléchargeables |
| Navigation | Boutons "Chapitre précédent" / "Marquer comme lu & suivant" |
| Bouton quiz | Apparaît si quiz disponible pour ce chapitre |

### Données requises (API — à créer)
- `GET /courses/:id/chapters/:chapterId` → contenu chapitre
- `POST /progress` → `{ chapterId, completed: true }` → mise à jour progression

### Wireframe

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◈ ECC  ◂ Retour au catalogue                           [👤 Jean ▾]          │
├──────────────────┬───────────────────────────────────────────────────────────┤
│                  │                                                           │
│ JavaScript ES6+  │   ┌───────────────────────────────────────────────────┐  │
│ ████████░░  68%  │   │                                                   │  │
│                  │   │                                                   │  │
│ ✓ Ch.1 Variables │   │         [ ▶  LECTEUR VIDÉO  ]                    │  │
│ ✓ Ch.2 Fonctions │   │                                                   │  │
│ ▶ Ch.3 Promises  │   │                                                   │  │
│ · Ch.4 Modules   │   │   ──────────────●───────────────  14:32 / 22:10  │  │
│ · Ch.5 Classes   │   │   🔊  ──────  ⛶  ⤡                               │  │
│ · Ch.6 Itérateurs│   └───────────────────────────────────────────────────┘  │
│ · Ch.7 Proxy     │                                                           │
│ · Ch.8 Symbol    │   Ch.3 · Promises & async/await                          │
│ · Ch.9 Reflect   │   Apprenez à gérer l'asynchrone en JavaScript moderne.   │
│ · Ch.10 WeakMap  │                                                           │
│ · Ch.11 Generato │   📎 Ressources                                           │
│ · Ch.12 Quiz fin │      code-source-ch3.zip                                 │
│                  │      cheatsheet-promises.pdf                              │
│                  │                                                           │
│                  │   ┌──────────────────┐    ┌────────────────────────────┐ │
│                  │   │  ◀ Ch.2 Fonctions│    │ Marquer lu & passer Ch.4 ▶ │ │
│                  │   └──────────────────┘    └────────────────────────────┘ │
│                  │                                                           │
│                  │   ┌────────────────────────────────────────────────────┐ │
│                  │   │  📝  Passer le quiz de ce chapitre                 │ │
│                  │   └────────────────────────────────────────────────────┘ │
└──────────────────┴───────────────────────────────────────────────────────────┘
```

---

## SCR-05 · Quiz

**Rôle :** Apprenant  
**Route :** `/cours/:id/chapitres/:chapterId/quiz`  
**Objectif :** Évaluer la compréhension du chapitre.

### Composants
| Zone | Éléments |
|------|----------|
| En-tête | Titre du quiz, progression (Q X / N), chronomètre optionnel |
| Énoncé | Texte de la question + image éventuelle |
| Réponses | Boutons radio (QCM) ou cases à cocher (QCM multiple) |
| Navigation | Bouton "Question suivante" / "Terminer" |
| **Écran résultats** | Score, seuil requis, récapitulatif Q/R, bouton "Réessayer" ou "Continuer" |

### Données requises (API — à créer)
- `GET /quizzes/:quizId` → questions (sans réponses correctes)
- `POST /quizzes/:quizId/submit` → `{ answers: [{questionId, selectedOptions}] }` → `{ score, passed, review }`

### Wireframe — Question en cours

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◈ ECC  ◂ Retour au chapitre                            [👤 Jean ▾]          │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Quiz — Ch.3 Promises & async/await                                         │
│                                                                              │
│  ──●───────────────────────────  Question 2 / 5                             │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                                                                        │ │
│  │  Qu'est-ce que retourne une fonction déclarée avec async ?             │ │
│  │                                                                        │ │
│  │  ○  A)  Une valeur synchrone                                           │ │
│  │                                                                        │ │
│  │  ●  B)  Une Promise                                                    │ │
│  │                                                                        │ │
│  │  ○  C)  Un Observable                                                  │ │
│  │                                                                        │ │
│  │  ○  D)  Un générateur                                                  │ │
│  │                                                                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│                             ┌─────────────────────┐                        │
│                             │   Question suivante ▶│                        │
│                             └─────────────────────┘                        │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Wireframe — Résultats

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◈ ECC                                                           [👤 Jean ▾] │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│                         ✅  Quiz terminé !                                  │
│                                                                              │
│                    Votre score :  4 / 5  (80%)                              │
│                    Seuil requis : 60% — RÉUSSI                              │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │  Q1  Qu'est-ce qu'une Promise ?       ✓  Bonne réponse                 │ │
│  │  Q2  Retour d'une fonction async ?    ✓  Bonne réponse                 │ │
│  │  Q3  Ordre d'exécution await ?        ✗  Votre réponse : C  · Bonne : A│ │
│  │  Q4  Promise.all() vs Promise.race()  ✓  Bonne réponse                 │ │
│  │  Q5  Gestion erreur avec try/catch ?  ✓  Bonne réponse                 │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│         ┌──────────────────┐          ┌────────────────────────┐           │
│         │    Réessayer     │          │   Continuer vers Ch.4 ▶│           │
│         └──────────────────┘          └────────────────────────┘           │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## SCR-06 · Dashboard progression

**Rôle :** Apprenant  
**Route :** `/dashboard`  
**Objectif :** Vue globale de l'avancement de l'apprenant sur tous ses cours.

### Composants
| Zone | Éléments |
|------|----------|
| KPI cards | Cours inscrits · Cours terminés · Heures apprises · Quiz réussis |
| Section "En cours" | Cartes cours avec barre de progression + bouton Reprendre |
| Section "Terminés" | Cours complétés avec date et score moyen |
| Activité récente | Liste horodatée des dernières actions (chapitre lu, quiz passé…) |

### Données requises (API — à créer)
- `GET /users/me/progress` → stats + liste enrollments + activité

### Wireframe

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◈ ECC    Catalogue   Mon espace   Dashboard                     [👤 Jean ▾] │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Bonjour, Jean !  Continuez sur votre lancée.                               │
│                                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │  Inscrits    │  │  Terminés    │  │  Heures      │  │  Quiz OK     │   │
│  │              │  │              │  │              │  │              │   │
│  │      3       │  │      1       │  │    24 h      │  │   8 / 10     │   │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘   │
│                                                                              │
│  En cours ──────────────────────────────────────────────────────────────   │
│                                                                              │
│  ┌──────────────────────────────────────────────────┐                      │
│  │ JavaScript ES6+                   Marc Dupont     │                      │
│  │ ██████████████░░░░░░░░░░  68%   Ch.3 / 12        │                      │
│  │                                  [ Reprendre ▶ ] │                      │
│  └──────────────────────────────────────────────────┘                      │
│                                                                              │
│  ┌──────────────────────────────────────────────────┐                      │
│  │ Python Data Science               Lila Chen       │                      │
│  │ ███░░░░░░░░░░░░░░░░░░░░░  20%   Ch.2 / 10        │                      │
│  │                                  [ Reprendre ▶ ] │                      │
│  └──────────────────────────────────────────────────┘                      │
│                                                                              │
│  Terminés ──────────────────────────────────────────────────────────────   │
│  ✓  UX / UI Design   ·  Sara Martin   ·  Terminé le 12 avr 2026  ·  88%   │
│                                                                              │
│  Activité récente ──────────────────────────────────────────────────────   │
│  🕐 Aujourd'hui 14:22  ·  Chapitre 3 "Promises & async/await" démarré      │
│  🕐 Hier 09:05         ·  Quiz Ch.2 réussi (90%)                           │
│  🕐 18 avr 14:30       ·  Chapitre 2 "Fonctions & closures" complété       │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## SCR-07 · Espace formateur — Liste des cours

**Rôle :** Formateur  
**Route :** `/formateur/cours`  
**Objectif :** Tableau de bord formateur pour gérer ses cours.

### Composants
| Zone | Éléments |
|------|----------|
| En-tête | Titre "Mes cours", bouton "+ Nouveau cours" |
| Filtres | Statut (Tous / Brouillon / Publié) |
| Tableau | Titre, statut, nb inscrits, nb chapitres, note moyenne, date MAJ, actions |
| Actions | Éditer · Prévisualiser · Dépublier / Publier · Supprimer |
| État vide | Illustration + call-to-action "Créer votre premier cours" |

### Données requises (API — à créer)
- `GET /formateur/courses` → cours de l'instructeur connecté
- `DELETE /formateur/courses/:id`
- `PATCH /formateur/courses/:id/publish`

### Wireframe

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◈ ECC  [Formateur]   Mes cours   Statistiques                  [👤 Marc ▾] │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Mes cours                                   ┌──────────────────────────┐  │
│                                              │  + Nouveau cours          │  │
│  Filtrer :  [Tous ▾]                         └──────────────────────────┘  │
│                                                                              │
│  ┌────────────────┬────────────┬──────────┬───────┬───────┬────────────────┐│
│  │ Titre          │ Statut     │ Inscrits │ Ch.   │ Note  │ Actions        ││
│  ├────────────────┼────────────┼──────────┼───────┼───────┼────────────────┤│
│  │ JavaScript     │ ✅ Publié  │   1 204  │  12   │ ⭐4.8 │ ✏️ 👁 ⏸ 🗑    ││
│  │ ES6+           │            │          │       │       │                ││
│  ├────────────────┼────────────┼──────────┼───────┼───────┼────────────────┤│
│  │ Node.js        │ 📝 Brouil. │      —   │   5   │   —   │ ✏️ 👁 🚀 🗑   ││
│  │ Avancé         │            │          │       │       │                ││
│  ├────────────────┼────────────┼──────────┼───────┼───────┼────────────────┤│
│  │ TypeScript     │ ✅ Publié  │    342   │   8   │ ⭐4.5 │ ✏️ 👁 ⏸ 🗑    ││
│  │ Fondamentaux   │            │          │       │       │                ││
│  └────────────────┴────────────┴──────────┴───────┴───────┴────────────────┘│
│                                                                              │
│  Légende actions :  ✏️ Éditer  👁 Prévisualiser  🚀 Publier  ⏸ Dépublier  🗑 Supprimer │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## SCR-08 · Espace formateur — Édition cours

**Rôle :** Formateur  
**Route :** `/formateur/cours/:id/edit`  
**Objectif :** Créer ou modifier un cours complet (métadonnées + chapitres + quiz).

### Composants
| Zone | Éléments |
|------|----------|
| Onglets principaux | Informations · Chapitres · Quiz · Paramètres |
| **Informations** | Titre, description courte, description longue, catégorie, niveau, miniature, objectifs, prérequis |
| **Chapitres** | Liste réorderable (drag & drop), ajout/suppression chapitre, pour chaque chapitre : titre, type (vidéo/texte), contenu (URL vidéo ou éditeur texte riche) |
| **Quiz** | Créateur de questions : énoncé, type (QCM/multiple), options, réponse correcte, seuil de réussite |
| **Paramètres** | Cours payant / gratuit, statut publication |
| Actions globales | "Sauvegarder brouillon" · "Publier" |

### Données requises (API — à créer)
- `POST /formateur/courses` → création
- `PUT /formateur/courses/:id` → mise à jour complète
- `POST /formateur/courses/:id/chapters`
- `PUT /formateur/courses/:id/chapters/:chapterId`
- `DELETE /formateur/courses/:id/chapters/:chapterId`
- `POST /formateur/courses/:id/quiz`

### Wireframe — Onglet Informations

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◈ ECC  ◂ Mes cours                                              [👤 Marc ▾] │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Édition : JavaScript ES6+                                                  │
│  [ Informations ]  [ Chapitres ]  [ Quiz ]  [ Paramètres ]                  │
│  ────────────────────────────────────────────────────────────────────────   │
│                                                                              │
│  Titre du cours *                                                            │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ JavaScript ES6+ — Maîtrisez le JS moderne                              │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  Description courte *                                                        │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Apprenez les fonctionnalités modernes de JavaScript…                   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  Catégorie          Niveau              Miniature                            │
│  ┌──────────────┐  ┌──────────────┐   ┌─────────────────────────────────┐  │
│  │ Web ▾        │  │ Débutant ▾   │   │  [    Glisser une image    ]    │  │
│  └──────────────┘  └──────────────┘   │  ou Parcourir fichiers           │  │
│                                        └─────────────────────────────────┘  │
│                                                                              │
│  Objectifs d'apprentissage *  (un par ligne)                                │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Comprendre les Promises et async/await                                 │ │
│  │ Utiliser les modules ES6                                               │ │
│  │ Maîtriser les classes et le prototypage                                │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│                    ┌───────────────────┐  ┌──────────────────────────────┐  │
│                    │ Sauvegarder brou. │  │          PUBLIER             │  │
│                    └───────────────────┘  └──────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Wireframe — Onglet Chapitres

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  Édition : JavaScript ES6+                                                  │
│  [ Informations ]  [▶ Chapitres ]  [ Quiz ]  [ Paramètres ]                 │
│  ────────────────────────────────────────────────────────────────────────   │
│                                                                              │
│  Chapitres (12)                              ┌──────────────────────────┐   │
│                                              │   + Ajouter un chapitre  │   │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ⠿  1  Variables & types           🎬 Vidéo  ✏️ Éditer  🗑 Supprimer  │   │
│  │ ⠿  2  Fonctions & closures        🎬 Vidéo  ✏️ Éditer  🗑 Supprimer  │   │
│  │ ⠿  3  Promises & async/await      🎬 Vidéo  ✏️ Éditer  🗑 Supprimer  │   │
│  │ ⠿  4  Modules ES6                 📄 Texte  ✏️ Éditer  🗑 Supprimer  │   │
│  │ ⠿  5  Classes & héritage          🎬 Vidéo  ✏️ Éditer  🗑 Supprimer  │   │
│  │    ...                                                                │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ── Édition chapitre 3 ────────────────────────────────────────────────     │
│                                                                              │
│  Titre          Type                                                         │
│  ┌────────────────────────────────┐  ● Vidéo  ○ Texte                       │
│  │ Promises & async/await         │                                          │
│  └────────────────────────────────┘                                          │
│                                                                              │
│  URL de la vidéo                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ https://…                                                              │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│                              ┌─────────────────────┐                       │
│                              │  Enregistrer Ch.3   │                       │
│                              └─────────────────────┘                       │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Récapitulatif des exigences API par écran

| Endpoint | Méthode | Écran(s) | Priorité |
|----------|---------|----------|---------|
| `/auth/login` | POST | SCR-01 | P0 ✅ fait |
| `/auth/signup` | POST | SCR-01 | P0 ✅ fait |
| `/auth/refresh` | POST | global | P0 ✅ fait |
| `/courses` | GET | SCR-02 | P0 |
| `/courses/:id` | GET | SCR-03 | P0 |
| `/enrollments` | POST | SCR-03 | P0 |
| `/courses/:id/chapters/:chId` | GET | SCR-04 | P0 |
| `/progress` | POST | SCR-04 | P0 |
| `/quizzes/:id` | GET | SCR-05 | P1 |
| `/quizzes/:id/submit` | POST | SCR-05 | P1 |
| `/users/me/progress` | GET | SCR-06 | P1 |
| `/formateur/courses` | GET | SCR-07 | P0 |
| `/formateur/courses` | POST | SCR-08 | P0 |
| `/formateur/courses/:id` | PUT | SCR-08 | P0 |
| `/formateur/courses/:id/chapters` | POST/PUT/DELETE | SCR-08 | P0 |
| `/formateur/courses/:id/quiz` | POST/PUT | SCR-08 | P1 |

---

## Conventions UI

| Élément | Valeur |
|---------|--------|
| Palette primaire | Bleu #2563EB, blanc, gris-50 |
| Accentuation succès | Vert #16A34A |
| Accentuation erreur | Rouge #DC2626 |
| Typographie | Inter (sans-serif) |
| Rayon des cartes | 8px |
| Spacing base | 4px (Tailwind 4-point grid) |
| Breakpoints | mobile < 768 · tablet < 1024 · desktop ≥ 1024 |
| Navigation mobile | Bottom tab bar (Catalogue / Dashboard / Profil) |
