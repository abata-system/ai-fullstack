-- CreateEnum
CREATE TYPE "PeranChat" AS ENUM ('user', 'assistant');

-- CreateTable
CREATE TABLE "percakapan_chat" (
    "id_percakapan" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "judul" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "percakapan_chat_pkey" PRIMARY KEY ("id_percakapan")
);

-- CreateTable
CREATE TABLE "pesan_chat" (
    "id_pesan_chat" TEXT NOT NULL,
    "id_percakapan" TEXT NOT NULL,
    "peran" "PeranChat" NOT NULL,
    "isi" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pesan_chat_pkey" PRIMARY KEY ("id_pesan_chat")
);

-- CreateIndex
CREATE INDEX "percakapan_chat_session_id_idx" ON "percakapan_chat"("session_id");

-- CreateIndex
CREATE INDEX "pesan_chat_id_percakapan_created_at_idx" ON "pesan_chat"("id_percakapan", "created_at");

-- AddForeignKey
ALTER TABLE "pesan_chat" ADD CONSTRAINT "pesan_chat_id_percakapan_fkey" FOREIGN KEY ("id_percakapan") REFERENCES "percakapan_chat"("id_percakapan") ON DELETE CASCADE ON UPDATE CASCADE;
