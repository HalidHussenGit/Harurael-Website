/**
 * Harurael Digital Technologies
 * Supabase Data Services — Public Website
 *
 * All database queries for the public website live here.
 * Do NOT write raw Supabase queries inside page/component files.
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL
  || import.meta.env.NEXT_PUBLIC_SUPABASE_URL
  || 'https://swcsabvkdlaubvixnjlk.supabase.co';

const supabaseKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY
  || import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  || 'sb_publishable_lwWhJ44S-ogd2-vAh0fhBQ_0ift9JlA';

// Singleton Supabase client for SSR (Astro server-side)
const supabase = createClient(supabaseUrl, supabaseKey);

// ─────────────────────────────────────────────
// WEBSITE SETTINGS
// ─────────────────────────────────────────────

export async function getWebsiteSettings() {
  const { data, error } = await supabase
    .from('website_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('[services] getWebsiteSettings:', error.message);
    return null;
  }
  return data;
}

// ─────────────────────────────────────────────
// THEME SETTINGS
// ─────────────────────────────────────────────

export async function getThemeSettings() {
  const { data, error } = await supabase
    .from('theme_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('[services] getThemeSettings:', error.message);
    return null;
  }
  return data;
}

// ─────────────────────────────────────────────
// PAGES & SECTIONS
// ─────────────────────────────────────────────

export async function getPageBySlug(slug: string) {
  const { data, error } = await supabase
    .from('pages')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (error) {
    console.error(`[services] getPageBySlug(${slug}):`, error.message);
    return null;
  }
  return data;
}

export async function getPageSections(slug: string) {
  const page = await getPageBySlug(slug);
  if (!page) return [];

  const { data, error } = await supabase
    .from('sections')
    .select('*')
    .eq('page_id', page.id)
    .eq('visible', true)
    .eq('published', true)
    .order('order', { ascending: true });

  if (error) {
    console.error(`[services] getPageSections(${slug}):`, error.message);
    return [];
  }
  return data ?? [];
}

// ─────────────────────────────────────────────
// SERVICES
// ─────────────────────────────────────────────

export async function getServices() {
  const { data, error } = await supabase
    .from('services')
    .select(`
      id, title, slug, short_description, full_description, icon, image, featured, published,
      category:service_categories(id, name, slug, description)
    `)
    .eq('published', true)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[services] getServices:', error.message);
    return [];
  }
  return data ?? [];
}

export async function getServiceCategories() {
  const { data, error } = await supabase
    .from('service_categories')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('[services] getServiceCategories:', error.message);
    return [];
  }
  return data ?? [];
}

export async function getFeaturedServices() {
  const { data, error } = await supabase
    .from('services')
    .select(`
      id, title, slug, short_description, icon, image,
      category:service_categories(name)
    `)
    .eq('published', true)
    .eq('featured', true)
    .order('created_at', { ascending: true })
    .limit(6);

  if (error) {
    console.error('[services] getFeaturedServices:', error.message);
    return [];
  }
  return data ?? [];
}

export async function getServiceBySlug(slug: string) {
  const { data, error } = await supabase
    .from('services')
    .select(`
      id, title, slug, short_description, full_description, icon, image, published,
      category:service_categories(id, name, slug)
    `)
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (error) {
    console.error(`[services] getServiceBySlug(${slug}):`, error.message);
    return null;
  }
  return data;
}

// ─────────────────────────────────────────────
// PORTFOLIO
// ─────────────────────────────────────────────

export async function getPortfolioProjects(featuredOnly = false) {
  let query = supabase
    .from('portfolio_projects')
    .select(`
      id, title, slug, description, client, technologies, completion_date,
      live_url, github_url, featured, published,
      category:portfolio_categories(id, name, slug),
      media:portfolio_media(id, url, is_thumbnail, media_type, "order")
    `)
    .eq('published', true);

  if (featuredOnly) query = query.eq('featured', true);

  const { data, error } = await query.order('created_at', { ascending: false }).limit(9);

  if (error) {
    console.error('[services] getPortfolioProjects:', error.message);
    return [];
  }
  return data ?? [];
}

export async function getPortfolioCategories() {
  const { data, error } = await supabase
    .from('portfolio_categories')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('[services] getPortfolioCategories:', error.message);
    return [];
  }
  return data ?? [];
}

export async function getPortfolioProjectBySlug(slug: string) {
  const { data, error } = await supabase
    .from('portfolio_projects')
    .select(`
      id, title, slug, description, client, technologies, completion_date,
      live_url, github_url, featured, published,
      category:portfolio_categories(id, name, slug),
      media:portfolio_media(id, url, is_thumbnail, media_type, "order")
    `)
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (error) {
    console.error(`[services] getPortfolioProjectBySlug(${slug}):`, error.message);
    return null;
  }
  return data;
}

// ─────────────────────────────────────────────
// COURSES
// ─────────────────────────────────────────────

export async function getCourses(featuredOnly = false) {
  let query = supabase
    .from('courses')
    .select(`
      id, title, slug, instructor, thumbnail, short_description,
      price, duration, level, language, featured, published,
      category:course_categories(id, name, slug)
    `)
    .eq('published', true);

  if (featuredOnly) query = query.eq('featured', true);

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('[services] getCourses:', error.message);
    return [];
  }
  return data ?? [];
}

export async function getCourseCategories() {
  const { data, error } = await supabase
    .from('course_categories')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('[services] getCourseCategories:', error.message);
    return [];
  }
  return data ?? [];
}

export async function getCourseBySlug(slug: string) {
  const { data, error } = await supabase
    .from('courses')
    .select(`
      id, title, slug, instructor, thumbnail, short_description, full_description,
      price, duration, level, language, featured, published,
      category:course_categories(id, name, slug)
    `)
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (error) {
    console.error(`[services] getCourseBySlug(${slug}):`, error.message);
    return null;
  }
  return data;
}

// ─────────────────────────────────────────────
// TESTIMONIALS
// ─────────────────────────────────────────────

export async function getTestimonials(featuredOnly = false) {
  let query = supabase
    .from('testimonials')
    .select('id, name, company, role, photo, rating, testimonial, featured');

  if (featuredOnly) query = query.eq('featured', true);

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('[services] getTestimonials:', error.message);
    return [];
  }
  return data ?? [];
}

// ─────────────────────────────────────────────
// PARTNERS
// ─────────────────────────────────────────────

export async function getPartners() {
  const { data, error } = await supabase
    .from('partners')
    .select('id, name, logo, website')
    .order('order', { ascending: true });

  if (error) {
    console.error('[services] getPartners:', error.message);
    return [];
  }
  return data ?? [];
}

// ─────────────────────────────────────────────
// FAQ
// ─────────────────────────────────────────────

export async function getFAQs() {
  const { data, error } = await supabase
    .from('faq')
    .select('id, question, answer, "order"')
    .eq('published', true)
    .order('order', { ascending: true });

  if (error) {
    console.error('[services] getFAQs:', error.message);
    return [];
  }
  return data ?? [];
}

// ─────────────────────────────────────────────
// CONTACT
// ─────────────────────────────────────────────

/**
 * Submits a contact message to the contact_messages table.
 * Returns null on success, error message string on failure.
 */
export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string | null> {
  const { error } = await supabase
    .from('contact_messages')
    .insert([{
      name: payload.name,
      email: payload.email,
      subject: payload.subject,
      message: payload.message,
      status: 'pending',
      read: false,
    }]);

  if (error) {
    console.error('[services] submitContactMessage:', error.message);
    return error.message;
  }
  return null;
}
