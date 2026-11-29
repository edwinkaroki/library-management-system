import { IsEnum } from 'class-validator';
import { BookRequestStatus } from '@prisma/client';

export class UpdateBookRequestDto {
  @IsEnum(BookRequestStatus)
  status!: BookRequestStatus;
}
