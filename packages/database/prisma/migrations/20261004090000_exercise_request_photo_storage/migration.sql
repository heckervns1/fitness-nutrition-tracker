-- CreateTable
CREATE TABLE "exercise_request_photos" (
    "storage_key" VARCHAR(255) NOT NULL,
    "data" BYTEA NOT NULL,
    "mime_type" VARCHAR(50) NOT NULL,
    "byte_size" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exercise_request_photos_pkey" PRIMARY KEY ("storage_key")
);
