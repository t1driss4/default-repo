import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async createReview(userId: string, dto: CreateReviewDto) {
    // Verify course exists
    const course = await this.prisma.course.findUnique({
      where: { id: dto.courseId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Upsert review
    const review = await this.prisma.review.upsert({
      where: {
        userId_courseId: { userId, courseId: dto.courseId },
      },
      update: {
        rating: dto.rating,
        comment: dto.comment,
      },
      create: {
        userId,
        courseId: dto.courseId,
        rating: dto.rating,
        comment: dto.comment,
      },
    });

    return {
      success: true,
      data: {
        id: review.id,
        courseId: review.courseId,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
      },
    };
  }
}
