-- Additive only: no Product rows are copied, updated, or deleted.
CREATE TYPE "WholesaleSaleUnit" AS ENUM ('UNIT', 'BUNCH', 'PACK', 'BOX');

CREATE TABLE "WholesaleProduct" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "price" DECIMAL(10,2),
    "minimumOrderQuantity" INTEGER NOT NULL DEFAULT 1,
    "packageQuantity" INTEGER NOT NULL DEFAULT 1,
    "saleUnit" "WholesaleSaleUnit" NOT NULL DEFAULT 'UNIT',
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WholesaleProduct_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "WholesaleProduct_price_nonnegative" CHECK ("price" IS NULL OR "price" >= 0),
    CONSTRAINT "WholesaleProduct_minimum_order_positive" CHECK ("minimumOrderQuantity" > 0),
    CONSTRAINT "WholesaleProduct_package_quantity_positive" CHECK ("packageQuantity" > 0)
);

CREATE UNIQUE INDEX "WholesaleProduct_productId_key" ON "WholesaleProduct"("productId");
CREATE INDEX "WholesaleProduct_isActive_idx" ON "WholesaleProduct"("isActive");

ALTER TABLE "WholesaleProduct"
ADD CONSTRAINT "WholesaleProduct_productId_fkey"
FOREIGN KEY ("productId") REFERENCES "Product"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
