import { IsString, IsBoolean, IsUUID } from 'class-validator';

export class UpdateProgressDto {
  @IsString()
  @IsUUID()
  chapterId: string;

  @IsBoolean()
  completed: boolean;
}
