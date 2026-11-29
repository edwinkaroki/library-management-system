import { Injectable, NotFoundException } from '@nestjs/common';
import { BookRequestStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookRequestDto } from './dto/create-book-request.dto.js';

@Injectable()
export class BookRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateBookRequestDto) {
    return this.prisma.bookRequest.create({
      data: { userId, title: dto.title.trim(), author: dto.author?.trim() || null, note: dto.note?.trim() || null },
      select: { id: true, title: true, author: true, note: true, status: true, createdAt: true },
    });
  }

  list() {
    return this.prisma.bookRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async updateStatus(id: string, status: BookRequestStatus) {
    const exists = await this.prisma.bookRequest.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException('Book request not found.');
    return this.prisma.bookRequest.update({ where: { id }, data: { status } });
  }
}
