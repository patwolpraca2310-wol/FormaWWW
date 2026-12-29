-- Additive change for the existing production database. Run ONCE, BEFORE deploying the new Worker.
-- The previous Worker keeps working on the migrated table, so code rollback needs no database rollback.
ALTER TABLE contact_submissions ADD COLUMN payload TEXT;
ALTER TABLE contact_submissions ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE contact_submissions ADD COLUMN next_attempt_at INTEGER;
ALTER TABLE contact_submissions ADD COLUMN created_at INTEGER;
ALTER TABLE contact_submissions ADD COLUMN sender_key TEXT;
CREATE INDEX IF NOT EXISTS contact_submissions_due ON contact_submissions(next_attempt_at) WHERE payload IS NOT NULL;
CREATE INDEX IF NOT EXISTS contact_submissions_sender ON contact_submissions(sender_key,created_at);
