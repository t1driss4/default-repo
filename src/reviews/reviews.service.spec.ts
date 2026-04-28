import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { PrismaService } from '../prisma/prisma.service';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockPrisma: any = {
  course: { findUnique: jest.fn() },
  enrollment: { findUnique: jest.fn() },
  review: { upsert: jest.fn() },
};

describe('ReviewsService', () => {
  let service: ReviewsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  const userId = 'user-1';
  const courseId = 'course-1';
  const course = { id: courseId, title: 'Test Course' };
  const enrollment = { id: 'enroll-1', userId, courseId };

  describe('createReview', () => {
    it('throws NotFoundException when course does not exist', async () => {
      mockPrisma.course.findUnique.mockResolvedValue(null);

      await expect(
        service.createReview(userId, { courseId, rating: 4 }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when user is not enrolled in the course', async () => {
      mockPrisma.course.findUnique.mockResolvedValue(course);
      mockPrisma.enrollment.findUnique.mockResolvedValue(null);

      await expect(
        service.createReview(userId, { courseId, rating: 4 }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('creates a new review and returns its data', async () => {
      const reviewRecord = {
        id: 'review-1',
        courseId,
        rating: 5,
        comment: 'Great!',
        createdAt: new Date(),
      };
      mockPrisma.course.findUnique.mockResolvedValue(course);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.review.upsert.mockResolvedValue(reviewRecord);

      const result = await service.createReview(userId, { courseId, rating: 5, comment: 'Great!' });

      expect(result.success).toBe(true);
      expect(result.data).toMatchObject({
        id: 'review-1',
        courseId,
        rating: 5,
        comment: 'Great!',
      });
    });

    it('upserts existing review (updates rating and comment)', async () => {
      const updatedReview = {
        id: 'review-1',
        courseId,
        rating: 3,
        comment: 'Changed my mind',
        createdAt: new Date(),
      };
      mockPrisma.course.findUnique.mockResolvedValue(course);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.review.upsert.mockResolvedValue(updatedReview);

      const result = await service.createReview(userId, {
        courseId,
        rating: 3,
        comment: 'Changed my mind',
      });

      const upsertCall = (mockPrisma.review.upsert.mock.calls[0] as any[])[0];
      expect(upsertCall.where).toEqual({ userId_courseId: { userId, courseId } });
      expect(upsertCall.update).toEqual({ rating: 3, comment: 'Changed my mind' });
      expect(result.data.rating).toBe(3);
    });

    it('creates review without comment (optional field)', async () => {
      const reviewRecord = {
        id: 'review-2',
        courseId,
        rating: 4,
        comment: null,
        createdAt: new Date(),
      };
      mockPrisma.course.findUnique.mockResolvedValue(course);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.review.upsert.mockResolvedValue(reviewRecord);

      const result = await service.createReview(userId, { courseId, rating: 4 });

      const upsertCall = (mockPrisma.review.upsert.mock.calls[0] as any[])[0];
      expect(upsertCall.create.comment).toBeUndefined();
      expect(result.data.comment).toBeNull();
    });

    it('verifies enrollment using composite userId_courseId key', async () => {
      mockPrisma.course.findUnique.mockResolvedValue(course);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.review.upsert.mockResolvedValue({
        id: 'review-1', courseId, rating: 5, comment: null, createdAt: new Date(),
      });

      await service.createReview(userId, { courseId, rating: 5 });

      expect(mockPrisma.enrollment.findUnique).toHaveBeenCalledWith({
        where: { userId_courseId: { userId, courseId } },
      });
    });

    it('returns createdAt timestamp in response', async () => {
      const createdAt = new Date('2024-01-15');
      mockPrisma.course.findUnique.mockResolvedValue(course);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.review.upsert.mockResolvedValue({
        id: 'review-1', courseId, rating: 4, comment: null, createdAt,
      });

      const result = await service.createReview(userId, { courseId, rating: 4 });

      expect(result.data.createdAt).toEqual(createdAt);
    });
  });
});
