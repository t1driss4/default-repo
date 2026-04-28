import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChaptersService {
  constructor(private readonly prisma: PrismaService) {}

  async getChapter(userId: string, courseId: string, chapterId: string) {
    // Verify enrollment exists
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
    });

    if (!enrollment) {
      throw new ForbiddenException('You are not enrolled in this course');
    }

    // Get chapter with quiz
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { order: 'asc' },
              include: {
                options: {
                  orderBy: { order: 'asc' },
                  select: {
                    id: true,
                    text: true,
                    order: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }

    if (chapter.courseId !== courseId) {
      throw new ForbiddenException('Chapter does not belong to this course');
    }

    return {
      success: true,
      data: {
        id: chapter.id,
        title: chapter.title,
        type: chapter.type,
        content: chapter.content,
        order: chapter.order,
        durationMinutes: chapter.durationMinutes,
        quiz: chapter.quiz,
      },
    };
  }
}
