ALTER TABLE "conversations"
ADD COLUMN "itemId" TEXT;

ALTER TABLE "conversation_participants"
ADD COLUMN "lastReadAt" TIMESTAMP(3);

CREATE INDEX "conversations_itemId_idx" ON "conversations"("itemId");

ALTER TABLE "conversations"
ADD CONSTRAINT "conversations_itemId_fkey"
FOREIGN KEY ("itemId") REFERENCES "items"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
