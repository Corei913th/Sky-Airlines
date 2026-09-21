-- Emails are stored trimmed and lower-case (User.normalizeEmail). The database enforces it, so the
-- unique index on "email" also guarantees uniqueness regardless of case. Prisma ignores CHECK constraints.
-- The UPDATE fails loudly if two existing emails differ only by case: resolve those by hand first.
UPDATE "User" SET "email" = lower("email");
ALTER TABLE "User" ADD CONSTRAINT "User_email_lowercase" CHECK ("email" = lower("email"));
