import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { FormateurService } from './formateur.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CreateChapterDto } from './dto/create-chapter.dto';
import { UpdateChapterDto } from './dto/update-chapter.dto';
import { ReorderChaptersDto } from './dto/reorder-chapters.dto';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Role } from '@prisma/client';

@Controller('formateur')
@UseGuards(JwtGuard, RolesGuard)
@Roles(Role.FORMATEUR)
export class FormateurController {
  constructor(private readonly formateurService: FormateurService) {}

  // ─── Courses ────────────────────────────────────────────────────────────

  @Post('courses')
  async createCourse(
    @GetUser('id') userId: string,
    @Body() dto: CreateCourseDto,
  ) {
    return this.formateurService.createCourse(userId, dto);
  }

  @Get('courses/:courseId')
  async getCourse(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
  ) {
    return this.formateurService.getCourse(userId, courseId);
  }

  @Put('courses/:courseId')
  async updateCourse(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Body() dto: UpdateCourseDto,
  ) {
    return this.formateurService.updateCourse(userId, courseId, dto);
  }

  @Post('courses/:courseId/publish')
  async publishCourse(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
  ) {
    return this.formateurService.publishCourse(userId, courseId);
  }

  @Delete('courses/:courseId')
  async deleteCourse(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
  ) {
    return this.formateurService.deleteCourse(userId, courseId);
  }

  // ─── Chapters ───────────────────────────────────────────────────────────

  @Post('courses/:courseId/chapters')
  async createChapter(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Body() dto: CreateChapterDto,
  ) {
    return this.formateurService.createChapter(userId, courseId, dto);
  }

  @Put('courses/:courseId/chapters/:chapterId')
  async updateChapter(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Param('chapterId') chapterId: string,
    @Body() dto: UpdateChapterDto,
  ) {
    return this.formateurService.updateChapter(
      userId,
      courseId,
      chapterId,
      dto,
    );
  }

  @Post('courses/:courseId/chapters/reorder')
  async reorderChapters(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Body() dto: ReorderChaptersDto,
  ) {
    return this.formateurService.reorderChapters(userId, courseId, dto);
  }

  @Delete('courses/:courseId/chapters/:chapterId')
  async deleteChapter(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Param('chapterId') chapterId: string,
  ) {
    return this.formateurService.deleteChapter(userId, courseId, chapterId);
  }

  // ─── Quiz ───────────────────────────────────────────────────────────────

  @Post('courses/:courseId/quiz')
  async createQuiz(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Body() dto: CreateQuizDto,
  ) {
    return this.formateurService.createQuiz(userId, courseId, dto);
  }

  @Put('courses/:courseId/quiz/:quizId')
  async updateQuiz(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Param('quizId') quizId: string,
    @Body() dto: Partial<CreateQuizDto>,
  ) {
    return this.formateurService.updateQuiz(userId, courseId, quizId, dto);
  }

  @Delete('courses/:courseId/quiz/:quizId')
  async deleteQuiz(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Param('quizId') quizId: string,
  ) {
    return this.formateurService.deleteQuiz(userId, courseId, quizId);
  }
}
