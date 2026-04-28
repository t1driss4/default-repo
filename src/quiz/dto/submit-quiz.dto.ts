import { IsArray, IsString, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class QuizAnswer {
  @IsString()
  @IsUUID()
  questionId: string;

  @IsArray()
  @IsString({ each: true })
  @IsUUID('all', { each: true })
  selectedOptionIds: string[];
}

export class SubmitQuizDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizAnswer)
  answers: QuizAnswer[];
}
