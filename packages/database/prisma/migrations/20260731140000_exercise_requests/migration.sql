CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "ExerciseRequestStatus" AS ENUM ('PENDING', 'REVIEWING', 'NEEDS_INFO', 'APPROVED', 'REJECTED');

ALTER TABLE "users" ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'USER';

CREATE TABLE "exercise_requests" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "exercise_name" VARCHAR(120) NOT NULL,
  "machine_name" VARCHAR(120),
  "video_url" VARCHAR(2048),
  "notes" VARCHAR(2000),
  "photo_storage_key" VARCHAR(255),
  "photo_mime_type" VARCHAR(50),
  "photo_width" INTEGER,
  "photo_height" INTEGER,
  "status" "ExerciseRequestStatus" NOT NULL DEFAULT 'PENDING',
  "admin_notes" VARCHAR(2000),
  "reviewed_by_id" UUID,
  "submitted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL,
  "reviewed_at" TIMESTAMPTZ(3),
  CONSTRAINT "exercise_requests_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "exercise_requests_status_submitted_at_idx" ON "exercise_requests"("status", "submitted_at");
CREATE INDEX "exercise_requests_user_id_submitted_at_idx" ON "exercise_requests"("user_id", "submitted_at");

ALTER TABLE "exercise_requests"
  ADD CONSTRAINT "exercise_requests_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "exercise_requests"
  ADD CONSTRAINT "exercise_requests_reviewed_by_id_fkey"
  FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
