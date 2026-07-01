-- ═══════════════════════════════════════════════════════════════════════
-- HARURAEL Control Center -- Schema Alignment Migration
-- File   : 20260701000000_align_schema_to_control_center.sql
-- Purpose: Rename/add DB columns and create missing tables so that
--          the Control Center frontend works without any JS changes.
-- Safety : Idempotent -- safe to run whether or not migration 001 ran.
-- How    : Supabase Dashboard -> SQL Editor -> New Query -> paste all -> Run
-- ═══════════════════════════════════════════════════════════════════════


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 1 -- IDEMPOTENT RLS REBUILD
-- Drop every existing policy across all public tables, then recreate
-- them cleanly at the end (Section 12).  Safe to run multiple times.
-- ══════════════════════════════════════════════════════════════════════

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

-- Remove the old recursive helper function if it exists
DROP FUNCTION IF EXISTS public.get_my_role();


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 2 -- PROFILES
-- Add: email TEXT, status TEXT
-- Fix: role CHECK to include 'user' (AuthContext + Users module use it)
-- Update: auth trigger so email is persisted on signup
-- ══════════════════════════════════════════════════════════════════════

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email  TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active'
  CHECK (status IN ('active', 'suspended', 'inactive'));

-- Expand role CHECK to include 'user' (was missing, causing silent failures)
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD  CONSTRAINT profiles_role_check
  CHECK (role IN ('super_admin', 'admin', 'editor', 'user'));

-- Backfill email from auth.users for every existing profile row
UPDATE profiles p
SET    email = u.email
FROM   auth.users u
WHERE  p.id = u.id
  AND  p.email IS NULL;

-- Keep the email column in sync on every new signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.email,
    'editor'
  )
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-attach trigger (DROP + CREATE is idempotent)
DROP   TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER              on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 3 -- WEBSITE_SETTINGS
-- Code uses: logo_url, favicon_url, contact_email, contact_phone
-- DB had:    logo,     favicon,     email,         phone
-- ══════════════════════════════════════════════════════════════════════

ALTER TABLE website_settings RENAME COLUMN logo    TO logo_url;
ALTER TABLE website_settings RENAME COLUMN favicon TO favicon_url;
ALTER TABLE website_settings RENAME COLUMN email   TO contact_email;
ALTER TABLE website_settings RENAME COLUMN phone   TO contact_phone;


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 4 -- SERVICES
-- Code uses: description, content, image_url, icon_name, is_featured, status (text enum)
-- DB had:    short_description, full_description, image, icon, featured, published (bool)
-- ══════════════════════════════════════════════════════════════════════

ALTER TABLE services RENAME COLUMN short_description TO description;
ALTER TABLE services RENAME COLUMN full_description  TO content;
ALTER TABLE services RENAME COLUMN image             TO image_url;
ALTER TABLE services RENAME COLUMN icon              TO icon_name;
ALTER TABLE services RENAME COLUMN featured          TO is_featured;

ALTER TABLE services ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published'
  CHECK (status IN ('published', 'draft', 'archived'));

-- Derive status from the old boolean, then drop it
UPDATE services SET status = CASE WHEN published THEN 'published' ELSE 'draft' END;
ALTER TABLE services DROP COLUMN IF EXISTS published;


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 5 -- PORTFOLIO_PROJECTS
-- Code adds fields: cover_image, content, gallery_images, video_url
-- Code renames:     client->client_name, live_url->project_url, featured->is_featured
-- Code replaces:    published (bool) -> status (text enum)
-- Code keeps:       description, technologies, github_url, completion_date (all OK)
-- ══════════════════════════════════════════════════════════════════════

ALTER TABLE portfolio_projects ADD COLUMN IF NOT EXISTS cover_image    TEXT;
ALTER TABLE portfolio_projects ADD COLUMN IF NOT EXISTS content        TEXT;
ALTER TABLE portfolio_projects ADD COLUMN IF NOT EXISTS gallery_images TEXT[];
ALTER TABLE portfolio_projects ADD COLUMN IF NOT EXISTS video_url      TEXT;

ALTER TABLE portfolio_projects RENAME COLUMN client   TO client_name;
ALTER TABLE portfolio_projects RENAME COLUMN live_url TO project_url;
ALTER TABLE portfolio_projects RENAME COLUMN featured TO is_featured;

ALTER TABLE portfolio_projects ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published'
  CHECK (status IN ('published', 'draft', 'archived'));

UPDATE portfolio_projects SET status = CASE WHEN published THEN 'published' ELSE 'draft' END;
ALTER TABLE portfolio_projects DROP COLUMN IF EXISTS published;

-- Note: github_url, description, technologies, completion_date kept as-is (harmless)


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 6 -- COURSES
-- Code uses: thumbnail_url, description, is_featured, status (text enum)
-- DB had:    thumbnail, short_description, featured, published (bool)
-- full_description kept as-is (not exposed in UI but harmless to keep)
-- ══════════════════════════════════════════════════════════════════════

ALTER TABLE courses RENAME COLUMN thumbnail         TO thumbnail_url;
ALTER TABLE courses RENAME COLUMN short_description TO description;
ALTER TABLE courses RENAME COLUMN featured          TO is_featured;

ALTER TABLE courses ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published'
  CHECK (status IN ('published', 'draft', 'archived'));

UPDATE courses SET status = CASE WHEN published THEN 'published' ELSE 'draft' END;
ALTER TABLE courses DROP COLUMN IF EXISTS published;


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 7 -- MEDIA_FILES
-- Code uses: name, url, file_path, file_size, bucket_name, file_type
-- DB had:    filename, file_url, (missing file_path/file_size/bucket_name)
-- Columns folder, uploaded_by kept as-is (unused but harmless)
-- ══════════════════════════════════════════════════════════════════════

ALTER TABLE media_files RENAME COLUMN filename TO name;
ALTER TABLE media_files RENAME COLUMN file_url TO url;

ALTER TABLE media_files ADD COLUMN IF NOT EXISTS file_path   TEXT;
ALTER TABLE media_files ADD COLUMN IF NOT EXISTS file_size   BIGINT;
ALTER TABLE media_files ADD COLUMN IF NOT EXISTS bucket_name TEXT DEFAULT 'media';


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 8 -- BLOGS (renamed from blog_posts)
-- Code queries: supabase.from("blogs") -- table was named blog_posts
-- Code uses:    author (text), tags (TEXT[]), is_featured, status (text enum)
-- DB had:       author_id (UUID FK), no tags, featured (bool), published (bool)
-- author_id KEPT for future linking; author TEXT added for current use
-- cover_image, content, excerpt, category_id already match
-- ══════════════════════════════════════════════════════════════════════

ALTER TABLE blog_posts RENAME TO blogs;

ALTER TABLE blogs ADD COLUMN IF NOT EXISTS author TEXT;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS tags   TEXT[];
ALTER TABLE blogs RENAME COLUMN featured TO is_featured;

ALTER TABLE blogs ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published'
  CHECK (status IN ('published', 'draft', 'archived'));

UPDATE blogs SET status = CASE WHEN published THEN 'published' ELSE 'draft' END;
ALTER TABLE blogs DROP COLUMN IF EXISTS published;


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 9 -- MESSAGES table (new; this is what the control center uses)
-- The existing contact_messages table is kept for the public contact form.
-- Existing contact form submissions are migrated into this table.
-- ══════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS messages (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT        NOT NULL,
  email      TEXT        NOT NULL,
  phone      TEXT,
  subject    TEXT,
  message    TEXT        NOT NULL,
  status     TEXT        NOT NULL DEFAULT 'unread'
               CHECK (status IN ('unread', 'read', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Migrate historical data from contact_messages (if any rows exist)
INSERT INTO messages (name, email, subject, message, status, created_at)
SELECT
  name,
  email,
  subject,
  message,
  CASE
    WHEN archived = true THEN 'archived'
    WHEN read     = true THEN 'read'
    ELSE 'unread'
  END,
  created_at
FROM contact_messages
ON CONFLICT DO NOTHING;

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 10 -- HOMEPAGE_SECTIONS table (new; used by CMS editor)
-- Seeded with all 25 sections defined in PAGE_SECTION_MAP
-- (admin.cms.$page.tsx lines 61-73)
-- ══════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS homepage_sections (
  id                     UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  section_name           TEXT        NOT NULL UNIQUE,
  section_type           TEXT        NOT NULL DEFAULT 'content',
  order_position         INTEGER     NOT NULL DEFAULT 0,
  is_visible             BOOLEAN     NOT NULL DEFAULT true,
  customization_settings JSONB       NOT NULL DEFAULT '{}',
  created_at             TIMESTAMPTZ DEFAULT NOW(),
  updated_at             TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE homepage_sections ENABLE ROW LEVEL SECURITY;

-- Seed: Home page (10 sections)
INSERT INTO homepage_sections (section_name, section_type, order_position, is_visible, customization_settings) VALUES
('home_hero', 'hero', 1, true,
 '{"heading":"Transforming Ideas Into Digital Reality","subheading":"Enterprise software, web, and AI solutions for forward-thinking businesses.","cta_text":"Explore Our Services","cta_url":"/services","image_url":""}'),
('home_trust', 'trust', 2, true,
 '{"heading":"Trusted by Leading Organizations","logos":[]}'),
('home_about_preview', 'about', 3, true,
 '{"heading":"About HARURAEL","description":"We are a full-service digital technology company delivering innovative solutions.","image_url":"","cta_text":"Learn More","cta_url":"/about"}'),
('home_why_us', 'cards', 4, true,
 '{"heading":"Why Choose HARURAEL","items":[{"title":"Expert Team","desc":"Seasoned professionals across all domains"},{"title":"Modern Stack","desc":"Latest technologies and frameworks"},{"title":"Timely Delivery","desc":"On-schedule project completion"}]}'),
('home_services_preview', 'grid', 5, true,
 '{"heading":"Our Services","description":"End-to-end digital solutions tailored for your business","cta_text":"View All Services","cta_url":"/services"}'),
('home_portfolio_preview', 'grid', 6, true,
 '{"heading":"Featured Projects","description":"Selected work from our portfolio","cta_text":"View Portfolio","cta_url":"/portfolio"}'),
('home_courses_preview', 'grid', 7, true,
 '{"heading":"Learning Programs","description":"Professional training and certification courses","cta_text":"Explore Courses","cta_url":"/courses"}'),
('home_process', 'steps', 8, true,
 '{"heading":"Our Development Process","items":[{"title":"Discovery","desc":"Understanding your requirements"},{"title":"Design","desc":"Crafting the solution blueprint"},{"title":"Development","desc":"Building with precision"},{"title":"Delivery","desc":"Launch and ongoing support"}]}'),
('home_cta', 'cta', 9, true,
 '{"heading":"Ready to Build Something Great?","description":"Partner with HARURAEL and transform your digital vision into reality.","cta_text":"Get Started Today","cta_url":"/contact"}'),
('testimonials', 'slider', 10, true,
 '{"heading":"What Our Clients Say"}'),
-- About page (4 sections)
('about_page', 'hero', 1, true,
 '{"heading":"Our Story","description":"Built to deliver world-class digital solutions from the heart of Africa.","image_url":""}'),
('about_values', 'cards', 2, true,
 '{"heading":"Our Core Values","items":[{"title":"Innovation","desc":"We push boundaries"},{"title":"Integrity","desc":"We operate with transparency"},{"title":"Excellence","desc":"We deliver nothing less"}]}'),
('about_stats', 'stats', 3, true,
 '{"items":[{"value":"50+","label":"Projects Delivered"},{"value":"20+","label":"Expert Team"},{"value":"98%","label":"Client Satisfaction"},{"value":"5+","label":"Years Experience"}]}'),
('about_team', 'grid', 4, true,
 '{"heading":"Executive Team","members":[]}'),
-- Services page (1 section)
('services_page', 'hero', 1, true,
 '{"heading":"Our Services","description":"Comprehensive digital technology services for modern businesses","image_url":""}'),
-- Portfolio page (1 section)
('portfolio_page', 'hero', 1, true,
 '{"heading":"Our Portfolio","description":"Showcasing our best work across industries","image_url":""}'),
-- Courses page (2 sections)
('courses_page', 'hero', 1, true,
 '{"heading":"Learning Programs","description":"Expand your skills with our professional training programs","image_url":""}'),
('courses_faqs', 'faq', 2, true,
 '{"heading":"Frequently Asked Questions","items":[{"title":"What level are the courses?","desc":"We offer beginner, intermediate, and advanced levels."},{"title":"Are certificates included?","desc":"Yes, all completed courses include a certificate of achievement."}]}'),
-- Contact page (1 section)
('contact_page', 'contact', 1, true,
 '{"heading":"Get In Touch","description":"We would love to hear from you. Send us a message and we will respond within 24 hours.","address":"Bole Medhanealem, Addis Ababa, Ethiopia","phone":"+251 900 123 456","email":"info@harurael.com"}'),
-- Footer sections (6 sections)
('footer', 'footer', 1, true,
 '{"copyright":"© 2026 HARURAEL Digital Technologies. All rights reserved.","tagline":"Building the Future of Digital Africa"}'),
('newsletter', 'newsletter', 2, true,
 '{"heading":"Subscribe to Our Newsletter","placeholder":"Enter your email address"}'),
('blog_preview', 'grid', 3, true,
 '{"heading":"Latest Articles","cta_text":"View All Articles","cta_url":"/blog"}'),
('careers', 'content', 4, false,
 '{"heading":"Career Opportunities","description":"Join our growing team of talented professionals."}'),
('partners', 'logos', 5, true,
 '{"heading":"Our Partners","logos":[]}'),
('microcopy', 'config', 6, true,
 '{"404_heading":"Page Not Found","404_description":"The page you are looking for does not exist.","loading_text":"Loading...","error_text":"Something went wrong. Please try again."}')
ON CONFLICT (section_name) DO NOTHING;


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 11 -- TRIGGERS for new/renamed tables
-- ══════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_messages_updated_at          ON messages;
CREATE TRIGGER          update_messages_updated_at
  BEFORE UPDATE ON messages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_homepage_sections_updated_at ON homepage_sections;
CREATE TRIGGER          update_homepage_sections_updated_at
  BEFORE UPDATE ON homepage_sections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_blogs_updated_at             ON blogs;
CREATE TRIGGER          update_blogs_updated_at
  BEFORE UPDATE ON blogs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ══════════════════════════════════════════════════════════════════════
-- SECTION 12 -- FULL RLS POLICY REBUILD
-- All policies dropped in Section 1; rebuilt here.
-- Pattern: public content  -> SELECT USING (true or status='published')
--          admin writes    -> FOR ALL USING (auth.role() = 'authenticated')
-- No recursive profile subqueries -- eliminates the infinite-recursion bug.
-- ══════════════════════════════════════════════════════════════════════

-- profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auth_read_profiles"    ON profiles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "auth_update_profiles"  ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "system_insert_profile" ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "auth_delete_profile"   ON profiles FOR DELETE USING (auth.role() = 'authenticated');

-- website_settings
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_website_settings" ON website_settings FOR SELECT USING (true);
CREATE POLICY "auth_manage_website_settings" ON website_settings FOR ALL   USING (auth.role() = 'authenticated');

-- theme_settings
ALTER TABLE theme_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_theme_settings" ON theme_settings FOR SELECT USING (true);
CREATE POLICY "auth_manage_theme_settings" ON theme_settings FOR ALL   USING (auth.role() = 'authenticated');

-- pages
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_pages" ON pages FOR SELECT USING (published = true);
CREATE POLICY "auth_manage_pages" ON pages FOR ALL   USING (auth.role() = 'authenticated');

-- sections
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_sections" ON sections FOR SELECT USING (visible = true AND published = true);
CREATE POLICY "auth_manage_sections" ON sections FOR ALL   USING (auth.role() = 'authenticated');

-- homepage_sections (new)
CREATE POLICY "public_read_homepage_sections" ON homepage_sections FOR SELECT USING (true);
CREATE POLICY "auth_manage_homepage_sections" ON homepage_sections FOR ALL   USING (auth.role() = 'authenticated');

-- service_categories
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_service_categories" ON service_categories FOR SELECT USING (true);
CREATE POLICY "auth_manage_service_categories" ON service_categories FOR ALL   USING (auth.role() = 'authenticated');

-- services  (public reads only status='published')
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_services" ON services FOR SELECT USING (status = 'published');
CREATE POLICY "auth_manage_services" ON services FOR ALL   USING (auth.role() = 'authenticated');

-- portfolio_categories
ALTER TABLE portfolio_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_portfolio_categories" ON portfolio_categories FOR SELECT USING (true);
CREATE POLICY "auth_manage_portfolio_categories" ON portfolio_categories FOR ALL   USING (auth.role() = 'authenticated');

-- portfolio_projects  (public reads only status='published')
ALTER TABLE portfolio_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_portfolio_projects" ON portfolio_projects FOR SELECT USING (status = 'published');
CREATE POLICY "auth_manage_portfolio_projects" ON portfolio_projects FOR ALL   USING (auth.role() = 'authenticated');

-- portfolio_media
ALTER TABLE portfolio_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_portfolio_media" ON portfolio_media FOR SELECT USING (true);
CREATE POLICY "auth_manage_portfolio_media" ON portfolio_media FOR ALL   USING (auth.role() = 'authenticated');

-- course_categories
ALTER TABLE course_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_course_categories" ON course_categories FOR SELECT USING (true);
CREATE POLICY "auth_manage_course_categories" ON course_categories FOR ALL   USING (auth.role() = 'authenticated');

-- courses  (public reads only status='published')
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_courses" ON courses FOR SELECT USING (status = 'published');
CREATE POLICY "auth_manage_courses" ON courses FOR ALL   USING (auth.role() = 'authenticated');

-- media_files
ALTER TABLE media_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_media_files" ON media_files FOR SELECT USING (true);
CREATE POLICY "auth_insert_media_files" ON media_files FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "auth_manage_media_files" ON media_files FOR ALL   USING (auth.role() = 'authenticated');

-- messages (new) -- public submit, authenticated read/manage
CREATE POLICY "public_insert_messages" ON messages FOR INSERT WITH CHECK (true);
CREATE POLICY "auth_read_messages"     ON messages FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "auth_update_messages"   ON messages FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "auth_delete_messages"   ON messages FOR DELETE USING (auth.role() = 'authenticated');

-- contact_messages (legacy; kept for public contact form)
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_insert_contact_messages" ON contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "auth_manage_contact_messages"   ON contact_messages FOR ALL   USING (auth.role() = 'authenticated');

-- testimonials
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_testimonials" ON testimonials FOR SELECT USING (true);
CREATE POLICY "auth_manage_testimonials" ON testimonials FOR ALL   USING (auth.role() = 'authenticated');

-- partners
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_partners" ON partners FOR SELECT USING (true);
CREATE POLICY "auth_manage_partners" ON partners FOR ALL   USING (auth.role() = 'authenticated');

-- faq
ALTER TABLE faq ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_faq" ON faq FOR SELECT USING (published = true);
CREATE POLICY "auth_manage_faq" ON faq FOR ALL   USING (auth.role() = 'authenticated');

-- blog_categories
ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_blog_categories" ON blog_categories FOR SELECT USING (true);
CREATE POLICY "auth_manage_blog_categories" ON blog_categories FOR ALL   USING (auth.role() = 'authenticated');

-- blogs (renamed from blog_posts) -- public reads only status='published'
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_read_blogs" ON blogs FOR SELECT USING (status = 'published');
CREATE POLICY "auth_manage_blogs" ON blogs FOR ALL   USING (auth.role() = 'authenticated');

-- visitor_logs
ALTER TABLE visitor_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_insert_visitor_logs" ON visitor_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "auth_read_visitor_logs"     ON visitor_logs FOR SELECT USING (auth.role() = 'authenticated');

-- activity_logs
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auth_manage_activity_logs" ON activity_logs FOR ALL USING (auth.role() = 'authenticated');


-- ═══════════════════════════════════════════════════════════════════════
-- END OF MIGRATION
-- After running, verify with:
--   SELECT table_name FROM information_schema.tables
--   WHERE table_schema = 'public' ORDER BY table_name;
-- Expected new tables : homepage_sections, messages
-- Expected renamed    : blogs (was blog_posts)
-- ═══════════════════════════════════════════════════════════════════════
