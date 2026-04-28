import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';

@Injectable()
export class QuizService {
  constructor(private readonly prisma: PrismaService) {}

  async getQuiz(quizId: string) {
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

    return {
      success: true,
      data: quiz,
    };
  }

  async submitQuiz(userId: string, quizId: string, dto: SubmitQuizDto) {
    // Get quiz with questions and options (including isCorrect)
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

    // Save quiz attempt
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
