-- Run once:  psql -U postgres -c "CREATE DATABASE suitedreams;"
--            psql -U postgres -d suitedreams -f db/schema.sql
CREATE TABLE IF NOT EXISTS users (
  id              SERIAL PRIMARY KEY,
  google_id       VARCHAR(64)  NOT NULL UNIQUE,   -- UNIQUE prevents duplicate records
  full_name       VARCHAR(255) NOT NULL,
  email           VARCHAR(255) NOT NULL,
  profile_picture TEXT,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
