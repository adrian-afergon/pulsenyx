-- CreateEnum (recreate with new value)
CREATE TYPE "PlaceStatus_new" AS ENUM ('ACTIVE', 'INACTIVE', 'WARNING', 'OBTAINING_METRICS', 'PROJECT_CREATION_FAILED');

-- AlterTable with type conversion
ALTER TABLE "Place" 
  ALTER COLUMN "status" DROP DEFAULT,
  ALTER COLUMN "status" TYPE "PlaceStatus_new" 
  USING CASE 
    WHEN status::text = 'ANALYSIS_FAILED' THEN 'PROJECT_CREATION_FAILED'::"PlaceStatus_new"
    ELSE status::text::"PlaceStatus_new"
  END,
  ALTER COLUMN "status" SET DEFAULT 'ACTIVE'::"PlaceStatus_new";

-- DropEnum
DROP TYPE "PlaceStatus";

-- RenameEnum
ALTER TYPE "PlaceStatus_new" RENAME TO "PlaceStatus";

