CREATE TYPE "NotificationKind" AS ENUM ('APPLICATION', 'OFFER_ALERT', 'ACTIVITY', 'FORMATION', 'SYSTEM');
CREATE TYPE "CvDocumentStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

CREATE TABLE "FavoriteOffer" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "offerId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FavoriteOffer_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "FavoriteOffer_userId_offerId_key" ON "FavoriteOffer"("userId", "offerId");
CREATE INDEX "FavoriteOffer_userId_createdAt_idx" ON "FavoriteOffer"("userId", "createdAt");
ALTER TABLE "FavoriteOffer" ADD CONSTRAINT "FavoriteOffer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FavoriteOffer" ADD CONSTRAINT "FavoriteOffer_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "Offer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "OfferAlert" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "query" TEXT,
  "city" TEXT,
  "type" "OfferType",
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "OfferAlert_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "OfferAlert_userId_active_idx" ON "OfferAlert"("userId", "active");
ALTER TABLE "OfferAlert" ADD CONSTRAINT "OfferAlert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Notification" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "kind" "NotificationKind" NOT NULL,
  "title" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "href" TEXT,
  "readAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Notification_userId_readAt_createdAt_idx" ON "Notification"("userId", "readAt", "createdAt");
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "CvDocument" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "filename" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "status" "CvDocumentStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CvDocument_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CvDocument_storageKey_key" ON "CvDocument"("storageKey");
CREATE INDEX "CvDocument_userId_status_createdAt_idx" ON "CvDocument"("userId", "status", "createdAt");
ALTER TABLE "CvDocument" ADD CONSTRAINT "CvDocument_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
