/*
  Warnings:

  - You are about to drop the column `creata_il` on the `attivita` table. All the data in the column will be lost.
  - You are about to drop the column `creata_il` on the `iscrizioni_push` table. All the data in the column will be lost.
  - You are about to drop the column `aggiornata_il` on the `programmazioni` table. All the data in the column will be lost.
  - You are about to drop the column `creata_il` on the `programmazioni` table. All the data in the column will be lost.
  - Added the required column `updated_at` to the `programmazioni` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "attivita_creata_il_idx";

-- AlterTable
ALTER TABLE "attivita" DROP COLUMN "creata_il",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "iscrizioni_push" DROP COLUMN "creata_il",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "programmazioni" DROP COLUMN "aggiornata_il",
DROP COLUMN "creata_il",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE INDEX "attivita_created_at_idx" ON "attivita"("created_at");
