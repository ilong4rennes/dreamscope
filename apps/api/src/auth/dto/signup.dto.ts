import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';
import { Plan } from '@prisma/client';

export class SignupDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsEnum(Plan)
  plan?: Plan;
}
