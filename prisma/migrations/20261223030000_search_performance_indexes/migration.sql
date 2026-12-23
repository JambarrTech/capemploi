-- Recherche partielle ILIKE sur les offres et les entreprises.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX "Offer_title_trgm_idx" ON "Offer" USING GIN ("title" gin_trgm_ops);
CREATE INDEX "Offer_city_trgm_idx" ON "Offer" USING GIN ("city" gin_trgm_ops);
CREATE INDEX "Company_name_trgm_idx" ON "Company" USING GIN ("name" gin_trgm_ops);
