-- CreateEnum (safe if it already exists)
DO $$
BEGIN
    CREATE TYPE "PackageStatus" AS ENUM (
        'PENDING',
        'DELIVERY',
        'RECEIVED'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- Drop profile only if it still exists
ALTER TABLE "Driver"
DROP COLUMN IF EXISTS "profile";

-- Create Package table
CREATE TABLE "Package" (
    "id" SERIAL NOT NULL,
    "trackingId" TEXT NOT NULL,
    "packageType" TEXT NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "status" "PackageStatus" NOT NULL DEFAULT 'PENDING',
    "senderId" INTEGER NOT NULL,
    "receiverId" INTEGER NOT NULL,
    "qrToken" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Package_pkey" PRIMARY KEY ("id")
);

-- Package indexes
CREATE UNIQUE INDEX "Package_trackingId_key"
ON "Package"("trackingId");

CREATE UNIQUE INDEX "Package_qrToken_key"
ON "Package"("qrToken");

-- Package foreign keys
ALTER TABLE "Package"
ADD CONSTRAINT "Package_senderId_fkey"
FOREIGN KEY ("senderId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Package"
ADD CONSTRAINT "Package_receiverId_fkey"
FOREIGN KEY ("receiverId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;