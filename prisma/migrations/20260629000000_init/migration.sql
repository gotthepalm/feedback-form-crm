CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE "services" (
    "id" VARCHAR(64) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "services_id_not_blank" CHECK (length(trim("id")) > 0),
    CONSTRAINT "services_name_not_blank" CHECK (length(trim("name")) > 0)
);

CREATE TABLE "leads" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(120) NOT NULL,
    "phone" VARCHAR(32) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "comment" TEXT NOT NULL,
    "service_id" VARCHAR(64) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "leads_name_not_blank" CHECK (length(trim("name")) >= 2),
    CONSTRAINT "leads_phone_format" CHECK ("phone" ~ '^\+?[0-9\s().-]{10,20}$'),
    CONSTRAINT "leads_email_format" CHECK ("email" ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
    CONSTRAINT "leads_comment_length" CHECK (length(trim("comment")) BETWEEN 5 AND 2000),
    CONSTRAINT "leads_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "idx_leads_created_at" ON "leads"("created_at" DESC);
CREATE INDEX "idx_leads_service_id" ON "leads"("service_id");
CREATE INDEX "idx_leads_email" ON "leads"("email");

INSERT INTO "services" ("id", "name")
VALUES
  ('consulting', 'РљРѕРЅСЃСѓР»СЊС‚Р°С†РёСЏ'),
  ('implementation', 'Р’РЅРµРґСЂРµРЅРёРµ CRM'),
  ('integration', 'РРЅС‚РµРіСЂР°С†РёСЏ'),
  ('support', 'РџРѕРґРґРµСЂР¶РєР°')
ON CONFLICT ("id") DO UPDATE SET
  "name" = EXCLUDED."name",
  "updated_at" = CURRENT_TIMESTAMP;

