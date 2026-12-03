-- AlterTable
ALTER TABLE "companies" ADD COLUMN     "business_id" UUID;

-- AlterTable
ALTER TABLE "contacts" ADD COLUMN     "business_id" UUID;

-- AlterTable
ALTER TABLE "deals" ADD COLUMN     "business_id" UUID;

-- AlterTable
ALTER TABLE "pipelines" ADD COLUMN     "business_id" UUID;

-- CreateTable
CREATE TABLE "businesses" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "org_id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "platform" VARCHAR(50) NOT NULL DEFAULT 'primary',
    "webhook_url" VARCHAR(255),
    "api_key" VARCHAR(120),
    "webhook_secret" VARCHAR(120),
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "businesses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "businesses_api_key_key" ON "businesses"("api_key");

-- CreateIndex
CREATE INDEX "businesses_org_id_idx" ON "businesses"("org_id");

-- CreateIndex
CREATE INDEX "companies_org_id_business_id_idx" ON "companies"("org_id", "business_id");

-- CreateIndex
CREATE INDEX "contacts_org_id_business_id_idx" ON "contacts"("org_id", "business_id");

-- CreateIndex
CREATE INDEX "deals_org_id_business_id_idx" ON "deals"("org_id", "business_id");

-- CreateIndex
CREATE INDEX "pipelines_org_id_business_id_idx" ON "pipelines"("org_id", "business_id");

-- AddForeignKey
ALTER TABLE "companies" ADD CONSTRAINT "companies_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pipelines" ADD CONSTRAINT "pipelines_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deals" ADD CONSTRAINT "deals_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
