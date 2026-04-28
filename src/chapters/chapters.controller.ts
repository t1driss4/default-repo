import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ChaptersService } from './chapters.service';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@Controller('courses/:courseId/chapters')
@UseGuards(JwtGuard)
export class ChaptersController {
  constructor(private readonly chaptersService: ChaptersService) {}

  @Get(':chapterId')
  async getChapter(
    @GetUser('id') userId: string,
    @Param('courseId') courseId: string,
    @Param('chapterId') chapterId: string,
  ) {
    return this.chaptersService.getChapter(userId, courseId, chapterId);
  }
}
