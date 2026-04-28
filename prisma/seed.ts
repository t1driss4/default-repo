import { PrismaClient, Role, Level, CourseStatus, ChapterType, QuestionType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const SALT = 10;

  // ── Users ──────────────────────────────────────────────────────────────────
  const aliceHash = await bcrypt.hash('Alice1234!', SALT);
  const alice = await prisma.user.upsert({
    where: { email: 'alice@scriptverse.dev' },
    update: {},
    create: {
      email: 'alice@scriptverse.dev',
      hash: aliceHash,
      role: Role.FORMATEUR,
    },
  });

  const bobHash = await bcrypt.hash('Bob12345!', SALT);
  const bob = await prisma.user.upsert({
    where: { email: 'bob@scriptverse.dev' },
    update: {},
    create: {
      email: 'bob@scriptverse.dev',
      hash: bobHash,
      role: Role.APPRENANT,
    },
  });

  // ── Course 1 ────────────────────────────────────────────────────────────────
  const course1 = await prisma.course.upsert({
    where: { id: 'seed-course-1' },
    update: {},
    create: {
      id: 'seed-course-1',
      title: 'JavaScript pour débutants',
      shortDescription: 'Maîtrisez les bases de JS en 6 chapitres.',
      description:
        'Ce cours couvre les fondamentaux de JavaScript : variables, fonctions, DOM, événements, et async/await. Idéal pour les personnes qui débutent la programmation web.',
      category: 'Développement Web',
      level: Level.DEBUTANT,
      status: CourseStatus.PUBLIE,
      objectives: [
        'Comprendre les types et variables JS',
        'Manipuler le DOM',
        'Écrire des fonctions et closures',
        'Gérer l\'asynchrone avec async/await',
      ],
      prerequisites: ['Notions de HTML et CSS'],
      instructorId: alice.id,
    },
  });

  // Chapters for course 1
  const chapterData = [
    { title: 'Introduction & environnement', type: ChapterType.VIDEO, content: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order: 1, durationMinutes: 10 },
    { title: 'Variables et types', type: ChapterType.VIDEO, content: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order: 2, durationMinutes: 15 },
    { title: 'Fonctions & portée', type: ChapterType.TEXTE, content: '<h2>Les fonctions en JS</h2><p>Une fonction est un bloc de code réutilisable...</p>', order: 3, durationMinutes: 20 },
    { title: 'Manipulation du DOM', type: ChapterType.VIDEO, content: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order: 4, durationMinutes: 18 },
    { title: 'Événements', type: ChapterType.TEXTE, content: '<h2>Gestion des événements</h2><p>addEventListener permet de réagir aux actions utilisateur...</p>', order: 5, durationMinutes: 12 },
    { title: 'Async / Await', type: ChapterType.VIDEO, content: 'https://www.youtube.com/embed/dQw4w9WgXcQ', order: 6, durationMinutes: 25 },
  ];

  const chapters: { id: string }[] = [];
  for (const ch of chapterData) {
    const chapterId = `seed-c1-ch${ch.order}`;
    const chapter = await prisma.chapter.upsert({
      where: { id: chapterId },
      update: {},
      create: { id: chapterId, courseId: course1.id, ...ch },
    });
    chapters.push(chapter);
  }

  // Quiz on chapter 2
  const quizCh2 = await prisma.quiz.upsert({
    where: { id: 'seed-quiz-c1-ch2' },
    update: {},
    create: {
      id: 'seed-quiz-c1-ch2',
      title: 'Quiz : Variables et types',
      passingScore: 60,
      chapterId: chapters[1].id,
    },
  });

  await prisma.question.upsert({
    where: { id: 'seed-q1' },
    update: {},
    create: {
      id: 'seed-q1',
      quizId: quizCh2.id,
      text: 'Quel mot-clé déclare une variable immuable ?',
      type: QuestionType.QCM_SIMPLE,
      order: 1,
      options: {
        createMany: {
          skipDuplicates: true,
          data: [
            { id: 'seed-q1-o1', text: 'var', isCorrect: false, order: 1 },
            { id: 'seed-q1-o2', text: 'let', isCorrect: false, order: 2 },
            { id: 'seed-q1-o3', text: 'const', isCorrect: true, order: 3 },
            { id: 'seed-q1-o4', text: 'def', isCorrect: false, order: 4 },
          ],
        },
      },
    },
  });

  // Final course quiz
  const courseQuiz = await prisma.quiz.upsert({
    where: { id: 'seed-quiz-course1' },
    update: {},
    create: {
      id: 'seed-quiz-course1',
      title: 'Examen final — JavaScript débutants',
      passingScore: 70,
      courseId: course1.id,
    },
  });

  await prisma.question.upsert({
    where: { id: 'seed-fq1' },
    update: {},
    create: {
      id: 'seed-fq1',
      quizId: courseQuiz.id,
      text: 'Que retourne typeof null ?',
      type: QuestionType.QCM_SIMPLE,
      order: 1,
      options: {
        createMany: {
          skipDuplicates: true,
          data: [
            { id: 'seed-fq1-o1', text: '"null"', isCorrect: false, order: 1 },
            { id: 'seed-fq1-o2', text: '"object"', isCorrect: true, order: 2 },
            { id: 'seed-fq1-o3', text: '"undefined"', isCorrect: false, order: 3 },
            { id: 'seed-fq1-o4', text: '"boolean"', isCorrect: false, order: 4 },
          ],
        },
      },
    },
  });

  // ── Course 2 ────────────────────────────────────────────────────────────────
  const course2 = await prisma.course.upsert({
    where: { id: 'seed-course-2' },
    update: {},
    create: {
      id: 'seed-course-2',
      title: 'React 18 — Intermédiaire',
      shortDescription: 'Hooks, contexte, et bonnes pratiques React.',
      description:
        'Approfondissez React : hooks personnalisés, Context API, patterns de composition et optimisations de performance.',
      category: 'Développement Web',
      level: Level.INTERMEDIAIRE,
      status: CourseStatus.PUBLIE,
      objectives: [
        'Maîtriser useState et useEffect',
        'Créer des hooks personnalisés',
        'Gérer l\'état global avec Context',
        'Optimiser avec useMemo et useCallback',
      ],
      prerequisites: ['Bases de JavaScript', 'Notions de React'],
      instructorId: alice.id,
    },
  });

  for (let i = 1; i <= 4; i++) {
    await prisma.chapter.upsert({
      where: { id: `seed-c2-ch${i}` },
      update: {},
      create: {
        id: `seed-c2-ch${i}`,
        courseId: course2.id,
        title: `Chapitre ${i} — React`,
        type: i % 2 === 0 ? ChapterType.TEXTE : ChapterType.VIDEO,
        content: i % 2 === 0
          ? `<h2>Chapitre ${i}</h2><p>Contenu texte du chapitre ${i}.</p>`
          : 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        order: i,
        durationMinutes: 15 + i * 5,
      },
    });
  }

  // ── Enrollment & progress for Bob on course 1 ─────────────────────────────
  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: bob.id, courseId: course1.id } },
    update: {},
    create: { userId: bob.id, courseId: course1.id },
  });

  // Mark first 3 chapters as done for Bob
  for (let i = 0; i < 3; i++) {
    await prisma.progress.upsert({
      where: { userId_chapterId: { userId: bob.id, chapterId: chapters[i].id } },
      update: {},
      create: {
        userId: bob.id,
        chapterId: chapters[i].id,
        completed: true,
        completedAt: new Date(),
      },
    });
  }

  // ── Review ─────────────────────────────────────────────────────────────────
  await prisma.review.upsert({
    where: { userId_courseId: { userId: bob.id, courseId: course1.id } },
    update: {},
    create: {
      userId: bob.id,
      courseId: course1.id,
      rating: 5,
      comment: 'Excellent cours, très clair et bien structuré !',
    },
  });

  console.log('✅ Seed complete');
  console.log('   alice@scriptverse.dev / Alice1234! (FORMATEUR)');
  console.log('   bob@scriptverse.dev   / Bob12345!  (APPRENANT)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
