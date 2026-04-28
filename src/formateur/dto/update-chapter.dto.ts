import { IsString, IsInt, IsEnum, Min, IsOptional } from 'class-validator';
import { ChapterType } from '@prisma/client';

export class UpdateChapterDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsEnum(ChapterType)
  type?: ChapterType;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  durationMinutes?: number;
}
