-- ═══════════════════════════════════════════════════════════════════════
-- FIX: Infinite Recursion in RLS Policies for `profiles` table
-- 
-- PROBLEM: The profiles RLS policy was likely checking profiles.role
-- by querying the profiles table itself, causing infinite recursion.
--
-- FIX: Drop all broken policies and replace with safe, non-recursive ones.
--
-- Run this in Supabase SQL Editor → "New Query"
-- ═══════════════════════════════════════════════════════════════════════

-- ── 1. Drop ALL existing policies so we can rebuild cleanly ─────────────

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN (
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
  )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- ── 2. Helper function: get current user role WITHOUT recursion ─────────
-- Uses auth.jwt() to read the role from the JWT claims, not from a table query.

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'user_metadata' ->> 'role'),
    (auth.jwt() ->> 'role'),
    'user'
  )
$$;

-- ── 3. PUBLIC READ policies (no auth needed) ────────────────────────────

-- website_settings: anyone can read
CREATE POLICY "public_read_website_settings"
  ON website_settings FOR SELECT
  USING (true);

-- theme_settings: anyone can read
CREATE POLICY "public_read_theme_settings"
  ON theme_settings FOR SELECT
  USING (true);

-- pages: anyone can read published pages
CREATE POLICY "public_read_pages"
  ON pages FOR SELECT
  USING (published = true);

-- sections: anyone can read visible/published sections
CREATE POLICY "public_read_sections"
  ON sections FOR SELECT
  USING (visible = true AND published = true);

-- service_categories: anyone can read
CREATE POLICY "public_read_service_categories"
  ON service_categories FOR SELECT
  USING (true);

-- services: anyone can read published services
CREATE POLICY "public_read_services"
  ON services FOR SELECT
  USING (published = true);

-- portfolio_categories: anyone can read
CREATE POLICY "public_read_portfolio_categories"
  ON portfolio_categories FOR SELECT
  USING (true);

-- portfolio_projects: anyone can read published projects
CREATE POLICY "public_read_portfolio_projects"
  ON portfolio_projects FOR SELECT
  USING (published = true);

-- portfolio_media: anyone can read (linked to published projects)
CREATE POLICY "public_read_portfolio_media"
  ON portfolio_media FOR SELECT
  USING (true);

-- course_categories: anyone can read
CREATE POLICY "public_read_course_categories"
  ON course_categories FOR SELECT
  USING (true);

-- courses: anyone can read published courses
CREATE POLICY "public_read_courses"
  ON courses FOR SELECT
  USING (published = true);

-- testimonials: anyone can read
CREATE POLICY "public_read_testimonials"
  ON testimonials FOR SELECT
  USING (true);

-- partners: anyone can read
CREATE POLICY "public_read_partners"
  ON partners FOR SELECT
  USING (true);

-- faq: anyone can read published FAQs
CREATE POLICY "public_read_faq"
  ON faq FOR SELECT
  USING (published = true);

-- blog_categories: anyone can read
CREATE POLICY "public_read_blog_categories"
  ON blog_categories FOR SELECT
  USING (true);

-- blog_posts: anyone can read published posts
CREATE POLICY "public_read_blog_posts"
  ON blog_posts FOR SELECT
  USING (published = true);

-- ── 4. CONTACT MESSAGES: public insert, admin read ──────────────────────

-- Anyone can submit a contact form
CREATE POLICY "public_insert_contact_messages"
  ON contact_messages FOR INSERT
  WITH CHECK (true);

-- Only logged-in users can read messages (admins check happens in app)
CREATE POLICY "auth_read_contact_messages"
  ON contact_messages FOR SELECT
  USING (auth.role() = 'authenticated');

-- Authenticated users can update messages (mark read, archive)
CREATE POLICY "auth_update_contact_messages"
  ON contact_messages FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Authenticated users can delete messages
CREATE POLICY "auth_delete_contact_messages"
  ON contact_messages FOR DELETE
  USING (auth.role() = 'authenticated');

-- ── 5. PROFILES: safe, non-recursive policies ───────────────────────────

-- Users can read their own profile (direct ID match, no recursion)
CREATE POLICY "users_read_own_profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "users_update_own_profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Users can insert their own profile (on first login)
CREATE POLICY "users_insert_own_profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ── 6. ADMIN WRITE policies (authenticated users) ───────────────────────

-- Authenticated users can manage website_settings
CREATE POLICY "auth_manage_website_settings"
  ON website_settings FOR ALL
  USING (auth.role() = 'authenticated');

-- Authenticated users can manage theme_settings
CREATE POLICY "auth_manage_theme_settings"
  ON theme_settings FOR ALL
  USING (auth.role() = 'authenticated');

-- Authenticated users can manage pages
CREATE POLICY "auth_manage_pages"
  ON pages FOR ALL
  USING (auth.role() = 'authenticated');

-- Authenticated users can manage sections
CREATE POLICY "auth_manage_sections"
  ON sections FOR ALL
  USING (auth.role() = 'authenticated');

-- Authenticated users can manage services (ALL = SELECT + INSERT + UPDATE + DELETE)
CREATE POLICY "auth_manage_service_categories"
  ON service_categories FOR ALL
  USING (auth.role() = 'authenticated');

CREATE POLICY "auth_manage_services"
  ON services FOR ALL
  USING (auth.role() = 'authenticated');

-- Authenticated users can manage portfolio
CREATE POLICY "auth_manage_portfolio_categories"
  ON portfolio_categories FOR ALL
  USING (auth.role() = 'authenticated');

CREATE POLICY "auth_manage_portfolio_projects"
  ON portfolio_projects FOR ALL
  USING (auth.role() = 'authenticated');

CREATE POLICY "auth_manage_portfolio_media"
  ON portfolio_media FOR ALL
  USING (auth.role() = 'authenticated');

-- Authenticated users can manage courses
CREATE POLICY "auth_manage_course_categories"
  ON course_categories FOR ALL
  USING (auth.role() = 'authenticated');

CREATE POLICY "auth_manage_courses"
  ON courses FOR ALL
  USING (auth.role() = 'authenticated');

-- Authenticated users can manage content
CREATE POLICY "auth_manage_testimonials"
  ON testimonials FOR ALL
  USING (auth.role() = 'authenticated');

CREATE POLICY "auth_manage_partners"
  ON partners FOR ALL
  USING (auth.role() = 'authenticated');

CREATE POLICY "auth_manage_faq"
  ON faq FOR ALL
  USING (auth.role() = 'authenticated');

CREATE POLICY "auth_manage_blog_categories"
  ON blog_categories FOR ALL
  USING (auth.role() = 'authenticated');

CREATE POLICY "auth_manage_blog_posts"
  ON blog_posts FOR ALL
  USING (auth.role() = 'authenticated');

-- Authenticated users can manage media files
CREATE POLICY "auth_manage_media_files"
  ON media_files FOR ALL
  USING (auth.role() = 'authenticated');

-- ── 7. Verify RLS is enabled on all tables ──────────────────────────────

ALTER TABLE website_settings    ENABLE ROW LEVEL SECURITY;
ALTER TABLE theme_settings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages               ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections            ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_categories  ENABLE ROW LEVEL SECURITY;
ALTER TABLE services            ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_projects  ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_media     ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_categories   ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses             ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials        ENABLE ROW LEVEL SECURITY;
ALTER TABLE partners            ENABLE ROW LEVEL SECURITY;
ALTER TABLE faq                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_categories     ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts          ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages    ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_files         ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles            ENABLE ROW LEVEL SECURITY;
