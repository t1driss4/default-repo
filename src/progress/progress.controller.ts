import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';

@Controller('progress')
@UseGuards(JwtGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post()
  async updateProgress(
    @GetUser('id') userId: string,
    @Body() dto: UpdateProgressDto,
  ) {
    return this.progressService.updateProgress(userId, dto.chapterId, dto.completed);
  }
}
