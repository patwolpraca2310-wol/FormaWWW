-- Schema for a NEW database. An existing database needs migrations/0001_durable_outbox.sql instead.
-- payload: AES-GCM encrypted submission, present only until delivery is confirmed (30 days at most).
-- sender_key: keyed digests of the sender network (wide and near), used only for the daily limits.
-- No plain names, email addresses, IP addresses or message bodies are stored here.
CREATE TABLE IF NOT EXISTS contact_submissions (
  fingerprint TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','sent','failed','uncertain')),
  owner TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  payload TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at INTEGER,
  created_at INTEGER,
  sender_key TEXT
);
CREATE INDEX IF NOT EXISTS contact_submissions_expiry ON contact_submissions(expires_at);
CREATE INDEX IF NOT EXISTS contact_submissions_due ON contact_submissions(next_attempt_at) WHERE payload IS NOT NULL;
CREATE INDEX IF NOT EXISTS contact_submissions_sender ON contact_submissions(sender_key,created_at);
