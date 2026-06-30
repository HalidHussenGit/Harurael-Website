-- ═══════════════════════════════════════════════════════════════════════
-- INSERT DYNAMIC SERVICES DATA
--
-- This script inserts the 6 core company services into the database
-- to connect to both the public website and the Harurael Control Center.
-- ═══════════════════════════════════════════════════════════════════════

-- Ensure a default category exists for services
INSERT INTO service_categories (name, slug, description)
VALUES ('Core Services', 'core-services', 'Our core digital technology service offerings.')
ON CONFLICT (slug) DO NOTHING;

-- Insert the 6 premium services requested by the user
INSERT INTO services (category_id, title, slug, short_description, full_description, icon, featured, published)
VALUES
(
  (SELECT id FROM service_categories WHERE slug = 'core-services' LIMIT 1),
  'Software Development',
  'software-development',
  'Custom software solutions designed to streamline operations, automate workflows, and accelerate business growth.',
  'Harurael Digital Technologies develops secure, scalable, and high-performance software tailored to your organization''s unique needs. Whether you''re a startup building your first product or an established business modernizing legacy systems, we deliver reliable software engineered for long-term success. Our development process emphasizes quality, security, maintainability, and user experience from planning to deployment.',
  '💻',
  true,
  true
),
(
  (SELECT id FROM service_categories WHERE slug = 'core-services' LIMIT 1),
  'Web Development',
  'web-development',
  'Modern, responsive, and SEO-optimized websites that strengthen your digital presence.',
  'We create professional websites ranging from corporate platforms and e-commerce stores to custom web applications. Every website is built with responsive design, fast performance, strong security, and an intuitive user experience to help businesses attract customers, build credibility, and grow online.',
  '🌐',
  true,
  true
),
(
  (SELECT id FROM service_categories WHERE slug = 'core-services' LIMIT 1),
  'Mobile Application Development',
  'mobile-app-development',
  'Native and cross-platform mobile applications for Android and iOS.',
  'Our team designs and develops powerful mobile applications that deliver seamless user experiences across devices. From business management apps to customer-facing platforms, we build scalable, secure, and feature-rich applications that help organizations engage users and increase productivity.',
  '📱',
  true,
  true
),
(
  (SELECT id FROM service_categories WHERE slug = 'core-services' LIMIT 1),
  'UI/UX Design',
  'ui-ux-design',
  'User-centered interface and experience design that transforms ideas into intuitive digital products.',
  'Exceptional products begin with exceptional design. We research user behavior, create wireframes, develop interactive prototypes, and design modern interfaces that are visually appealing and easy to use. Our design process focuses on improving usability, accessibility, and customer satisfaction.',
  '🎨',
  true,
  true
),
(
  (SELECT id FROM service_categories WHERE slug = 'core-services' LIMIT 1),
  'Artificial Intelligence Solutions',
  'ai-solutions',
  'Intelligent AI solutions that automate processes, improve decision-making, and unlock new business opportunities.',
  'We help organizations leverage Artificial Intelligence to solve real-world business challenges. Our AI services include intelligent chatbots, automation systems, recommendation engines, predictive analytics, document processing, and custom AI-powered applications designed to improve efficiency and innovation.',
  '🤖',
  true,
  true
),
(
  (SELECT id FROM service_categories WHERE slug = 'core-services' LIMIT 1),
  'Cloud Solutions & Infrastructure',
  'cloud-solutions-infrastructure',
  'Reliable cloud infrastructure and deployment solutions for secure and scalable digital operations.',
  'We assist businesses in migrating, deploying, and managing applications in the cloud. Our cloud services improve reliability, scalability, security, and operational efficiency while reducing infrastructure costs. We implement best practices for cloud architecture, monitoring, backups, and disaster recovery.',
  '☁️',
  true,
  true
)
ON CONFLICT (slug) DO UPDATE
SET
  title = EXCLUDED.title,
  short_description = EXCLUDED.short_description,
  full_description = EXCLUDED.full_description,
  icon = EXCLUDED.icon,
  published = EXCLUDED.published,
  featured = EXCLUDED.featured;
