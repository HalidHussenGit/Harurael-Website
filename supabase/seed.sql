-- Seed data for Harurael Digital Technologies Platform

-- 1. Insert Global Website Settings
INSERT INTO website_settings (company_name, company_description, logo, favicon, email, phone, address, copyright, maintenance_mode, business_hours)
VALUES (
    'Harurael Digital Technologies',
    'Advanced agentic AI, enterprise software design, and next-generation cloud infrastructure architectures.',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/website/logo.png',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/website/favicon.ico',
    'hello@harurael.com',
    '+1 (555) 723-8822',
    '200 Pioneer Square, Seattle, WA 98104',
    '© 2026 Harurael Digital Technologies. All rights reserved.',
    false,
    '{"monday": "9:00 AM - 6:00 PM", "tuesday": "9:00 AM - 6:00 PM", "wednesday": "9:00 AM - 6:00 PM", "thursday": "9:00 AM - 6:00 PM", "friday": "9:00 AM - 6:00 PM", "saturday": "10:00 AM - 4:00 PM", "sunday": "Closed"}'::jsonb
);

-- 2. Insert Default Theme Settings
INSERT INTO theme_settings (primary_color, secondary_color, accent_color, font_family, border_radius, dark_mode_enabled)
VALUES (
    '#f59e0b', -- Amber Accent
    '#1c1917', -- Stone Dark Sidebar
    '#f5f5f4', -- Stone Light Background
    'Plus Jakarta Sans, sans-serif',
    '0.75rem',
    true
);

-- 3. Insert Pages
INSERT INTO pages (title, slug, seo_title, seo_description, published) VALUES
('Home', 'home', 'Harurael | Autonomous Intelligence & Digital Systems', 'Intelligent enterprise platforms, automated operations, and cognitive tools built for high growth industries.', true),
('About', 'about', 'About Us | The Vision of Harurael Digital Technologies', 'Pioneering next-generation business operational systems and enterprise automation tooling.', true),
('Services', 'services', 'Our Services | Cloud Infrastructure & Agentic AI Solutions', 'Tailored system engineering, cloud virtualization, multi-agent frameworks, and operations design.', true),
('Portfolio', 'portfolio', 'Client Case Studies & Virtual Systems Portfolio', 'Discover completed cloud clusters, automations, custom platforms, and custom ERP integrations.', true),
('Courses', 'courses', 'Harurael Academy | Deep Technical Courses', 'Become a systems engineer with our specialized course paths in Kubernetes, Postgres database design, and Agentic AI engineering.', true),
('FAQ', 'faq', 'Frequently Asked Questions | Harurael Support', 'Quick responses regarding support tickets, billing, course syllabus, and bespoke client engineering.', true),
('Contact', 'contact', 'Connect with Harurael Digital Solutions', 'Schedule a consultation with our system architects today.', true);

-- 4. Insert Sections for Home Page
INSERT INTO sections (page_id, title, subtitle, description, image, button_text, button_link, "order", visible, published)
VALUES 
(
    (SELECT id FROM pages WHERE slug = 'home'),
    'Intelligent Software Orchestration',
    'Enterprise Operating Systems',
    'We engineer cognitive, autonomous business architectures and custom cloud infrastructures for next-gen operations. Automate your back-office with AI agents.',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/website/hero-home.jpg',
    'Consult an Architect',
    '/contact',
    1,
    true,
    true
),
(
    (SELECT id FROM pages WHERE slug = 'home'),
    'Pioneering Autonomous Business Workflows',
    'Strategic Operational Advantages',
    'We move companies past simple integrations into fully automated agent loops that execute tasks, monitor metrics, and self-correct with precision.',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/website/details-home.jpg',
    'Explore Our Work',
    '/portfolio',
    2,
    true,
    true
);

-- 5. Insert Service Categories
INSERT INTO service_categories (name, slug, description) VALUES
('Enterprise AI & Autopilot', 'ai-autopilot', 'Cognitive agents, workflow automation loops, and custom LLM tuning.'),
('Cloud Systems Architecture', 'cloud-infrastructure', 'Highly-available Kubernetes clusters, distributed database scaling, and DevOps pipelines.'),
('Custom Platforms', 'custom-platforms', 'Bespoke dashboards, WordPress/Webflow replacements, and enterprise operations panels.');

-- 6. Insert Services
INSERT INTO services (category_id, title, slug, short_description, full_description, icon, image, featured, published)
VALUES
(
    (SELECT id FROM service_categories WHERE slug = 'ai-autopilot'),
    'Multi-Agent System Orchestration',
    'agent-orchestration',
    'Deploy specialized AI agents that interact with your APIs, databases, and third-party tools to handle operations.',
    'We design and host complete multi-agent workflows using LangGraph and custom state machines. These agents monitor support queues, parse emails, generate database records, and run internal analytics without manual supervision.',
    'Cpu',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/website/services-agent.jpg',
    true,
    true
),
(
    (SELECT id FROM service_categories WHERE slug = 'cloud-infrastructure'),
    'High-Performance Database Scaling',
    'database-scaling',
    'Design resilient PostgreSQL, Supabase, and distributed Redis clusters with zero-downtime replication.',
    'We analyze your queries, set up pgBouncer load pool management, establish point-in-time recovery (PITR) backups, configure logical replication, and write secure Row-Level Security (RLS) policies.',
    'Database',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/website/services-db.jpg',
    true,
    true
);

-- 7. Insert Portfolio Categories
INSERT INTO portfolio_categories (name, slug, description) VALUES
('AI Integration', 'ai-integration', 'Systems featuring deep LLM cognitive integration.'),
('Cloud & Infrastructure', 'cloud-infra', 'DevOps, scaling, cluster orchestration, and virtualization.');

-- 8. Insert Portfolio Projects
INSERT INTO portfolio_projects (category_id, title, slug, description, client, technologies, completion_date, live_url, github_url, featured, published)
VALUES
(
    (SELECT id FROM portfolio_categories WHERE slug = 'ai-integration'),
    'Autonomous Customer Response Autopilot',
    'customer-autopilot',
    'Engineered an autonomous email and support ticketing agent pipeline that resolved 64% of incoming customer requests with zero human input.',
    'NovaCorp Logistics',
    ARRAY['LangGraph', 'FastAPI', 'PostgreSQL', 'OpenAI API', 'Docker'],
    '2026-03-15',
    'https://nova-autopilot.demo.harurael.com',
    'https://github.com/harurael/nova-autopilot',
    true,
    true
);

-- 9. Insert Course Categories
INSERT INTO course_categories (name, slug, description) VALUES
('Systems Engineering', 'systems-engineering', 'Advanced training on bare-metal systems, virtualization, and database engines.'),
('AI Engineering', 'ai-engineering', 'Build production-ready LLM pipelines, RAG systems, and autonomous agent loops.');

-- 10. Insert Courses
INSERT INTO courses (category_id, title, slug, instructor, thumbnail, preview_video, short_description, full_description, price, duration, level, language, featured, published)
VALUES
(
    (SELECT id FROM course_categories WHERE slug = 'systems-engineering'),
    'Advanced PostgreSQL & Supabase Architecture',
    'postgres-supabase-arch',
    'Alex Harurael',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/courses/postgres-thumb.jpg',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/courses/postgres-preview.mp4',
    'Master advanced relational schema design, query optimization, triggers, custom PL/pgSQL functions, and security policies.',
    'This masterclass covers everything you need to scale relational systems to millions of transactions: partitioning, connection pooling with pgBouncer, custom schema migrations, replication topologies, index strategies, and building secure RLS rules.',
    299.00,
    '24 Hours (4 Weeks)',
    'advanced',
    'English',
    true,
    true
);

-- 11. Insert FAQs
INSERT INTO faq (question, answer, "order", published) VALUES
('What is Harurael Digital Technologies?', 'Harurael is a systems engineering and AI consultancy that builds bespoke digital architectures and enterprise operating software.', 1, true),
('Do you offer custom integrations?', 'Yes, we specialize in custom ERP, CRM, database, and multi-agent system development tailored to your stack.', 2, true);

-- 12. Insert Testimonials
INSERT INTO testimonials (name, company, role, photo, rating, testimonial, featured)
VALUES (
    'Sarah Jenkins',
    'Acme Logistics',
    'VP of Operations',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/avatars/sarah.jpg',
    5,
    'Harurael completely redesigned our dispatch system. The automated agents saved us over 30 hours of manual log work per week.',
    true
);

-- 13. Insert Partners
INSERT INTO partners (name, logo, website, "order") VALUES
('Vercel', 'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/website/vercel.png', 'https://vercel.com', 1),
('Supabase', 'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/website/supabase.png', 'https://supabase.com', 2);

-- 14. Insert Blog Categories
INSERT INTO blog_categories (name, slug, description) VALUES
('AI & Automation', 'ai-automation', 'Guides and thought leadership about agentic workflows.'),
('Database Performance', 'db-performance', 'Deep dives into SQL profiling and scaling PostgreSQL.');

-- 15. Insert Blog Posts
INSERT INTO blog_posts (title, slug, content, excerpt, cover_image, category_id, author_id, featured, published)
VALUES (
    'Scaling RLS Policies in Multi-Tenant PostgreSQL Databases',
    'scaling-rls-postgresql',
    'PostgreSQL Row Level Security (RLS) is an incredibly powerful mechanism for multi-tenant isolation. However, if your policies execute subqueries on every SELECT statement, performance will degrade rapidly. In this article, we look at caching tenant IDs inside session variables...',
    'Learn how to write optimized RLS policies that maintain sub-millisecond query performance as your databases scale.',
    'https://swcsabvkdlaubvixnjlk.supabase.co/storage/v1/object/public/portfolio/blog-rls.jpg',
    (SELECT id FROM blog_categories WHERE slug = 'db-performance'),
    null, -- Assigned when authors are set up
    true,
    true
);
