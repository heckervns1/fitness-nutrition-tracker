CREATE TABLE "barcode_product_cache" (
    "barcode" VARCHAR(32) NOT NULL,
    "payload" JSONB NOT NULL,
    "source" VARCHAR(64) NOT NULL,
    "fetched_at" TIMESTAMPTZ(3) NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "barcode_product_cache_pkey" PRIMARY KEY ("barcode")
);

CREATE INDEX "barcode_product_cache_expires_at_idx" ON "barcode_product_cache"("expires_at");
