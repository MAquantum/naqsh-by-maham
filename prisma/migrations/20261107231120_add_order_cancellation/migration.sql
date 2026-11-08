-- CreateEnum
CREATE TYPE "CancellationActor" AS ENUM ('CUSTOMER', 'ADMIN');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "cancellationReason" TEXT,
ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "cancelledBy" "CancellationActor",
ADD COLUMN     "refundRequired" BOOLEAN NOT NULL DEFAULT false;
