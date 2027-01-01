CREATE TABLE "wishlist_items" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wishlist_items_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "wishlist_items_userId_itemId_key"
ON "wishlist_items"("userId", "itemId");

CREATE INDEX "wishlist_items_userId_createdAt_idx"
ON "wishlist_items"("userId", "createdAt");

CREATE INDEX "wishlist_items_itemId_idx"
ON "wishlist_items"("itemId");

ALTER TABLE "wishlist_items"
ADD CONSTRAINT "wishlist_items_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "wishlist_items"
ADD CONSTRAINT "wishlist_items_itemId_fkey"
FOREIGN KEY ("itemId") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
