/*
# Create news, program_domains and members tables

1. New Tables
- `news`: actualités du parti
  - `id` (uuid, primary key)
  - `title` (text, not null) — titre de l'actualité
  - `description` (text, not null) — description / résumé
  - `image_url` (text, nullable) — image d'illustration
  - `video_url` (text, nullable) — vidéo associée
  - `published_at` (timestamptz, default now) — date de publication
  - `created_at` (timestamp)
- `program_domains`: domaines du programme politique
  - `id` (uuid, primary key)
  - `title` (text, not null) — titre du domaine (ex: Éducation)
  - `description` (text, not null) — texte du domaine
  - `image_url` (text, nullable) — image d'illustration
  - `display_order` (integer, default 0) — ordre d'affichage
  - `created_at` (timestamp)
- `members`: candidatures d'adhésion
  - `id` (uuid, primary key)
  - `first_name` (text, not null) — prénom
  - `last_name` (text, not null) — nom
  - `phone` (text, not null) — numéro de téléphone
  - `city` (text, not null) — ville
  - `country` (text, not null) — pays
  - `created_at` (timestamp)

2. Security
- Enable RLS on all three tables.
- News and program domains are public content: SELECT allowed for everyone (anon + authenticated).
- Members: anyone (anon) can submit a membership request (INSERT), no one can read or modify via the API.
- Grants: SELECT + INSERT to anon and authenticated, restricted to the columns used.

3. Notes
- No auth system in this app; single-tenant public content site.
- News can be seeded/updated later via SQL or an admin interface.
*/

CREATE TABLE IF NOT EXISTS news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  image_url text,
  video_url text,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS program_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  image_url text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON news TO anon, authenticated;
GRANT SELECT ON program_domains TO anon, authenticated;
GRANT INSERT (first_name, last_name, phone, city, country) ON members TO anon, authenticated;

DROP POLICY IF EXISTS "news_public_read" ON news;
CREATE POLICY "news_public_read" ON news
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "program_public_read" ON program_domains;
CREATE POLICY "program_public_read" ON program_domains
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "members_public_insert" ON members;
CREATE POLICY "members_public_insert" ON members
FOR INSERT TO anon, authenticated
WITH CHECK (
  length(first_name) <= 100
  AND length(last_name) <= 100
  AND length(phone) <= 30
  AND length(city) <= 100
  AND length(country) <= 100
);