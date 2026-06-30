ALTER TABLE "leads" ALTER COLUMN "comment" DROP NOT NULL;

ALTER TABLE "leads" DROP CONSTRAINT "leads_comment_length";

ALTER TABLE "leads" ADD CONSTRAINT "leads_comment_length" CHECK (
  "comment" IS NULL OR length(trim("comment")) <= 2000
);