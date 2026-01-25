/*
  Warnings:

  - The `status` column on the `Place` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "PlaceStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'WARNING', 'OBTAINING_METRICS');

-- AlterTable
ALTER TABLE "Place" ADD COLUMN     "metricsData" TEXT,
DROP COLUMN "status",
ADD COLUMN     "status" "PlaceStatus" NOT NULL DEFAULT 'ACTIVE';
