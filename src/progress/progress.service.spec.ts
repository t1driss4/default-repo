import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { PrismaService } from '../prisma/prisma.service';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockPrisma: any = {
  chapter: {
    findUnique: jest.fn(),
    count: jest.fn(),
  },
  enrollment: {
    findUnique: jest.fn(),
  },
  progress: {
    upsert: jest.fn(),
    count: jest.fn(),
  },
};

describe('ProgressService', () => {
  let service: ProgressService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProgressService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ProgressService>(ProgressService);
  });

  const userId = 'user-1';
  const chapterId = 'chapter-1';
  const courseId = 'course-1';

  const chapter = { id: chapterId, courseId };
  const enrollment = { id: 'enroll-1', userId, courseId };

  describe('updateProgress', () => {
    it('throws NotFoundException when chapter does not exist', async () => {
      mockPrisma.chapter.findUnique.mockResolvedValue(null);

      await expect(service.updateProgress(userId, chapterId, true)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws ForbiddenException when user is not enrolled', async () => {
      mockPrisma.chapter.findUnique.mockResolvedValue(chapter);
      mockPrisma.enrollment.findUnique.mockResolvedValue(null);

      await expect(service.updateProgress(userId, chapterId, true)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('upserts progress with completedAt set when marking complete', async () => {
      mockPrisma.chapter.findUnique.mockResolvedValue(chapter);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.progress.upsert.mockResolvedValue({});
      mockPrisma.chapter.count.mockResolvedValue(4);
      mockPrisma.progress.count.mockResolvedValue(2);

      await service.updateProgress(userId, chapterId, true);

      const upsertCall = (mockPrisma.progress.upsert.mock.calls[0] as any[])[0];
      expect(upsertCall.create.completed).toBe(true);
      expect(upsertCall.create.completedAt).toBeInstanceOf(Date);
      expect(upsertCall.update.completed).toBe(true);
      expect(upsertCall.update.completedAt).toBeInstanceOf(Date);
    });

    it('upserts progress with completedAt null when marking incomplete', async () => {
      mockPrisma.chapter.findUnique.mockResolvedValue(chapter);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.progress.upsert.mockResolvedValue({});
      mockPrisma.chapter.count.mockResolvedValue(4);
      mockPrisma.progress.count.mockResolvedValue(1);

      await service.updateProgress(userId, chapterId, false);

      const upsertCall = (mockPrisma.progress.upsert.mock.calls[0] as any[])[0];
      expect(upsertCall.create.completed).toBe(false);
      expect(upsertCall.create.completedAt).toBeNull();
      expect(upsertCall.update.completedAt).toBeNull();
    });

    it('calculates progress percent correctly (50%)', async () => {
      mockPrisma.chapter.findUnique.mockResolvedValue(chapter);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.progress.upsert.mockResolvedValue({});
      mockPrisma.chapter.count.mockResolvedValue(4);
      mockPrisma.progress.count.mockResolvedValue(2);

      const result = await service.updateProgress(userId, chapterId, true);

      expect(result).toEqual({ success: true, data: { progressPercent: 50 } });
    });

    it('calculates progress percent correctly (100%)', async () => {
      mockPrisma.chapter.findUnique.mockResolvedValue(chapter);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.progress.upsert.mockResolvedValue({});
      mockPrisma.chapter.count.mockResolvedValue(3);
      mockPrisma.progress.count.mockResolvedValue(3);

      const result = await service.updateProgress(userId, chapterId, true);

      expect(result).toEqual({ success: true, data: { progressPercent: 100 } });
    });

    it('returns 0% when course has no chapters', async () => {
      mockPrisma.chapter.findUnique.mockResolvedValue(chapter);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.progress.upsert.mockResolvedValue({});
      mockPrisma.chapter.count.mockResolvedValue(0);
      mockPrisma.progress.count.mockResolvedValue(0);

      const result = await service.updateProgress(userId, chapterId, true);

      expect(result).toEqual({ success: true, data: { progressPercent: 0 } });
    });

    it('rounds progress percent correctly (1/3 → 33%)', async () => {
      mockPrisma.chapter.findUnique.mockResolvedValue(chapter);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.progress.upsert.mockResolvedValue({});
      mockPrisma.chapter.count.mockResolvedValue(3);
      mockPrisma.progress.count.mockResolvedValue(1);

      const result = await service.updateProgress(userId, chapterId, true);

      expect(result).toEqual({ success: true, data: { progressPercent: 33 } });
    });

    it('queries enrollment using composite userId_courseId key', async () => {
      mockPrisma.chapter.findUnique.mockResolvedValue(chapter);
      mockPrisma.enrollment.findUnique.mockResolvedValue(enrollment);
      mockPrisma.progress.upsert.mockResolvedValue({});
      mockPrisma.chapter.count.mockResolvedValue(1);
      mockPrisma.progress.count.mockResolvedValue(1);

      await service.updateProgress(userId, chapterId, true);

      expect(mockPrisma.enrollment.findUnique).toHaveBeenCalledWith({
        where: { userId_courseId: { userId, courseId } },
      });
    });
  });
});
