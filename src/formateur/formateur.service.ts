import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CourseStatus, Level } from '@prisma/client';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CreateChapterDto } from './dto/create-chapter.dto';
import { UpdateChapterDto } from './dto/update-chapter.dto';
import { ReorderChaptersDto } from './dto/reorder-chapters.dto';
import { CreateQuizDto } from './dto/create-quiz.dto';

@Injectable()
export class FormateurService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Courses ────────────────────────────────────────────────────────────

  async createCourse(userId: string, dto: CreateCourseDto) {
    const course = await this.prisma.course.create({
      data: {
        title: dto.title,
        shortDescription: dto.shortDescription,
        description: dto.description,
        category: dto.category,
        level: dto.level as Level,
        objectives: dto.objectives,
        prerequisites: dto.prerequisites,
        thumbnailUrl: dto.thumbnailUrl,
        instructorId: userId,
        status: CourseStatus.BROUILLON,
      },
    });

    return {
      success: true,
      data: course,
    };
  }

  async getCourse(userId: string, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        chapters: {
          orderBy: { order: 'asc' },
        },
        quiz: {
          include: {
            questions: {
              orderBy: { order: 'asc' },
              include: {
                options: { orderBy: { order: 'asc' } },
              },
            },
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    return {
      success: true,
      data: course,
    };
  }

  async updateCourse(userId: string, courseId: string, dto: UpdateCourseDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    const updated = await this.prisma.course.update({
      where: { id: courseId },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.shortDescription && { shortDescription: dto.shortDescription }),
        ...(dto.description && { description: dto.description }),
        ...(dto.category && { category: dto.category }),
        ...(dto.level && { level: dto.level as Level }),
        ...(dto.objectives && { objectives: dto.objectives }),
        ...(dto.prerequisites && { prerequisites: dto.prerequisites }),
        ...(dto.thumbnailUrl && { thumbnailUrl: dto.thumbnailUrl }),
      },
    });

    return {
      success: true,
      data: updated,
    };
  }

  async publishCourse(userId: string, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    const updated = await this.prisma.course.update({
      where: { id: courseId },
      data: { status: CourseStatus.PUBLIE },
    });

    return {
      success: true,
      data: updated,
    };
  }

  async deleteCourse(userId: string, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    await this.prisma.course.delete({
      where: { id: courseId },
    });

    return {
      success: true,
      data: { message: 'Course deleted' },
    };
  }

  // ─── Chapters ───────────────────────────────────────────────────────────

  async createChapter(
    userId: string,
    courseId: string,
    dto: CreateChapterDto,
  ) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    // Get the next order number
    const maxOrder = await this.prisma.chapter.findFirst({
      where: { courseId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const nextOrder = (maxOrder?.order ?? 0) + 1;

    const chapter = await this.prisma.chapter.create({
      data: {
        title: dto.title,
        type: dto.type,
        content: dto.content,
        durationMinutes: dto.durationMinutes,
        order: nextOrder,
        courseId,
      },
    });

    return {
      success: true,
      data: chapter,
    };
  }

  async updateChapter(
    userId: string,
    courseId: string,
    chapterId: string,
    dto: UpdateChapterDto,
  ) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { course: true },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }

    if (chapter.courseId !== courseId) {
      throw new BadRequestException('Chapter does not belong to this course');
    }

    if (chapter.course.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    const updated = await this.prisma.chapter.update({
      where: { id: chapterId },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.type && { type: dto.type }),
        ...(dto.content && { content: dto.content }),
        ...(dto.durationMinutes !== undefined && {
          durationMinutes: dto.durationMinutes,
        }),
      },
    });

    return {
      success: true,
      data: updated,
    };
  }

  async reorderChapters(
    userId: string,
    courseId: string,
    dto: ReorderChaptersDto,
  ) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: { chapters: true },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    // Verify all chapters belong to this course
    const chapterIds = new Set(course.chapters.map((c) => c.id));
    for (const id of dto.orderedIds) {
      if (!chapterIds.has(id)) {
        throw new BadRequestException(
          'One or more chapter IDs do not belong to this course',
        );
      }
    }

    // Update orders using transaction
    const updates = dto.orderedIds.map((id, index) =>
      this.prisma.chapter.update({
        where: { id },
        data: { order: index + 1 },
      }),
    );

    await this.prisma.$transaction(updates);

    return {
      success: true,
      data: { message: 'Chapters reordered' },
    };
  }

  async deleteChapter(userId: string, courseId: string, chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { course: true },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }

    if (chapter.courseId !== courseId) {
      throw new BadRequestException('Chapter does not belong to this course');
    }

    if (chapter.course.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    await this.prisma.chapter.delete({
      where: { id: chapterId },
    });

    return {
      success: true,
      data: { message: 'Chapter deleted' },
    };
  }

  // ─── Quiz ───────────────────────────────────────────────────────────────

  async createQuiz(
    userId: string,
    courseId: string,
    dto: CreateQuizDto,
  ) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    // Create quiz with questions and options
    const quiz = await this.prisma.quiz.create({
      data: {
        title: dto.title,
        passingScore: dto.passingScore,
        courseId,
        questions: {
          createMany: {
            data: dto.questions.map((q) => ({
              text: q.text,
              type: q.type,
              order: q.order,
            })),
          },
        },
      },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          include: {
            options: { orderBy: { order: 'asc' } },
          },
        },
      },
    });

    // Create options for each question
    for (let i = 0; i < dto.questions.length; i++) {
      const question = dto.questions[i];
      const createdQuestion = quiz.questions[i];

      await Promise.all(
        question.options.map((opt) =>
          this.prisma.option.create({
            data: {
              questionId: createdQuestion.id,
              text: opt.text,
              isCorrect: opt.isCorrect || false,
              order: opt.order,
            },
          }),
        ),
      );
    }

    const fullQuiz = await this.prisma.quiz.findUnique({
      where: { id: quiz.id },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          include: {
            options: { orderBy: { order: 'asc' } },
          },
        },
      },
    });

    return {
      success: true,
      data: fullQuiz,
    };
  }

  async updateQuiz(
    userId: string,
    courseId: string,
    quizId: string,
    dto: Partial<CreateQuizDto>,
  ) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: { course: true },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    if (quiz.courseId !== courseId) {
      throw new BadRequestException('Quiz does not belong to this course');
    }

    if (quiz.course?.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    const updated = await this.prisma.quiz.update({
      where: { id: quizId },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.passingScore !== undefined && {
          passingScore: dto.passingScore,
        }),
      },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          include: {
            options: { orderBy: { order: 'asc' } },
          },
        },
      },
    });

    return {
      success: true,
      data: updated,
    };
  }

  async deleteQuiz(userId: string, courseId: string, quizId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: { course: true },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    if (quiz.courseId !== courseId) {
      throw new BadRequestException('Quiz does not belong to this course');
    }

    if (quiz.course?.instructorId !== userId) {
      throw new ForbiddenException('You do not own this course');
    }

    await this.prisma.quiz.delete({
      where: { id: quizId },
    });

    return {
      success: true,
      data: { message: 'Quiz deleted' },
    };
  }
}
