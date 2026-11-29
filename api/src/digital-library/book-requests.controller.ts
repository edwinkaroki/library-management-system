import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CreateBookRequestDto } from './dto/create-book-request.dto.js';
import { UpdateBookRequestDto } from './dto/update-book-request.dto.js';
import { BookRequestsService } from './book-requests.service.js';

@Controller('book-requests')
export class BookRequestsController {
  constructor(private readonly requests: BookRequestsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Req() request: Request & { user: { id: string } }, @Body() dto: CreateBookRequestDto) {
    return this.requests.create(request.user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @Get()
  list() {
    return this.requests.list();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateBookRequestDto) {
    return this.requests.updateStatus(id, dto.status);
  }
}
