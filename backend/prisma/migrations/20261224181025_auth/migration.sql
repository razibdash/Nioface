-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('STUDENT', 'GENERAL', 'BUSINESS');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "account_type" "AccountType" NOT NULL DEFAULT 'GENERAL',
ADD COLUMN     "birth_date" DATE,
ADD COLUMN     "campus_verified_at" TIMESTAMPTZ(3),
ADD COLUMN     "password_hash" TEXT;
