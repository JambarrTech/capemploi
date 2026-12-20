-- CreateTable
CREATE TABLE "CvDiagnostic" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "targetJob" TEXT NOT NULL,
    "overallScore" INTEGER NOT NULL,
    "structureScore" INTEGER NOT NULL,
    "clarityScore" INTEGER NOT NULL,
    "relevanceScore" INTEGER NOT NULL,
    "keywordsScore" INTEGER NOT NULL,
    "writingScore" INTEGER NOT NULL,
    "potentialScore" INTEGER NOT NULL,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CvDiagnostic_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CvDiagnostic_userId_createdAt_idx" ON "CvDiagnostic"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "CvDiagnostic" ADD CONSTRAINT "CvDiagnostic_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
