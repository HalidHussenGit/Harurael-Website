-- ═══════════════════════════════════════════════════════════════════════════
-- HARURAEL — Clean Schema & RLS Migration
-- File   : 20260704000000_clean_schema_and_rls.sql
-- Purpose: Add course_registrations, consolidate contact inbox into
--          contact_messages (adding is_read column), rebuild all RLS.
--
-- HOW TO RUN:
--   Supabase Dashboard → SQL Editor → New Query → paste → Run
--
-- NO UUID NEEDED — RLS uses auth.role() = 'authenticated'.
--   Since public sign-ups will be disabled, only your one admin account
--   will ever produce an authenticated session.
-- ═══════════════════════════════════════════════════════════════════════════


-- ───────────────────────────────────────────────────────────────────────────
-- SECTION 1 — Drop ALL existing RLS policies (safe to re-run)
-- ───────────────────────────────────────────────────────────────────────────

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN (
    SELECT policyname, tablename
    FROM   pg_policies
    WHERE  schemaname = 'public'
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- Remove the old UUID-based helper function if it exists from a previous run
DROP FUNCTION IF EXISTS public.is_admin();


-- ───────────────────────────────────────────────────────────────────────────
-- SECTION 2 — Upgrade contact_messages → single inbox table
--
-- OLD setup had TWO tables:
--   contact_messages  ← public contact form wrote here
--   messages          ← old migration created this; admin UI was reading it
--                       (always appeared empty — this was the bug)
--
-- FIX: consolidate everything into contact_messages.
-- The messages table is NOT dropped here so you can verify its data first.
-- After confirming, manually run: DROP TABLE IF EXISTS messages;
-- ───────────────────────────────────────────────────────────────────────────

ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS phone   TEXT;
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS is_read BOOLEAN NOT NULL DEFAULT false;

-- Migrate any rows from the orphaned messages table (if it still exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'messages'
  ) THEN
    INSERT INTO contact_messages (name, email, phone, subject, message, is_read, created_at)
    SELECT
      name,
      email,
      phone,
      subject,
      message,
      CASE WHEN status IN ('read', 'archived') THEN true ELSE false END,
      created_at
    FROM messages
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- Back-fill is_read from the old boolean "read" column if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'contact_messages'
      AND column_name  = 'read'
  ) THEN
    UPDATE contact_messages SET is_read = read WHERE is_read IS DISTINCT FROM read;
  END IF;
END $$;


-- ───────────────────────────────────────────────────────────────────────────
-- SECTION 3 — Create course_registrations table
-- ───────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS course_registrations (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT        NOT NULL,
  phone      TEXT        NOT NULL,
  email      TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE course_registrations ENABLE ROW LEVEL SECURITY;


-- ───────────────────────────────────────────────────────────────────────────
-- SECTION 4 — Add sort_order to core content tables (idempotent)
-- ───────────────────────────────────────────────────────────────────────────

ALTER TABLE services          ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE portfolio_projects ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE courses            ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;


-- ───────────────────────────────────────────────────────────────────────────
-- SECTION 5 — Rebuild RLS policies
--
-- Strategy (no UUID required):
--   Public (anon):     INSERT into contact_messages + course_registrations
--                      SELECT from published content tables
--   Authenticated:     Full access to everything
--                      (only your admin account will ever be authenticated
--                       because public sign-ups will be disabled)
-- ───────────────────────────────────────────────────────────────────────────

-- profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auth_all_profiles"     ON profiles FOR ALL    USING (auth.role() = 'authenticated');
CREATE POLICY "self_read_profile"     ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "system_insert_profile" ON profiles FOR INSERT WITH CHECK (true);

-- website_settings
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_website_settings"  ON website_settings FOR SELECT USING (true);
CREATE POLICY "auth_manage_website_settings"  ON website_settings FOR ALL    USING (auth.role() = 'authenticated');

-- theme_settings
ALTER TABLE theme_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_theme_settings"  ON theme_settings FOR SELECT USING (true);
CREATE POLICY "auth_manage_theme_settings"  ON theme_settings FOR ALL    USING (auth.role() = 'authenticated');

-- pages
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_pages"  ON pages FOR SELECT USING (published = true);
CREATE POLICY "auth_manage_pages"  ON pages FOR ALL    USING (auth.role() = 'authenticated');

-- sections
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_sections"  ON sections FOR SELECT USING (visible = true AND published = true);
CREATE POLICY "auth_manage_sections"  ON sections FOR ALL    USING (auth.role() = 'authenticated');

-- service_categories
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_service_categories"  ON service_categories FOR SELECT USING (true);
CREATE POLICY "auth_manage_service_categories"  ON service_categories FOR ALL    USING (auth.role() = 'authenticated');

-- services (public sees published rows; app filters is_featured for homepage)
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_services"  ON services FOR SELECT USING (status = 'published');
CREATE POLICY "auth_manage_services"  ON services FOR ALL    USING (auth.role() = 'authenticated');

-- portfolio_categories
ALTER TABLE portfolio_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_portfolio_categories"  ON portfolio_categories FOR SELECT USING (true);
CREATE POLICY "auth_manage_portfolio_categories"  ON portfolio_categories FOR ALL    USING (auth.role() = 'authenticated');

-- portfolio_projects
ALTER TABLE portfolio_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_portfolio_projects"  ON portfolio_projects FOR SELECT USING (status = 'published');
CREATE POLICY "auth_manage_portfolio_projects"  ON portfolio_projects FOR ALL    USING (auth.role() = 'authenticated');

-- portfolio_media
ALTER TABLE portfolio_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_portfolio_media"  ON portfolio_media FOR SELECT USING (true);
CREATE POLICY "auth_manage_portfolio_media"  ON portfolio_media FOR ALL    USING (auth.role() = 'authenticated');

-- course_categories
ALTER TABLE course_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_course_categories"  ON course_categories FOR SELECT USING (true);
CREATE POLICY "auth_manage_course_categories"  ON course_categories FOR ALL    USING (auth.role() = 'authenticated');

-- courses
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_courses"  ON courses FOR SELECT USING (status = 'published');
CREATE POLICY "auth_manage_courses"  ON courses FOR ALL    USING (auth.role() = 'authenticated');

-- contact_messages: anon can submit, authenticated (admin) reads/manages
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_insert_contact_messages"  ON contact_messages
  FOR INSERT WITH CHECK (true);
CREATE POLICY "auth_manage_contact_messages"    ON contact_messages
  FOR ALL USING (auth.role() = 'authenticated');

-- course_registrations: anon can submit, authenticated (admin) reads/manages
CREATE POLICY "public_insert_course_registrations"  ON course_registrations
  FOR INSERT WITH CHECK (true);
CREATE POLICY "auth_manage_course_registrations"    ON course_registrations
  FOR ALL USING (auth.role() = 'authenticated');

-- testimonials
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_testimonials"  ON testimonials FOR SELECT USING (true);
CREATE POLICY "auth_manage_testimonials"  ON testimonials FOR ALL    USING (auth.role() = 'authenticated');

-- partners
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_partners"  ON partners FOR SELECT USING (true);
CREATE POLICY "auth_manage_partners"  ON partners FOR ALL    USING (auth.role() = 'authenticated');

-- faq
ALTER TABLE faq ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_faq"  ON faq FOR SELECT USING (published = true);
CREATE POLICY "auth_manage_faq"  ON faq FOR ALL    USING (auth.role() = 'authenticated');

-- blog_categories
ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_blog_categories"  ON blog_categories FOR SELECT USING (true);
CREATE POLICY "auth_manage_blog_categories"  ON blog_categories FOR ALL    USING (auth.role() = 'authenticated');

-- blogs (renamed from blog_posts in migration 20260701)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'blogs'
  ) THEN
    EXECUTE 'ALTER TABLE blogs ENABLE ROW LEVEL SECURITY';
    EXECUTE 'CREATE POLICY "public_read_blogs" ON blogs FOR SELECT USING (status = ''published'')';
    EXECUTE 'CREATE POLICY "auth_manage_blogs" ON blogs FOR ALL USING (auth.role() = ''authenticated'')';
  END IF;
END $$;

-- media_files
ALTER TABLE media_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_media_files"  ON media_files FOR SELECT USING (true);
CREATE POLICY "auth_manage_media_files"  ON media_files FOR ALL    USING (auth.role() = 'authenticated');

-- homepage_sections (created by migration 20260701)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'homepage_sections'
  ) THEN
    EXECUTE 'ALTER TABLE homepage_sections ENABLE ROW LEVEL SECURITY';
    EXECUTE 'CREATE POLICY "public_read_homepage_sections" ON homepage_sections FOR SELECT USING (true)';
    EXECUTE 'CREATE POLICY "auth_manage_homepage_sections" ON homepage_sections FOR ALL USING (auth.role() = ''authenticated'')';
  END IF;
END $$;

-- messages (orphaned — admin only, no public access)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'messages'
  ) THEN
    EXECUTE 'ALTER TABLE messages ENABLE ROW LEVEL SECURITY';
    EXECUTE 'CREATE POLICY "auth_manage_messages" ON messages FOR ALL USING (auth.role() = ''authenticated'')';
  END IF;
END $$;

-- visitor_logs
ALTER TABLE visitor_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_insert_visitor_logs"  ON visitor_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "auth_read_visitor_logs"      ON visitor_logs FOR SELECT USING (auth.role() = 'authenticated');

-- activity_logs
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auth_manage_activity_logs"   ON activity_logs FOR ALL USING (auth.role() = 'authenticated');


-- ═══════════════════════════════════════════════════════════════════════════
-- DONE — no UUID replacement needed.
--
-- After running, verify:
--   SELECT table_name FROM information_schema.tables
--   WHERE table_schema = 'public' ORDER BY table_name;
--
-- Then check contact_messages has the new columns:
--   SELECT column_name FROM information_schema.columns
--   WHERE table_name = 'contact_messages' ORDER BY ordinal_position;
--
-- Once you've confirmed messages table data is migrated, optionally drop it:
--   DROP TABLE IF EXISTS messages;
-- ═══════════════════════════════════════════════════════════════════════════
