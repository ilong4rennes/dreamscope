import { IsString, IsArray, IsOptional, MinLength } from 'class-validator';

export class CreateDreamDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsString()
  @MinLength(1)
  content: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
