-- CreateTable
CREATE TABLE "utenti" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "ruolo" TEXT NOT NULL DEFAULT 'utente',
    "attivo" SMALLINT NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "utenti_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "messaggi" (
    "id" SERIAL NOT NULL,
    "utente_id" INTEGER NOT NULL,
    "autore" TEXT NOT NULL,
    "testo" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "messaggi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scene" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "icona" TEXT,
    "descrizione" TEXT,
    "creata_da_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scene_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "impostazioni_luce" (
    "id" SERIAL NOT NULL,
    "scena_id" INTEGER NOT NULL,
    "entity_id" TEXT NOT NULL,
    "accesa" SMALLINT NOT NULL,
    "colore" TEXT,
    "kelvin" INTEGER,
    "luminosita" INTEGER,

    CONSTRAINT "impostazioni_luce_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "programmazioni" (
    "id" SERIAL NOT NULL,
    "scena_id" INTEGER NOT NULL,
    "orario" TEXT NOT NULL,
    "giorni" TEXT[],
    "attiva" SMALLINT NOT NULL DEFAULT 1,
    "ultima_esecuzione" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "programmazioni_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attivita" (
    "id" SERIAL NOT NULL,
    "origine" TEXT NOT NULL,
    "descrizione" TEXT NOT NULL,
    "entity_id" TEXT,
    "esito" TEXT NOT NULL DEFAULT 'ok',
    "utente_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attivita_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "iscrizioni_push" (
    "id" SERIAL NOT NULL,
    "utente_id" INTEGER NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "iscrizioni_push_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utenti_username_key" ON "utenti"("username");

-- CreateIndex
CREATE INDEX "messaggi_utente_id_created_at_idx" ON "messaggi"("utente_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "scene_nome_key" ON "scene"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "impostazioni_luce_scena_id_entity_id_key" ON "impostazioni_luce"("scena_id", "entity_id");

-- CreateIndex
CREATE INDEX "attivita_created_at_idx" ON "attivita"("created_at");

-- CreateIndex
CREATE INDEX "attivita_origine_idx" ON "attivita"("origine");

-- CreateIndex
CREATE UNIQUE INDEX "iscrizioni_push_endpoint_key" ON "iscrizioni_push"("endpoint");

-- AddForeignKey
ALTER TABLE "messaggi" ADD CONSTRAINT "messaggi_utente_id_fkey" FOREIGN KEY ("utente_id") REFERENCES "utenti"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scene" ADD CONSTRAINT "scene_creata_da_id_fkey" FOREIGN KEY ("creata_da_id") REFERENCES "utenti"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "impostazioni_luce" ADD CONSTRAINT "impostazioni_luce_scena_id_fkey" FOREIGN KEY ("scena_id") REFERENCES "scene"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programmazioni" ADD CONSTRAINT "programmazioni_scena_id_fkey" FOREIGN KEY ("scena_id") REFERENCES "scene"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attivita" ADD CONSTRAINT "attivita_utente_id_fkey" FOREIGN KEY ("utente_id") REFERENCES "utenti"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "iscrizioni_push" ADD CONSTRAINT "iscrizioni_push_utente_id_fkey" FOREIGN KEY ("utente_id") REFERENCES "utenti"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Colonne si/no salvate come numeri: 1 = vero, 0 = falso. Prisma non sa
-- esprimere questi vincoli nello schema, quindi sono scritti qui a mano:
-- il database rifiuta qualunque altro valore.
ALTER TABLE "utenti" ADD CONSTRAINT "utenti_attivo_check" CHECK ("attivo" IN (0, 1));
ALTER TABLE "impostazioni_luce" ADD CONSTRAINT "impostazioni_luce_accesa_check" CHECK ("accesa" IN (0, 1));
ALTER TABLE "programmazioni" ADD CONSTRAINT "programmazioni_attiva_check" CHECK ("attiva" IN (0, 1));
