ALTER TABLE "Package"
ADD COLUMN "driverId" INTEGER;

CREATE INDEX "Package_driverId_idx"
ON "Package"("driverId");

ALTER TABLE "Package"
ADD CONSTRAINT "Package_driverId_fkey"
FOREIGN KEY ("driverId") REFERENCES "Driver"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
