-- Promote only the account identified in the authenticated production session.
UPDATE "users"
SET "role" = 'admin', "updated_at" = now()
WHERE "id" = 2
  AND "email" = 'admin@carrental.com'
  AND "created_at" = TIMESTAMP '2026-12-23 11:58:30.041';
