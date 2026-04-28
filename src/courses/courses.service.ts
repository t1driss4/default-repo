import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CourseQueryDto } from './dto/course-query.dto';
import { CourseStatus } from '@prisma/client';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async getCourses(query: CourseQueryDto, userId?: string) {
    const { search, category, level, page, limit } = query;
    const skip = (page - 1) * limit;

    const whereClause: any = {
      status: CourseStatus.PUBLIE,
    };

    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { shortDescription: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      whereClause.category = category;
    }

    if (level) {
      whereClause.level = level;
    }

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        where: whereClause,
        skip,
        take: limit,
        include: {
          instructor: { select: { email: true, id: true } },
          reviews: true,
          chapters: { select: { durationMinutes: true } },
          _count: { select: { enrollments: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.course.count({ where: whereClause }),
    ]);

    const coursesWithMeta = await Promise.all(
      courses.map(async (course) => {
        let enrollmentStatus: string | null = null;
        if (userId) {
          const enrollment = await this.prisma.enrollment.findUnique({
            where: {
              userId_courseId: { userId, courseId: course.id },
            },
          });
          enrollmentStatus = enrollment ? 'ENROLLED' : null;
        }

        const avgRating =
          course.reviews.length > 0
            ? course.reviews.reduce((sum, r) => sum + r.rating, 0) /
              course.reviews.length
            : 0;

        const totalMinutes = course.chapters.reduce(
          (sum, c) => sum + c.durationMinutes,
          0,
        );

        return {
          id: course.id,
          title: course.title,
          shortDescription: course.shortDescription,
          category: course.category,
          level: course.level,
          thumbnailUrl: course.thumbnailUrl,
          instructorEmail: course.instructor.email,
          enrollmentCount: course._count.enrollments,
          avgRating,
          totalMinutes,
          enrollmentStatus,
        };
      }),
    );

    return {
      success: true,
      data: coursesWithMeta,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getCourseDetail(courseId: string, userId?: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        instructor: { select: { email: true, id: true } },
        chapters: {
          orderBy: { order: 'asc' },
          include: {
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
        },
        reviews: true,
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
      return { success: false, data: null };
    }

    // Check if published or if user is the instructor
    if (
      course.status !== CourseStatus.PUBLIE &&
      course.instructorId !== userId
    ) {
      return { success: false, data: null };
    }

    let enrollmentStatus: string | null = null;
    if (userId) {
      const enrollment = await this.prisma.enrollment.findUnique({
        where: {
          userId_courseId: { userId, courseId },
        },
      });
      enrollmentStatus = enrollment ? 'ENROLLED' : null;
    }

    const avgRating =
      course.reviews.length > 0
        ? course.reviews.reduce((sum, r) => sum + r.rating, 0) /
          course.reviews.length
        : 0;

    const totalMinutes = course.chapters.reduce(
      (sum, c) => sum + c.durationMinutes,
      0,
    );

    // Remove isCorrect from options for non-instructors or if not quiz being submitted
    const chaptersForResponse = course.chapters.map((chapter) => ({
      ...chapter,
      quiz: chapter.quiz
        ? {
            ...chapter.quiz,
            questions: chapter.quiz.questions.map((q) => ({
              ...q,
              options: q.options.map((opt) => ({
                id: opt.id,
                text: opt.text,
                order: opt.order,
              })),
            })),
          }
        : null,
    }));

    const courseQuizForResponse = course.quiz
      ? {
          ...course.quiz,
          questions: course.quiz.questions.map((q) => ({
            ...q,
            options: q.options.map((opt) => ({
              id: opt.id,
              text: opt.text,
              order: opt.order,
            })),
          })),
        }
      : null;

    return {
      success: true,
      data: {
        id: course.id,
        title: course.title,
        shortDescription: course.shortDescription,
        description: course.description,
        category: course.category,
        level: course.level,
        objectives: course.objectives,
        prerequisites: course.prerequisites,
        thumbnailUrl: course.thumbnailUrl,
        instructorEmail: course.instructor.email,
        avgRating,
        totalMinutes,
        enrollmentStatus,
        chapters: chaptersForResponse,
        quiz: courseQuizForResponse,
        reviews: course.reviews,
      },
    };
  }
}
