import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateBookRequestDto {
  @IsString()
  @MinLength(2)
  @MaxLength(180)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(140)
  author?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
