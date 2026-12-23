-- Conserve la version du texte accepté afin que le consentement IA soit
-- démontrable et que toute modification future puisse demander un nouvel accord.
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "aiConsentVersion" TEXT;
