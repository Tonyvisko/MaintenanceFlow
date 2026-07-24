-- AlterTable
ALTER TABLE "Device" ADD COLUMN     "lastMaintenanceDate" TIMESTAMP(3),
ADD COLUMN     "lifecycleStage" TEXT DEFAULT 'ACTIVE',
ADD COLUMN     "nextMaintenanceDate" TIMESTAMP(3),
ADD COLUMN     "retirementDate" TIMESTAMP(3),
ADD COLUMN     "retirementReason" TEXT;
