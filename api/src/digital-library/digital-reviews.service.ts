import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { DIGITAL_BOOK_SLUGS } from './digital-book-slugs.js';
import { CreateDigitalReviewDto } from './dto/create-digital-review.dto.js';

@Injectable()
export class DigitalReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  private ensureBook(slug: string) {
    if (!DIGITAL_BOOK_SLUGS.has(slug)) throw new NotFoundException('Book not found.');
  }

  async summaries(slugs: string[]) {
    const validSlugs = slugs.filter((slug) => DIGITAL_BOOK_SLUGS.has(slug));
    const groups = await this.prisma.digitalReview.groupBy({
      by: ['bookSlug'], where: { bookSlug: { in: validSlugs } },
      _avg: { rating: true }, _count: { _all: true },
    });
    return validSlugs.map((bookSlug) => {
      const group = groups.find((item) => item.bookSlug === bookSlug);
      return { bookSlug, averageRating: group?._avg.rating ?? null, reviewCount: group?._count._all ?? 0 };
    });
  }

  async forBook(slug: string) {
    this.ensureBook(slug);
    const reviews = await this.prisma.digitalReview.findMany({
      where: { bookSlug: slug }, orderBy: { createdAt: 'desc' },
      select: { id: true, rating: true, comment: true, createdAt: true, updatedAt: true, user: { select: { id: true, name: true } } },
    });
    const averageRating = reviews.length ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length : null;
    return { averageRating, reviewCount: reviews.length, reviews };
  }

  async save(slug: string, userId: string, dto: CreateDigitalReviewDto) {
    this.ensureBook(slug);
    const existing = await this.prisma.digitalReview.findUnique({ where: { bookSlug_userId: { bookSlug: slug, userId } } });
    const comment = dto.comment?.trim() || null;
    return this.prisma.digitalReview.upsert({
      where: { bookSlug_userId: { bookSlug: slug, userId } },
      create: { bookSlug: slug, userId, rating: dto.rating, comment },
      update: { rating: dto.rating, comment },
      select: { id: true, rating: true, comment: true, createdAt: true, updatedAt: true },
    }).then((saved) => ({ ...saved, updated: Boolean(existing) }));
  }
}
