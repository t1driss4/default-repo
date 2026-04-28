import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async updateProgress(
    userId: string,
    chapterId: string,
    completed: boolean,
  ) {
    // Verify chapter exists and get courseId
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }

    // Verify user is enrolled in the course containing this chapter
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId: chapter.courseId },
      },
    });

    if (!enrollment) {
      throw new ForbiddenException(
        'You must be enrolled to track progress',
      );
    }

    // Upsert progress record
    await this.prisma.progress.upsert({
      where: {
        userId_chapterId: { userId, chapterId },
      },
      update: {
        completed,
        completedAt: completed ? new Date() : null,
      },
      create: {
        userId,
        chapterId,
        completed,
        completedAt: completed ? new Date() : null,
      },
    });

    // Calculate progress percent for the course
    const courseId = chapter.courseId;
    const totalChapters = await this.prisma.chapter.count({
      where: { courseId },
    });

    const completedChapters = await this.prisma.progress.count({
      where: {
        userId,
        chapter: { courseId },
        completed: true,
      },
    });

    const progressPercent =
      totalChapters > 0
        ? Math.round((completedChapters / totalChapters) * 100)
        : 0;

    return {
      success: true,
      data: {
        progressPercent,
      },
    };
  }
}
