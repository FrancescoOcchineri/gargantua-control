-- AlterTable
ALTER TABLE "programmazioni" ALTER COLUMN "giorni" SET DEFAULT ARRAY[]::TEXT[];

-- Le righe salvate prima del valore predefinito: NULL diventa "tutti i giorni".
UPDATE "programmazioni" SET "giorni" = '{}' WHERE "giorni" IS NULL;
