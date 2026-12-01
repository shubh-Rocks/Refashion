ALTER TABLE "users"
  ALTER COLUMN "password" DROP NOT NULL;

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "googleId" TEXT,
  ADD COLUMN IF NOT EXISTS "githubId" TEXT,
  ADD COLUMN IF NOT EXISTS "provider" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "users_googleId_key" ON "users"("googleId");
CREATE UNIQUE INDEX IF NOT EXISTS "users_githubId_key" ON "users"("githubId");
