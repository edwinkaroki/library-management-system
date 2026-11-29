import { Module } from '@nestjs/common';
import { DigitalLibraryController } from './digital-library.controller.js';
import { BookRequestsController } from './book-requests.controller.js';
import { DigitalReviewsService } from './digital-reviews.service.js';
import { BookRequestsService } from './book-requests.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [DigitalLibraryController, BookRequestsController],
  providers: [DigitalReviewsService, BookRequestsService],
})
export class DigitalLibraryModule {}
