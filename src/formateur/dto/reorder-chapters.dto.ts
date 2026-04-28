import { IsArray, IsString, IsUUID } from 'class-validator';

export class ReorderChaptersDto {
  @IsArray()
  @IsString({ each: true })
  @IsUUID('all', { each: true })
  orderedIds: string[];
}
