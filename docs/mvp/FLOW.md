# Flux de navigation MVP — Plateforme ECC

## Légende des rôles

| Symbole | Rôle |
|---------|------|
| A | Apprenant |
| F | Formateur |
| * | Tous rôles |

---

## Flux principal (Mermaid)

```mermaid
flowchart TD
    START([Accès plateforme]) --> UNAUTH{Authentifié ?}

    UNAUTH -->|Non| AUTH[SCR-01 · Connexion / Inscription]
    AUTH -->|Succès login / signup| ROLE_GATE{Rôle ?}

    UNAUTH -->|Oui + token valide| ROLE_GATE

    ROLE_GATE -->|APPRENANT| CATALOG[SCR-02 · Catalogue]
    ROLE_GATE -->|FORMATEUR| INSTRUCTOR_LIST[SCR-07 · Espace formateur — Liste cours]
    ROLE_GATE -->|ADMIN| ADMIN_PANEL[Panneau admin ⟨hors scope MVP⟩]

    %% Flux apprenant
    CATALOG --> COURSE_DETAIL[SCR-03 · Détail cours]
    COURSE_DETAIL -->|Non inscrit| ENROLL{Inscription cours}
    ENROLL -->|Confirmée| CHAPTER_READ[SCR-04 · Lecture chapitre]
    COURSE_DETAIL -->|Déjà inscrit| CHAPTER_READ

    CHAPTER_READ -->|Fin de chapitre| QUIZ_GATE{Quiz associé ?}
    QUIZ_GATE -->|Oui| QUIZ[SCR-05 · Quiz]
    QUIZ_GATE -->|Non| NEXT_CHAPTER{Chapitre suivant ?}
    QUIZ --> QUIZ_RESULT[Résultats quiz]
    QUIZ_RESULT --> NEXT_CHAPTER

    NEXT_CHAPTER -->|Oui| CHAPTER_READ
    NEXT_CHAPTER -->|Non — cours terminé| DASHBOARD[SCR-06 · Dashboard progression]

    CHAPTER_READ -->|Navigation latérale| CATALOG
    CHAPTER_READ -->|Voir progression| DASHBOARD

    CATALOG -->|Voir progression| DASHBOARD
    DASHBOARD -->|Reprendre cours| CHAPTER_READ
    DASHBOARD -->|Explorer catalogue| CATALOG

    %% Flux formateur
    INSTRUCTOR_LIST -->|Nouveau cours| COURSE_EDITOR[SCR-08 · Édition cours]
    INSTRUCTOR_LIST -->|Éditer cours existant| COURSE_EDITOR
    COURSE_EDITOR -->|Sauvegarder| INSTRUCTOR_LIST
    COURSE_EDITOR -->|Publier| INSTRUCTOR_LIST

    %% Logout
    CATALOG --> LOGOUT([Déconnexion])
    DASHBOARD --> LOGOUT
    INSTRUCTOR_LIST --> LOGOUT
    LOGOUT --> AUTH
```

---

## Flux d'authentification détaillé

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant UI as SCR-01 Auth
    participant API as API /auth

    U->>UI: Ouvre l'application
    UI->>U: Affiche onglet Connexion

    alt Connexion
        U->>UI: Saisit email + mot de passe
        UI->>API: POST /auth/login
        API-->>UI: { accessToken, refreshToken, role }
        UI->>U: Redirige selon rôle
    else Inscription
        U->>UI: Clique "Créer un compte"
        U->>UI: Saisit email, mdp, rôle
        UI->>API: POST /auth/signup
        API-->>UI: { accessToken, refreshToken, role }
        UI->>U: Redirige selon rôle
    else Token expiré
        UI->>API: POST /auth/refresh
        API-->>UI: { accessToken }
        UI->>U: Reprend la session
    end
```

---

## Flux de progression apprenant

```mermaid
stateDiagram-v2
    [*] --> NonInscrit : Découverte catalogue
    NonInscrit --> Inscrit : Clic "S'inscrire"
    Inscrit --> EnCours : Premier chapitre ouvert
    EnCours --> EnCours : Chapitre suivant
    EnCours --> QuizEnCours : Quiz de chapitre
    QuizEnCours --> EnCours : Quiz validé ≥ seuil
    QuizEnCours --> EnCours : Quiz échoué — réessai
    EnCours --> Termine : Dernier chapitre + quiz validés
    Termine --> [*]
```

---

## Carte des écrans

| ID | Écran | Rôle | Route suggérée |
|----|-------|------|----------------|
| SCR-01 | Connexion / Inscription | * | `/auth` |
| SCR-02 | Catalogue | A | `/catalogue` |
| SCR-03 | Détail cours | A | `/cours/:id` |
| SCR-04 | Lecture chapitre | A | `/cours/:id/chapitres/:chapterId` |
| SCR-05 | Quiz | A | `/cours/:id/chapitres/:chapterId/quiz` |
| SCR-06 | Dashboard progression | A | `/dashboard` |
| SCR-07 | Espace formateur — Liste | F | `/formateur/cours` |
| SCR-08 | Espace formateur — Édition | F | `/formateur/cours/:id/edit` |
