ALTER TABLE "User"
  ADD COLUMN "schoolName" TEXT,
  ADD COLUMN "studyLevel" TEXT,
  ADD COLUMN "studyField" TEXT,
  ADD COLUMN "graduationYear" INTEGER;

CREATE INDEX "User_studyField_idx" ON "User"("studyField");
