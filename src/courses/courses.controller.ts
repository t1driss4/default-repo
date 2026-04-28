import { Controller, Get, Param, Query } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CourseQueryDto } from './dto/course-query.dto';
import { GetUser } from '../auth/decorators/get-user.decorator';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  async getCourses(@Query() query: CourseQueryDto) {
    return this.coursesService.getCourses(query);
  }

  @Get(':id')
  async getCourseDetail(
    @Param('id') courseId: string,
    @GetUser('id') userId?: string,
  ) {
    return this.coursesService.getCourseDetail(courseId, userId);
  }
}
