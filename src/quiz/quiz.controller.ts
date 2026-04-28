import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { QuizService } from './quiz.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@Controller('quizzes')
@UseGuards(JwtGuard)
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get(':id')
  async getQuiz(
    @GetUser('id') userId: string,
    @Param('id') quizId: string,
  ) {
    return this.quizService.getQuiz(userId, quizId);
  }

  @Post(':id/submit')
  async submitQuiz(
    @GetUser('id') userId: string,
    @Param('id') quizId: string,
    @Body() dto: SubmitQuizDto,
  ) {
    return this.quizService.submitQuiz(userId, quizId, dto);
  }
}
