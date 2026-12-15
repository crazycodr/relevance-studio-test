-- Source of truth for applications. The grid never reads these tables: it reads the search index (docs/brief.md).
-- Every table carries organisation_id, so every read is scoped to one organisation.

CREATE TABLE organisation (
  id text PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE recruiter (
  id text PRIMARY KEY,
  organisation_id text NOT NULL REFERENCES organisation (id),
  name text NOT NULL
);

CREATE TABLE job_opening (
  id text PRIMARY KEY,
  organisation_id text NOT NULL REFERENCES organisation (id),
  title text NOT NULL,
  department text NOT NULL,
  location text NOT NULL
);

CREATE TABLE candidate (
  id text PRIMARY KEY,
  organisation_id text NOT NULL REFERENCES organisation (id),
  name text NOT NULL,
  email text NOT NULL
);

CREATE TABLE application (
  id text PRIMARY KEY,
  organisation_id text NOT NULL REFERENCES organisation (id),
  -- Raised on every change; the index stores it as its external version, so a late write never wins.
  revision integer NOT NULL DEFAULT 1,
  candidate_id text NOT NULL REFERENCES candidate (id),
  job_opening_id text NOT NULL REFERENCES job_opening (id),
  owner_id text NOT NULL REFERENCES recruiter (id),
  stage text NOT NULL,
  status text NOT NULL,
  rejection_reason text,
  source text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  score integer,
  applied_at timestamptz NOT NULL,
  last_activity_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX application_organisation_id_idx ON application (organisation_id, id);

-- Kept by the database itself, so scripts and migrations are covered too (the index check relies on it).
CREATE FUNCTION touch_application_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER application_touch_updated_at
  BEFORE UPDATE ON application
  FOR EACH ROW EXECUTE FUNCTION touch_application_updated_at();
