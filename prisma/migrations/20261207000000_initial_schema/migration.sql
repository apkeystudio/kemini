-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('Member', 'Admin');

-- CreateEnum
CREATE TYPE "MembershipStatus" AS ENUM ('Active', 'Deactive');

-- CreateTable
CREATE TABLE "user" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "full_name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "create_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_session" (
    "id" SERIAL NOT NULL,
    "user_uuid" UUID NOT NULL,
    "token_hash" VARCHAR(64) NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "create_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_token" (
    "id" SERIAL NOT NULL,
    "user_uuid" UUID NOT NULL,
    "token_hash" VARCHAR(64) NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "used_at" TIMESTAMPTZ(6),
    "create_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_token_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_role" (
    "id" SERIAL NOT NULL,
    "user_uuid" UUID NOT NULL,
    "role" "Role" NOT NULL,
    "create_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "user_role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_profile" (
    "id" SERIAL NOT NULL,
    "user_uuid" UUID NOT NULL,
    "role" "Role" NOT NULL,
    "profile_picture_url" TEXT,
    "api_key" TEXT,
    "create_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "user_profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_website" (
    "id" SERIAL NOT NULL,
    "site_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "instagram_url" TEXT,
    "facebook_url" TEXT,
    "telegram_url" TEXT,
    "whatsapp_contact" TEXT,
    "imagekit_url" TEXT,
    "imagekit_public" TEXT,
    "imagekit_private" TEXT,
    "tripay_merchant" TEXT,
    "tripay_api_key" TEXT,
    "tripay_private_key" TEXT,
    "cryptomu_merchant" TEXT,
    "cryptomus_payment" TEXT,
    "cryptomu_payout" TEXT,
    "create_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "settings_website_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "duration" INTEGER NOT NULL,
    "limit_chat_daily" INTEGER NOT NULL,
    "limit_video_daily" INTEGER NOT NULL,
    "limit_code_daily" INTEGER NOT NULL,
    "limit_image_daily" INTEGER NOT NULL,
    "token_monthly" BIGINT NOT NULL,
    "price_idr" DECIMAL(14,2) NOT NULL,
    "price_usd" DECIMAL(14,2) NOT NULL,
    "create_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "history_membership" (
    "id" SERIAL NOT NULL,
    "user_uuid" UUID NOT NULL,
    "id_plan" INTEGER NOT NULL,
    "payment_status" TEXT NOT NULL,
    "detail_transaction" JSONB NOT NULL,
    "create_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "history_membership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_membership" (
    "id" SERIAL NOT NULL,
    "user_uuid" UUID NOT NULL,
    "id_plan" INTEGER NOT NULL,
    "status" "MembershipStatus" NOT NULL,
    "create_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "user_membership_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_uuid_key" ON "user"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "user_username_key" ON "user"("username");

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "auth_session_token_hash_key" ON "auth_session"("token_hash");

-- CreateIndex
CREATE INDEX "auth_session_user_uuid_idx" ON "auth_session"("user_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_token_user_uuid_key" ON "password_reset_token"("user_uuid");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_token_token_hash_key" ON "password_reset_token"("token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "user_role_user_uuid_role_key" ON "user_role"("user_uuid", "role");

-- CreateIndex
CREATE UNIQUE INDEX "user_profile_user_uuid_key" ON "user_profile"("user_uuid");

-- CreateIndex
CREATE INDEX "history_membership_user_uuid_idx" ON "history_membership"("user_uuid");

-- CreateIndex
CREATE INDEX "history_membership_id_plan_idx" ON "history_membership"("id_plan");

-- CreateIndex
CREATE UNIQUE INDEX "user_membership_user_uuid_key" ON "user_membership"("user_uuid");

-- CreateIndex
CREATE INDEX "user_membership_id_plan_idx" ON "user_membership"("id_plan");

-- AddForeignKey
ALTER TABLE "auth_session" ADD CONSTRAINT "auth_session_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "user"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_token" ADD CONSTRAINT "password_reset_token_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "user"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_role" ADD CONSTRAINT "user_role_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "user"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_profile" ADD CONSTRAINT "user_profile_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "user"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "history_membership" ADD CONSTRAINT "history_membership_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "user"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "history_membership" ADD CONSTRAINT "history_membership_id_plan_fkey" FOREIGN KEY ("id_plan") REFERENCES "plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_membership" ADD CONSTRAINT "user_membership_user_uuid_fkey" FOREIGN KEY ("user_uuid") REFERENCES "user"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_membership" ADD CONSTRAINT "user_membership_id_plan_fkey" FOREIGN KEY ("id_plan") REFERENCES "plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
