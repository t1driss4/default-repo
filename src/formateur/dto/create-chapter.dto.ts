import { IsString, IsInt, IsEnum, Min } from 'class-validator';
import { ChapterType } from '@prisma/client';

export class CreateChapterDto {
  @IsString()
  title: string;

  @IsEnum(ChapterType)
  type: ChapterType;

  @IsString()
  content: string;

  @IsInt()
  @Min(0)
  durationMinutes: number;
}
