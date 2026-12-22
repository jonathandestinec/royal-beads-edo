-- The enquiries database (Neon Postgres). Run once on a new database.
-- Only the site's server reads or writes it, through DATABASE_URL.
CREATE TABLE IF NOT EXISTS enquiries (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  name       text NOT NULL,
  email      text NOT NULL,
  phone      text NOT NULL DEFAULT '',
  event_date date,
  message    text NOT NULL DEFAULT '',
  -- What the visitor chose before they tapped Enquire: an occasion, a built set or a try-on look.
  about      text NOT NULL DEFAULT '',
  label      text NOT NULL CHECK (label IN ('HOT', 'WARM', 'CHECK')),
  -- A one-way hash of the sender's address, for the spam limit only. Cleared after a day.
  sender     text
);
CREATE INDEX IF NOT EXISTS enquiries_created_at_idx ON enquiries (created_at DESC);
