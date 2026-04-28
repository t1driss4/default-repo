import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { QuizService } from './quiz.service';
import { PrismaService } from '../prisma/prisma.service';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockPrisma: any = {
  quiz: { findUnique: jest.fn() },
  chapter: { findUnique: jest.fn() },
  enrollment: { findUnique: jest.fn() },
  quizAttempt: { create: jest.fn() },
};

describe('QuizService', () => {
  let service: QuizService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuizService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<QuizService>(QuizService);
  });

  const userId = 'user-1';
  const quizId = 'quiz-1';
  const courseId = 'course-1';
  const chapterId = 'chapter-1';
  const enrollment = { id: 'enroll-1', userId, courseId };

  const questionId1 = 'q-1';
  const questionId2 = 'q-2';
  const optionA = 'opt-a';
  const optionB = 'opt-b';
  const optionC = 'opt-c';

  const baseQuizWithOptions = {
    id: quizId,
    courseId,
    chapterId: null,
    passingScore: 60,
    questions: [
      {
        id: questionId1,
        options: [
          { id: optionA, isCorrect: true },
          { id: optionB, isCorrect: false },
        ],
      },
      {
        id: questionId2,
        options: [
          { id: optionB, isCorrect: false },
          { id: optionC, isCorrect: true },
        ],
      },
    ],
  };

  // ── getQuiz ──────────────────────────────────────────────────────────────

  describe('getQuiz', () => {
    it('throws NotFoundException when quiz does not exist', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue(null);

      await expect(service.getQuiz(userId, quizId)).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when quiz has no course association', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({
        id: quizId,
        courseId: null,
        chapterId: null,
        questions: [],
      });

      await expect(service.getQuiz(userId, quizId)).rejects.toThrow(ForbiddenException);
    });

    it('throws ForbiddenException when user is not enrolled (direct courseId)', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({ ...baseQuizWithOptions });
      mockPrisma.enrollment.findUnique.mockResolvedValue(null);

      await expect(service.getQuiz(userId, quizId)).rejects.toThrow(ForbiddenException);
    });

    it('returns quiz data when user is enrolled (direct courseId)', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({ ...baseQuizWithOptions });
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);

      const result = await service.getQuiz(userId, quizId);

      expect(result.success).toBe(true);
      expect((result.data as any).id).toBe(quizId);
    });

    it('resolves courseId via chapter when quiz has chapterId only', async () => {
      const quizViaChapter = {
        id: quizId,
        courseId: null,
        chapterId,
        passingScore: 60,
        questions: [],
      };
      mockPrisma.quiz.findUnique.mockResolvedValue(quizViaChapter);
      mockPrisma.chapter.findUnique.mockResolvedValue({ courseId });
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);

      const result = await service.getQuiz(userId, quizId);

      expect(mockPrisma.chapter.findUnique).toHaveBeenCalledWith({
        where: { id: chapterId },
        select: { courseId: true },
      });
      expect(result.success).toBe(true);
    });

    it('throws ForbiddenException when chapter for chapterId quiz is not found', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({
        id: quizId,
        courseId: null,
        chapterId,
        questions: [],
      });
      mockPrisma.chapter.findUnique.mockResolvedValue(null);

      await expect(service.getQuiz(userId, quizId)).rejects.toThrow(ForbiddenException);
    });
  });

  // ── submitQuiz ───────────────────────────────────────────────────────────

  describe('submitQuiz', () => {
    it('throws NotFoundException when quiz does not exist', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue(null);

      await expect(
        service.submitQuiz(userId, quizId, { answers: [] }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when user is not enrolled', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({ ...baseQuizWithOptions });
      mockPrisma.enrollment.findUnique.mockResolvedValue(null);

      await expect(
        service.submitQuiz(userId, quizId, { answers: [] }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws BadRequestException for unknown questionId in answers', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({ ...baseQuizWithOptions });
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);

      await expect(
        service.submitQuiz(userId, quizId, {
          answers: [{ questionId: 'unknown-q', selectedOptionIds: [optionA] }],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('scores 100% when all answers are correct', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({ ...baseQuizWithOptions });
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.quizAttempt.create.mockResolvedValue({ id: 'attempt-1' });

      const result = await service.submitQuiz(userId, quizId, {
        answers: [
          { questionId: questionId1, selectedOptionIds: [optionA] },
          { questionId: questionId2, selectedOptionIds: [optionC] },
        ],
      });

      expect(result.data.score).toBe(100);
      expect(result.data.passed).toBe(true);
      expect(result.data.correctAnswers).toEqual([questionId1, questionId2]);
    });

    it('scores 0% when no answers are correct', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({ ...baseQuizWithOptions });
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.quizAttempt.create.mockResolvedValue({ id: 'attempt-1' });

      const result = await service.submitQuiz(userId, quizId, {
        answers: [
          { questionId: questionId1, selectedOptionIds: [optionB] },
          { questionId: questionId2, selectedOptionIds: [optionB] },
        ],
      });

      expect(result.data.score).toBe(0);
      expect(result.data.passed).toBe(false);
      expect(result.data.correctAnswers).toEqual([]);
    });

    it('scores 50% when half answers are correct', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({ ...baseQuizWithOptions });
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.quizAttempt.create.mockResolvedValue({ id: 'attempt-1' });

      const result = await service.submitQuiz(userId, quizId, {
        answers: [
          { questionId: questionId1, selectedOptionIds: [optionA] },
          { questionId: questionId2, selectedOptionIds: [optionB] },
        ],
      });

      expect(result.data.score).toBe(50);
      expect(result.data.passed).toBe(false);
    });

    it('uses passingScore from quiz to determine passed flag', async () => {
      const quizWith80Passing = { ...baseQuizWithOptions, passingScore: 80 };
      mockPrisma.quiz.findUnique.mockResolvedValue(quizWith80Passing);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.quizAttempt.create.mockResolvedValue({ id: 'attempt-1' });

      // 50% score < 80% passingScore
      const result = await service.submitQuiz(userId, quizId, {
        answers: [
          { questionId: questionId1, selectedOptionIds: [optionA] },
          { questionId: questionId2, selectedOptionIds: [optionB] },
        ],
      });

      expect(result.data.passed).toBe(false);
    });

    it('rejects partial selection for multi-select question (extra option)', async () => {
      const multiSelectQuiz = {
        id: quizId,
        courseId,
        chapterId: null,
        passingScore: 60,
        questions: [
          {
            id: questionId1,
            options: [
              { id: optionA, isCorrect: true },
              { id: optionB, isCorrect: true },
              { id: optionC, isCorrect: false },
            ],
          },
        ],
      };
      mockPrisma.quiz.findUnique.mockResolvedValue(multiSelectQuiz);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.quizAttempt.create.mockResolvedValue({ id: 'attempt-1' });

      // Selecting correct + extra wrong option should score 0
      const result = await service.submitQuiz(userId, quizId, {
        answers: [{ questionId: questionId1, selectedOptionIds: [optionA, optionB, optionC] }],
      });

      expect(result.data.score).toBe(0);
    });

    it('accepts exact multi-select answer', async () => {
      const multiSelectQuiz = {
        id: quizId,
        courseId,
        chapterId: null,
        passingScore: 60,
        questions: [
          {
            id: questionId1,
            options: [
              { id: optionA, isCorrect: true },
              { id: optionB, isCorrect: true },
              { id: optionC, isCorrect: false },
            ],
          },
        ],
      };
      mockPrisma.quiz.findUnique.mockResolvedValue(multiSelectQuiz);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.quizAttempt.create.mockResolvedValue({ id: 'attempt-1' });

      const result = await service.submitQuiz(userId, quizId, {
        answers: [{ questionId: questionId1, selectedOptionIds: [optionA, optionB] }],
      });

      expect(result.data.score).toBe(100);
      expect(result.data.passed).toBe(true);
    });

    it('persists the attempt record and returns its id', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({ ...baseQuizWithOptions });
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.quizAttempt.create.mockResolvedValue({ id: 'attempt-99' });

      const result = await service.submitQuiz(userId, quizId, {
        answers: [
          { questionId: questionId1, selectedOptionIds: [optionA] },
          { questionId: questionId2, selectedOptionIds: [optionC] },
        ],
      });

      expect(mockPrisma.quizAttempt.create).toHaveBeenCalledTimes(1);
      expect(result.data.id).toBe('attempt-99');
    });

    it('stores answers as JSON string in the attempt record', async () => {
      mockPrisma.quiz.findUnique.mockResolvedValue({ ...baseQuizWithOptions });
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.quizAttempt.create.mockResolvedValue({ id: 'attempt-1' });

      const answers = [
        { questionId: questionId1, selectedOptionIds: [optionA] },
        { questionId: questionId2, selectedOptionIds: [optionC] },
      ];

      await service.submitQuiz(userId, quizId, { answers });

      const createCall = (mockPrisma.quizAttempt.create.mock.calls[0] as any[])[0];
      expect(createCall.data.answers).toBe(JSON.stringify(answers));
    });
  });
});
