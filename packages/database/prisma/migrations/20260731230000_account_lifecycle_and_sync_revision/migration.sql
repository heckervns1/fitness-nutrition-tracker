-- Luu bang chung dong y va tach revision de 2 mien du lieu k ghi de lan nhau.
CREATE TYPE "ConsentType" AS ENUM ('PRIVACY_NOTICE', 'HEALTH_DISCLAIMER');

CREATE TABLE "user_consents" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "type" "ConsentType" NOT NULL,
  "version" VARCHAR(32) NOT NULL,
  "accepted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_consents_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "user_data_snapshots"
  ADD COLUMN "onboarding_revision" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "fitness_revision" INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX "user_consents_user_id_type_version_key" ON "user_consents"("user_id", "type", "version");
CREATE INDEX "user_consents_user_id_accepted_at_idx" ON "user_consents"("user_id", "accepted_at");
ALTER TABLE "user_consents" ADD CONSTRAINT "user_consents_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
