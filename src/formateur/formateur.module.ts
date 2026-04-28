import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { FormateurService } from './formateur.service';
import { FormateurController } from './formateur.controller';

@Module({
  imports: [PrismaModule],
  controllers: [FormateurController],
  providers: [FormateurService],
  exports: [FormateurService],
})
export class FormateurModule {}
