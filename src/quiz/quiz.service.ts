import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';

@Injectable()
export class QuizService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveQuizCourseId(quiz: {
    courseId: string | null;
    chapterId: string | null;
  }): Promise<string | null> {
    if (quiz.courseId) return quiz.courseId;
    if (quiz.chapterId) {
      const chapter = await this.prisma.chapter.findUnique({
        where: { id: quiz.chapterId },
        select: { courseId: true },
      });
      return chapter?.courseId ?? null;
    }
    return null;
  }

  async getQuiz(userId: string, quizId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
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
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const courseId = await this.resolveQuizCourseId(quiz);
    if (!courseId) {
      throw new ForbiddenException('Quiz is not associated with a course');
    }

    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (!enrollment) {
      throw new ForbiddenException('You must be enrolled to access this quiz');
    }

    return {
      success: true,
      data: quiz,
    };
  }

  async submitQuiz(userId: string, quizId: string, dto: SubmitQuizDto) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          include: {
            options: true,
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const courseId = await this.resolveQuizCourseId(quiz);
    if (!courseId) {
      throw new ForbiddenException('Quiz is not associated with a course');
    }

    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (!enrollment) {
      throw new ForbiddenException('You must be enrolled to submit this quiz');
    }

    // Build a map of questionId -> correct options
    const correctAnswersMap = new Map<string, Set<string>>();
    for (const question of quiz.questions) {
      const correctIds = new Set(
        question.options
          .filter((opt) => opt.isCorrect)
          .map((opt) => opt.id),
      );
      correctAnswersMap.set(question.id, correctIds);
    }

    // Score the answers
    let correctCount = 0;
    const correctAnswers: string[] = [];

    for (const answer of dto.answers) {
      const expectedCorrect = correctAnswersMap.get(answer.questionId);
      if (!expectedCorrect) {
        throw new BadRequestException(
          `Question ${answer.questionId} not found in quiz`,
        );
      }

      const submittedSet = new Set(answer.selectedOptionIds);
      const isCorrect =
        submittedSet.size === expectedCorrect.size &&
        [...submittedSet].every((id) => expectedCorrect.has(id));

      if (isCorrect) {
        correctCount++;
        correctAnswers.push(answer.questionId);
      }
    }

    const score = Math.round(
      (correctCount / quiz.questions.length) * 100,
    );
    const passed = score >= quiz.passingScore;

    const attempt = await this.prisma.quizAttempt.create({
      data: {
        userId,
        quizId,
        score,
        passed,
        answers: JSON.stringify(dto.answers),
      },
    });

    return {
      success: true,
      data: {
        id: attempt.id,
        score,
        passed,
        correctAnswers,
      },
    };
  }
}
