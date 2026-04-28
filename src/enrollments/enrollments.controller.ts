import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Role } from '@prisma/client';

@Controller('enrollments')
@UseGuards(JwtGuard, RolesGuard)
@Roles(Role.APPRENANT)
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  async enroll(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: Role,
    @Body() dto: CreateEnrollmentDto,
  ) {
    return this.enrollmentsService.enroll(userId, dto.courseId, userRole);
  }
}
