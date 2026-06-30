-- Migration: 20260629000000_complete_architecture.sql
-- Description: Complete production-ready PostgreSQL schema, triggers, seed data, and RLS policies.

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Clean existing tables if we want a fresh state (safely cascade)
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS visitor_logs CASCADE;
DROP TABLE IF EXISTS blog_posts CASCADE;
DROP TABLE IF EXISTS blog_categories CASCADE;
DROP TABLE IF EXISTS faq CASCADE;
DROP TABLE IF EXISTS partners CASCADE;
DROP TABLE IF EXISTS testimonials CASCADE;
DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS media_files CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS course_categories CASCADE;
DROP TABLE IF EXISTS portfolio_media CASCADE;
DROP TABLE IF EXISTS portfolio_projects CASCADE;
DROP TABLE IF EXISTS portfolio_categories CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS service_categories CASCADE;
DROP TABLE IF EXISTS theme_settings CASCADE;
DROP TABLE IF EXISTS website_settings CASCADE;
DROP TABLE IF EXISTS sections CASCADE;
DROP TABLE IF EXISTS pages CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- 1. profiles (users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'editor' CHECK (role IN ('super_admin', 'admin', 'editor')),
    phone TEXT,
    bio TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. website_settings
CREATE TABLE website_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_name TEXT NOT NULL DEFAULT 'Harurael Digital Technologies',
    company_description TEXT,
    logo TEXT,
    favicon TEXT,
    email TEXT DEFAULT 'hello@harurael.com',
    phone TEXT DEFAULT '+1 (555) 123-4567',
    address TEXT DEFAULT '200 Pioneer Square, Seattle, WA 98104',
    business_hours JSONB,
    copyright TEXT DEFAULT '© 2026 Harurael Digital Technologies. All rights reserved.',
    maintenance_mode BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. theme_settings
CREATE TABLE theme_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    primary_color TEXT DEFAULT '#f59e0b', -- Amber
    secondary_color TEXT DEFAULT '#1c1917', -- Dark Stone
    accent_color TEXT DEFAULT '#fcd34d', -- Warm Light Amber
    font_family TEXT DEFAULT 'Inter, sans-serif',
    border_radius TEXT DEFAULT '0.5rem',
    dark_mode_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. pages
CREATE TABLE pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    seo_title TEXT,
    seo_description TEXT,
    published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. sections
CREATE TABLE sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    page_id UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
    title TEXT,
    subtitle TEXT,
    description TEXT,
    image TEXT,
    button_text TEXT,
    button_link TEXT,
    "order" INTEGER DEFAULT 0,
    visible BOOLEAN DEFAULT true,
    published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. service_categories
CREATE TABLE service_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. services
CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES service_categories(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    short_description TEXT,
    full_description TEXT,
    icon TEXT,
    image TEXT,
    featured BOOLEAN DEFAULT false,
    published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. portfolio_categories
CREATE TABLE portfolio_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. portfolio_projects
CREATE TABLE portfolio_projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES portfolio_categories(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    client TEXT,
    technologies TEXT[],
    completion_date DATE,
    live_url TEXT,
    github_url TEXT,
    featured BOOLEAN DEFAULT false,
    published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. portfolio_media
CREATE TABLE portfolio_media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES portfolio_projects(id) ON DELETE CASCADE,
    media_type TEXT CHECK (media_type IN ('image', 'video')),
    url TEXT NOT NULL,
    title TEXT,
    description TEXT,
    is_thumbnail BOOLEAN DEFAULT false,
    "order" INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. course_categories
CREATE TABLE course_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. courses
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES course_categories(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    instructor TEXT,
    thumbnail TEXT,
    preview_video TEXT,
    short_description TEXT,
    full_description TEXT,
    price NUMERIC(10, 2) DEFAULT 0,
    duration TEXT,
    level TEXT CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    language TEXT DEFAULT 'English',
    featured BOOLEAN DEFAULT false,
    published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. media_files
CREATE TABLE media_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL,
    folder TEXT DEFAULT '/',
    uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. contact_messages
CREATE TABLE contact_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'replied', 'closed')),
    read BOOLEAN DEFAULT false,
    archived BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. testimonials
CREATE TABLE testimonials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    company TEXT,
    role TEXT,
    photo TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    testimonial TEXT NOT NULL,
    featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. partners
CREATE TABLE partners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    logo TEXT NOT NULL,
    website TEXT,
    "order" INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. faq
CREATE TABLE faq (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    "order" INTEGER DEFAULT 0,
    published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. blog_categories
CREATE TABLE blog_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 19. blog_posts
CREATE TABLE blog_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    cover_image TEXT,
    category_id UUID REFERENCES blog_categories(id) ON DELETE SET NULL,
    author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    featured BOOLEAN DEFAULT false,
    published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 20. visitor_logs (Future Ready)
CREATE TABLE visitor_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ip_address TEXT,
    user_agent TEXT,
    path TEXT,
    referer TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 21. activity_logs (Future Ready)
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action TEXT NOT NULL,
    table_name TEXT,
    record_id UUID,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Triggers: update_updated_at_column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply update trigger to all relevant tables
DO $$ 
DECLARE
    tbl TEXT;
BEGIN
    FOR tbl IN 
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
          AND tablename NOT IN ('activity_logs', 'visitor_logs') 
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS update_%I_updated_at ON %I', tbl, tbl);
        EXECUTE format('
            CREATE TRIGGER update_%I_updated_at
            BEFORE UPDATE ON %I
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
        ', tbl, tbl);
    END LOOP;
END $$;

-- Trigger: Automatically create profile on auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url, role, phone, bio)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
        NEW.raw_user_meta_data->>'avatar_url',
        'editor', -- Default role for new users
        NEW.raw_user_meta_data->>'phone',
        NEW.raw_user_meta_data->>'bio'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- Row Level Security (RLS) Configuration
-- =============================================

-- Helper function to safely drop all policies on a table
CREATE OR REPLACE FUNCTION drop_all_policies(table_name text)
RETURNS void AS $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN
        SELECT policyname FROM pg_policies WHERE tablename = table_name AND schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', policy_record.policyname, table_name);
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE theme_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE faq ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitor_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Flush existing policies
SELECT drop_all_policies('profiles');
SELECT drop_all_policies('website_settings');
SELECT drop_all_policies('theme_settings');
SELECT drop_all_policies('pages');
SELECT drop_all_policies('sections');
SELECT drop_all_policies('service_categories');
SELECT drop_all_policies('services');
SELECT drop_all_policies('portfolio_categories');
SELECT drop_all_policies('portfolio_projects');
SELECT drop_all_policies('portfolio_media');
SELECT drop_all_policies('course_categories');
SELECT drop_all_policies('courses');
SELECT drop_all_policies('media_files');
SELECT drop_all_policies('contact_messages');
SELECT drop_all_policies('testimonials');
SELECT drop_all_policies('partners');
SELECT drop_all_policies('faq');
SELECT drop_all_policies('blog_categories');
SELECT drop_all_policies('blog_posts');
SELECT drop_all_policies('visitor_logs');
SELECT drop_all_policies('activity_logs');

-- RLS Helper checks for Admin/Super Admin
-- To avoid infinite recursion, check auth.uid() directly against auth.users metadata role or profiles role
-- Profiles: Users can select/update own. Admins full CRUD.
CREATE POLICY "Profiles select policy" ON profiles FOR SELECT USING (
    auth.uid() = id OR 
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);
CREATE POLICY "Profiles update policy" ON profiles FOR UPDATE USING (
    auth.uid() = id OR 
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);
CREATE POLICY "Profiles admin manage policy" ON profiles FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Website Settings: Public read. Admins manage.
CREATE POLICY "Website settings public read" ON website_settings FOR SELECT USING (true);
CREATE POLICY "Website settings admin write" ON website_settings FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Theme Settings: Public read. Admins manage.
CREATE POLICY "Theme settings public read" ON theme_settings FOR SELECT USING (true);
CREATE POLICY "Theme settings admin write" ON theme_settings FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Pages: Public read published. Admins manage all.
CREATE POLICY "Pages public read" ON pages FOR SELECT USING (published = true);
CREATE POLICY "Pages admin manage" ON pages FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Sections: Public read visible + published. Admins manage all.
CREATE POLICY "Sections public read" ON sections FOR SELECT USING (visible = true AND published = true);
CREATE POLICY "Sections admin manage" ON sections FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Service Categories: Public read. Admins manage.
CREATE POLICY "Service categories public read" ON service_categories FOR SELECT USING (true);
CREATE POLICY "Service categories admin manage" ON service_categories FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Services: Public read published. Admins manage all.
CREATE POLICY "Services public read" ON services FOR SELECT USING (published = true);
CREATE POLICY "Services admin manage" ON services FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Portfolio Categories: Public read. Admins manage.
CREATE POLICY "Portfolio categories public read" ON portfolio_categories FOR SELECT USING (true);
CREATE POLICY "Portfolio categories admin manage" ON portfolio_categories FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Portfolio Projects: Public read published. Admins manage all.
CREATE POLICY "Portfolio projects public read" ON portfolio_projects FOR SELECT USING (published = true);
CREATE POLICY "Portfolio projects admin manage" ON portfolio_projects FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Portfolio Media: Public read. Admins manage.
CREATE POLICY "Portfolio media public read" ON portfolio_media FOR SELECT USING (true);
CREATE POLICY "Portfolio media admin manage" ON portfolio_media FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Course Categories: Public read. Admins manage.
CREATE POLICY "Course categories public read" ON course_categories FOR SELECT USING (true);
CREATE POLICY "Course categories admin manage" ON course_categories FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Courses: Public read published. Admins manage.
CREATE POLICY "Courses public read" ON courses FOR SELECT USING (published = true);
CREATE POLICY "Courses admin manage" ON courses FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Media Files: Public read. Authenticated users insert. Admins manage.
CREATE POLICY "Media files public read" ON media_files FOR SELECT USING (true);
CREATE POLICY "Media files authenticated insert" ON media_files FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Media files admin manage" ON media_files FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Contact Messages: Anonymous insert (for public contact form). Admins manage.
CREATE POLICY "Contact messages public insert" ON contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Contact messages admin manage" ON contact_messages FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Testimonials: Public read. Admins manage.
CREATE POLICY "Testimonials public read" ON testimonials FOR SELECT USING (true);
CREATE POLICY "Testimonials admin manage" ON testimonials FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Partners: Public read. Admins manage.
CREATE POLICY "Partners public read" ON partners FOR SELECT USING (true);
CREATE POLICY "Partners admin manage" ON partners FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- FAQ: Public read published. Admins manage.
CREATE POLICY "FAQ public read" ON faq FOR SELECT USING (published = true);
CREATE POLICY "FAQ admin manage" ON faq FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Blog Categories: Public read. Admins manage.
CREATE POLICY "Blog categories public read" ON blog_categories FOR SELECT USING (true);
CREATE POLICY "Blog categories admin manage" ON blog_categories FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Blog Posts: Public read published. Admins manage.
CREATE POLICY "Blog posts public read" ON blog_posts FOR SELECT USING (published = true);
CREATE POLICY "Blog posts admin manage" ON blog_posts FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Visitor Logs: Public insert. Admins select.
CREATE POLICY "Visitor logs public insert" ON visitor_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Visitor logs admin select" ON visitor_logs FOR SELECT USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);

-- Activity Logs: Admins full CRUD.
CREATE POLICY "Activity logs admin policy" ON activity_logs FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('super_admin', 'admin')
);
