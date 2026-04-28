import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CourseStatus, Role } from '@prisma/client';

@Injectable()
export class EnrollmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async enroll(userId: string, courseId: string, userRole: Role) {
    // Verify user is APPRENANT
    if (userRole !== Role.APPRENANT) {
      throw new ForbiddenException('Only learners can enroll in courses');
    }

    // Verify course exists and is published
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.status !== CourseStatus.PUBLIE) {
      throw new ForbiddenException('Course is not published');
    }

    // Upsert enrollment (idempotent)
    const enrollment = await this.prisma.enrollment.upsert({
      where: {
        userId_courseId: { userId, courseId },
      },
      update: {},
      create: {
        userId,
        courseId,
      },
    });

    return {
      success: true,
      data: {
        id: enrollment.id,
        courseId: enrollment.courseId,
        userId: enrollment.userId,
        enrolledAt: enrollment.enrolledAt,
      },
    };
  }
}
