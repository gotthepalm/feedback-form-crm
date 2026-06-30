INSERT INTO "services" ("id", "name")
VALUES
  ('consulting', 'РљРѕРЅСЃСѓР»СЊС‚Р°С†РёСЏ'),
  ('implementation', 'Р’РЅРµРґСЂРµРЅРёРµ CRM'),
  ('integration', 'РРЅС‚РµРіСЂР°С†РёСЏ'),
  ('support', 'РџРѕРґРґРµСЂР¶РєР°')
ON CONFLICT ("id") DO UPDATE SET
  "name" = EXCLUDED."name",
  "updated_at" = CURRENT_TIMESTAMP;
