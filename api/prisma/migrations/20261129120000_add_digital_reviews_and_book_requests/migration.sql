CREATE TYPE "BookRequestStatus" AS ENUM ('PENDING', 'CONSIDERING', 'ADDED', 'DECLINED');

CREATE TABLE "DigitalReview" (
    "id" TEXT NOT NULL,
    "bookSlug" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "DigitalReview_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "BookRequest" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "author" TEXT,
    "note" TEXT,
    "status" "BookRequestStatus" NOT NULL DEFAULT 'PENDING',
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BookRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DigitalReview_bookSlug_userId_key" ON "DigitalReview"("bookSlug", "userId");
CREATE INDEX "DigitalReview_bookSlug_createdAt_idx" ON "DigitalReview"("bookSlug", "createdAt");
CREATE INDEX "BookRequest_status_createdAt_idx" ON "BookRequest"("status", "createdAt");
CREATE INDEX "BookRequest_userId_createdAt_idx" ON "BookRequest"("userId", "createdAt");
ALTER TABLE "DigitalReview" ADD CONSTRAINT "DigitalReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BookRequest" ADD CONSTRAINT "BookRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
