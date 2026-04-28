import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CourseStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(userId: string) {
    // Get all enrollments with course and progress data
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            chapters: {
              select: { id: true, durationMinutes: true },
            },
          },
        },
      },
    });

    // Get progress for all enrolled courses
    const progress = await this.prisma.progress.findMany({
      where: { userId },
    });

    // Get quiz attempts
    const quizAttempts = await this.prisma.quizAttempt.findMany({
      where: { userId },
    });

    // Calculate KPIs
    const enrolled = enrollments.length;

    // Count completed courses (all chapters completed)
    let completed = 0;
    const inProgressItems: any[] = [];
    const completedItems: any[] = [];

    for (const enrollment of enrollments) {
      const courseChapters = enrollment.course.chapters;
      const courseProgress = progress.filter(
        (p) =>
          courseChapters.some((c) => c.id === p.chapterId) && p.completed,
      );

      const progressPercent =
        courseChapters.length > 0
          ? Math.round((courseProgress.length / courseChapters.length) * 100)
          : 0;

      const totalMinutes = courseChapters.reduce(
        (sum, c) => sum + c.durationMinutes,
        0,
      );

      const item = {
        courseId: enrollment.course.id,
        courseTitle: enrollment.course.title,
        progressPercent,
        totalMinutes,
        completedMinutes: courseProgress.length * (totalMinutes / courseChapters.length),
      };

      if (progressPercent === 100) {
        completed++;
        completedItems.push(item);
      } else {
        inProgressItems.push(item);
      }
    }

    // Count learned minutes (completed chapters * average chapter duration)
    let learnedMinutes = 0;
    for (const enrollment of enrollments) {
      const courseChapters = enrollment.course.chapters;
      const completedChapters = progress.filter(
        (p) =>
          courseChapters.some((c) => c.id === p.chapterId) && p.completed,
      );
      for (const p of completedChapters) {
        const chapter = courseChapters.find((c) => c.id === p.chapterId);
        if (chapter) {
          learnedMinutes += chapter.durationMinutes;
        }
      }
    }

    // Quiz stats
    const quizPassed = quizAttempts.filter((qa) => qa.passed).length;
    const quizTotal = quizAttempts.length;

    // Recent activity (last 5 progress updates)
    const recentActivity = progress
      .filter((p) => p.completedAt)
      .sort((a, b) => (b.completedAt?.getTime() || 0) - (a.completedAt?.getTime() || 0))
      .slice(0, 5)
      .map((p) => ({
        type: 'chapter_completed',
        chapterId: p.chapterId,
        completedAt: p.completedAt,
      }));

    return {
      success: true,
      data: {
        kpi: {
          enrolled,
          completed,
          learnedMinutes,
          quizPassed,
          quizTotal,
        },
        inProgress: inProgressItems,
        completed: completedItems,
        recentActivity,
      },
    };
  }
}
