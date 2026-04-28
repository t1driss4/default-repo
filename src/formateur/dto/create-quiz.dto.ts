import {
  IsString,
  IsInt,
  IsArray,
  ValidateNested,
  IsEnum,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { QuestionType } from '@prisma/client';

class QuizOptionDto {
  @IsString()
  text: string;

  @IsInt()
  order: number;

  // Note: isCorrect is handled by the service
  isCorrect?: boolean;
}

class QuizQuestionDto {
  @IsString()
  text: string;

  @IsEnum(QuestionType)
  type: QuestionType;

  @IsInt()
  order: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizOptionDto)
  options: QuizOptionDto[];
}

export class CreateQuizDto {
  @IsString()
  title: string;

  @IsInt()
  @Min(0)
  @Max(100)
  passingScore: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizQuestionDto)
  questions: QuizQuestionDto[];
}
