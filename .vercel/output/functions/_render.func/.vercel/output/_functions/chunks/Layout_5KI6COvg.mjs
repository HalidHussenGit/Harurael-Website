import { e as createComponent, m as maybeRenderHead, g as addAttribute, r as renderTemplate, n as renderScript, k as renderComponent, h as createAstro, l as Fragment, o as renderSlot, p as renderHead } from './astro/server_90JeqF3R.mjs';
import 'piccolore';
/* empty css                         */
import 'clsx';
import { createClient } from '@supabase/supabase-js';

const $$Navbar = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${maybeRenderHead()}<header id="navbar" class="sticky top-0 z-50 bg-white/70 dark:bg-gray-950/70 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 transition-all duration-300"> <!-- Scroll Progress Indicator --> <div class="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-yellow-500 to-yellow-600 transition-all duration-75" id="scrollProgress" style="width: 0%"></div> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="flex items-center justify-between h-20 transition-all duration-300" id="navbarContainer"> <!-- Logo --> <a href="/" class="flex items-center gap-3 group"> <div class="relative"> <!-- Gold glow on hover --> <div class="absolute inset-0 rounded-full bg-yellow-400/30 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500 scale-110"></div> <img src="/harurael_logo-removebg-preview.png" alt="Harurael Logo" class="relative h-10 w-auto object-contain group-hover:scale-110 transition-transform duration-300 drop-shadow-[0_0_6px_rgba(234,179,8,0.4)]"> </div> <span class="text-xl font-bold text-gray-900 dark:text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-yellow-400 group-hover:to-yellow-600 transition-all duration-300">Harurael</span> </a> <!-- Desktop Navigation --> <nav class="hidden md:flex items-center gap-8"> ${["Home", "About", "Services", "Portfolio", "Courses", "FAQ"].map((item) => {
    const path = item === "Home" ? "/" : `/${item.toLowerCase()}`;
    return renderTemplate`<a${addAttribute(path, "href")} class="relative text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors py-2 group"> ${item} <span class="absolute bottom-0 left-0 w-0 h-[2px] bg-yellow-500 group-hover:w-full transition-all duration-300 ease-out"></span> </a>`;
  })} </nav> <div class="hidden md:flex items-center gap-4"> <!-- Dark/Light Mode Toggle --> <button id="darkModeToggle" aria-label="Toggle dark mode" class="p-3 rounded-xl bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-95 shadow-sm"> <svg id="sunIcon" class="w-5 h-5 text-gray-700 dark:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path> </svg> <svg id="moonIcon" class="w-5 h-5 text-yellow-300 hidden dark:block" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path> </svg> </button> <a href="/contact" class="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/30 hover:-translate-y-0.5 active:translate-y-0">
Contact Us
</a> </div> <!-- Mobile Menu Button --> <button id="mobileMenuToggle" aria-label="Toggle mobile menu" class="md:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"> <svg class="w-7 h-7 text-gray-900 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path> </svg> </button> </div> </div> <!-- Mobile Menu --> <div id="mobileMenu" class="md:hidden hidden bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800 transition-all duration-300"> <div class="px-4 py-4 space-y-3"> <a href="/" class="block text-gray-900 dark:text-white hover:text-yellow-600 dark:hover:text-yellow-400 font-medium py-2">Home</a> <a href="/about" class="block text-gray-900 dark:text-white hover:text-yellow-600 dark:hover:text-yellow-400 font-medium py-2">About</a> <a href="/services" class="block text-gray-900 dark:text-white hover:text-yellow-600 dark:hover:text-yellow-400 font-medium py-2">Services</a> <a href="/portfolio" class="block text-gray-900 dark:text-white hover:text-yellow-600 dark:hover:text-yellow-400 font-medium py-2">Portfolio</a> <a href="/courses" class="block text-gray-900 dark:text-white hover:text-yellow-600 dark:hover:text-yellow-400 font-medium py-2">Courses</a> <a href="/faq" class="block text-gray-900 dark:text-white hover:text-yellow-600 dark:hover:text-yellow-400 font-medium py-2">FAQ</a> <div class="flex items-center gap-3 pt-2 border-t border-gray-100 dark:border-gray-800 mt-2"> <button id="darkModeToggleMobile" aria-label="Toggle dark mode" class="p-3 rounded-xl bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-95 shadow-sm"> <svg class="w-5 h-5 text-gray-700 dark:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path> </svg> <svg class="w-5 h-5 text-yellow-300 hidden dark:block" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path> </svg> </button> <a href="/contact" class="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-center px-5 py-3 rounded-xl font-semibold">
Contact Us
</a> </div> </div> </div> </header> ${renderScript($$result, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/components/Navbar.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/components/Navbar.astro", void 0);

const supabaseUrl = "https://swcsabvkdlaubvixnjlk.supabase.co";
const supabaseKey = "sb_publishable_lwWhJ44S-ogd2-vAh0fhBQ_0ift9JlA";
const supabase = createClient(supabaseUrl, supabaseKey);
async function getWebsiteSettings() {
  const { data, error } = await supabase.from("website_settings").select("*").limit(1).maybeSingle();
  if (error) {
    console.error("[services] getWebsiteSettings:", error.message);
    return null;
  }
  return data;
}
async function getPageBySlug(slug) {
  const { data, error } = await supabase.from("pages").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  if (error) {
    console.error(`[services] getPageBySlug(${slug}):`, error.message);
    return null;
  }
  return data;
}
async function getPageSections(slug) {
  const page = await getPageBySlug(slug);
  if (!page) return [];
  const { data, error } = await supabase.from("sections").select("*").eq("page_id", page.id).eq("visible", true).eq("published", true).order("order", { ascending: true });
  if (error) {
    console.error(`[services] getPageSections(${slug}):`, error.message);
    return [];
  }
  return data ?? [];
}
async function getServices() {
  const { data, error } = await supabase.from("services").select(`
      id, title, slug, description, content, icon_name, image_url, is_featured, status,
      category:service_categories(id, name, slug, description)
    `).eq("status", "published").order("created_at", { ascending: true });
  if (error) {
    console.error("[services] getServices:", error.message);
    return [];
  }
  return (data ?? []).map((s) => ({
    ...s,
    short_description: s.description,
    full_description: s.content,
    icon: s.icon_name,
    image: s.image_url,
    featured: s.is_featured,
    published: s.status === "published"
  }));
}
async function getServiceCategories() {
  const { data, error } = await supabase.from("service_categories").select("*").order("name", { ascending: true });
  if (error) {
    console.error("[services] getServiceCategories:", error.message);
    return [];
  }
  return data ?? [];
}
async function getFeaturedServices() {
  const { data, error } = await supabase.from("services").select(`
      id, title, slug, description, icon_name, image_url, is_featured, status,
      category:service_categories(name)
    `).eq("status", "published").eq("is_featured", true).order("created_at", { ascending: true }).limit(6);
  if (error) {
    console.error("[services] getFeaturedServices:", error.message);
    return [];
  }
  return (data ?? []).map((s) => ({
    ...s,
    short_description: s.description,
    icon: s.icon_name,
    image: s.image_url,
    featured: s.is_featured,
    published: s.status === "published"
  }));
}
async function getServiceBySlug(slug) {
  const { data, error } = await supabase.from("services").select(`
      id, title, slug, description, content, icon_name, image_url, is_featured, status,
      category:service_categories(id, name, slug)
    `).eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) {
    console.error(`[services] getServiceBySlug(${slug}):`, error.message);
    return null;
  }
  if (!data) return null;
  return {
    ...data,
    short_description: data.description,
    full_description: data.content,
    icon: data.icon_name,
    image: data.image_url,
    featured: data.is_featured,
    published: data.status === "published"
  };
}
async function getPortfolioProjects(featuredOnly = false) {
  let query = supabase.from("portfolio_projects").select(`
      id, title, slug, description, client_name, technologies, completion_date,
      project_url, github_url, is_featured, status,
      category:portfolio_categories(id, name, slug),
      media:portfolio_media(id, url, is_thumbnail, media_type, "order")
    `).eq("status", "published");
  if (featuredOnly) query = query.eq("is_featured", true);
  const { data, error } = await query.order("created_at", { ascending: false }).limit(9);
  if (error) {
    console.error("[services] getPortfolioProjects:", error.message);
    return [];
  }
  return (data ?? []).map((p) => ({
    ...p,
    client: p.client_name,
    live_url: p.project_url,
    featured: p.is_featured,
    published: p.status === "published"
  }));
}
async function getPortfolioCategories() {
  const { data, error } = await supabase.from("portfolio_categories").select("*").order("name", { ascending: true });
  if (error) {
    console.error("[services] getPortfolioCategories:", error.message);
    return [];
  }
  return data ?? [];
}
async function getPortfolioProjectBySlug(slug) {
  const { data, error } = await supabase.from("portfolio_projects").select(`
      id, title, slug, description, client_name, technologies, completion_date,
      project_url, github_url, is_featured, status,
      category:portfolio_categories(id, name, slug),
      media:portfolio_media(id, url, is_thumbnail, media_type, "order")
    `).eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) {
    console.error(`[services] getPortfolioProjectBySlug(${slug}):`, error.message);
    return null;
  }
  if (!data) return null;
  return {
    ...data,
    client: data.client_name,
    live_url: data.project_url,
    featured: data.is_featured,
    published: data.status === "published"
  };
}
async function getCourses(featuredOnly = false) {
  let query = supabase.from("courses").select(`
      id, title, slug, instructor, thumbnail_url, description,
      price, duration, level, language, is_featured, status,
      category:course_categories(id, name, slug)
    `).eq("status", "published");
  if (featuredOnly) query = query.eq("is_featured", true);
  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) {
    console.error("[services] getCourses:", error.message);
    return [];
  }
  return (data ?? []).map((c) => ({
    ...c,
    thumbnail: c.thumbnail_url,
    short_description: c.description,
    featured: c.is_featured,
    published: c.status === "published"
  }));
}
async function getCourseBySlug(slug) {
  const { data, error } = await supabase.from("courses").select(`
      id, title, slug, instructor, thumbnail_url, description, full_description,
      price, duration, level, language, is_featured, status,
      category:course_categories(id, name, slug)
    `).eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) {
    console.error(`[services] getCourseBySlug(${slug}):`, error.message);
    return null;
  }
  if (!data) return null;
  return {
    ...data,
    thumbnail: data.thumbnail_url,
    short_description: data.description,
    featured: data.is_featured,
    published: data.status === "published"
  };
}
async function getTestimonials(featuredOnly = false) {
  let query = supabase.from("testimonials").select("id, name, company, role, photo, rating, testimonial, featured");
  if (featuredOnly) query = query.eq("featured", true);
  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) {
    console.error("[services] getTestimonials:", error.message);
    return [];
  }
  return data ?? [];
}
async function getPartners() {
  const { data, error } = await supabase.from("partners").select("id, name, logo, website").order("order", { ascending: true });
  if (error) {
    console.error("[services] getPartners:", error.message);
    return [];
  }
  return data ?? [];
}
async function getFAQs() {
  const { data, error } = await supabase.from("faq").select('id, question, answer, "order"').eq("published", true).order("order", { ascending: true });
  if (error) {
    console.error("[services] getFAQs:", error.message);
    return [];
  }
  return data ?? [];
}

const $$Astro$1 = createAstro();
const $$Footer = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$Footer;
  const { settings } = Astro2.props;
  const categories = await getServiceCategories();
  const companyName = settings?.company_name || "Harurael Digital Technologies";
  const companyDescription = settings?.company_description || "Innovative digital solutions for businesses, organizations, entrepreneurs, and individuals.";
  const email = settings?.email || "hello@harurael.com";
  const phone = "+251974516373";
  const address = "Addis Ababa, Bole";
  const copyright = settings?.copyright || `\xA9 ${(/* @__PURE__ */ new Date()).getFullYear()} Harurael Digital Technologies. All rights reserved.`;
  return renderTemplate`${maybeRenderHead()}<footer class="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-12 md:py-20"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="grid md:grid-cols-2 lg:grid-cols-5 gap-8 md:gap-12"> <!-- Company Info --> <div class="lg:col-span-2"> <a href="/" class="flex items-center gap-3 mb-6 group"> <div class="relative"> <div class="absolute inset-0 rounded-full bg-yellow-400/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div> <img src="/harurael_logo-removebg-preview.png" alt="Harurael Logo" class="relative h-10 w-auto object-contain drop-shadow-[0_0_6px_rgba(245,184,0,0.4)] group-hover:scale-110 transition-transform duration-300"> </div> <span class="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-yellow-600 dark:group-hover:text-yellow-400 transition-colors">${companyName.split(" ")[0]}</span> </a> <p class="text-gray-600 dark:text-gray-400 mb-8 max-w-md text-base md:text-lg"> ${companyDescription} </p> <!-- Social Links --> <div class="flex flex-wrap items-center gap-4"> <a href="#" aria-label="Twitter" class="w-12 h-12 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center border border-gray-200 dark:border-gray-700 hover:border-yellow-500 dark:hover:border-yellow-500 hover:text-yellow-600 dark:hover:text-yellow-400 transition-all hover:-translate-y-1"> <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"> <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"></path> </svg> </a> <a href="#" aria-label="Instagram" class="w-12 h-12 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center border border-gray-200 dark:border-gray-700 hover:border-yellow-500 dark:hover:border-yellow-500 hover:text-yellow-600 dark:hover:text-yellow-400 transition-all hover:-translate-y-1"> <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"> <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path> </svg> </a> <a href="#" aria-label="LinkedIn" class="w-12 h-12 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center border border-gray-200 dark:border-gray-700 hover:border-yellow-500 dark:hover:border-yellow-500 hover:text-yellow-600 dark:hover:text-yellow-400 transition-all hover:-translate-y-1"> <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"> <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"></path> </svg> </a> </div> </div> <!-- Quick Links --> <div> <h4 class="font-semibold text-gray-900 dark:text-white mb-4 md:mb-6 text-base md:text-lg">Company</h4> <ul class="space-y-3"> <li><a href="/about" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">About Us</a></li> <li><a href="/services" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">Services</a></li> <li><a href="/portfolio" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">Portfolio</a></li> <li><a href="/courses" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">Courses</a></li> <li><a href="/faq" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">FAQ</a></li> <li><a href="/contact" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">Contact</a></li> </ul> </div> <!-- Services --> <div> <h4 class="font-semibold text-gray-900 dark:text-white mb-4 md:mb-6 text-base md:text-lg">Services</h4> <ul class="space-y-3"> ${categories.length > 0 ? categories.slice(0, 5).map((cat) => renderTemplate`<li> <a${addAttribute(`/services#${cat.slug}`, "href")} class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base"> ${cat.name} </a> </li>`) : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": async ($$result2) => renderTemplate` <li><a href="/services" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">Software Development</a></li> <li><a href="/services" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">Website Development</a></li> <li><a href="/services" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">Mobile Applications</a></li> <li><a href="/services" class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base">AI Solutions</a></li> ` })}`} </ul> </div> <!-- Contact --> <div> <h4 class="font-semibold text-gray-900 dark:text-white mb-4 md:mb-6 text-base md:text-lg">Contact</h4> <ul class="space-y-3"> <li> <a${addAttribute(`mailto:${email}`, "href")} class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base break-all"> ${email} </a> </li> <li> <a${addAttribute(`tel:${phone}`, "href")} class="text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-sm md:text-base"> ${phone} </a> </li> <li class="text-gray-600 dark:text-gray-400 text-sm md:text-base break-words">${address}</li> </ul> </div> </div> <!-- Copyright --> <div class="mt-10 md:mt-16 pt-8 border-t border-gray-200 dark:border-gray-800"> <p class="text-gray-600 dark:text-gray-400 text-center text-sm"> ${copyright} </p> </div> </div> </footer>`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/components/Footer.astro", void 0);

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(cooked.slice()) }));
var _a;
const $$Astro = createAstro();
const $$Layout = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Layout;
  const settings = await getWebsiteSettings();
  const {
    title = settings?.company_name || "Harurael Digital Technologies",
    description = settings?.company_description || "Innovative digital solutions for businesses, organizations, entrepreneurs, and individuals."
  } = Astro2.props;
  const favicon = "/harurael_logo-removebg-preview.png";
  return renderTemplate(_a || (_a = __template(['<html lang="en" class="scroll-smooth"> <head><meta charset="UTF-8"><link rel="icon" type="image/png" sizes="32x32"', '><link rel="icon" type="image/png" sizes="48x48"', '><link rel="apple-touch-icon" sizes="180x180"', '><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="description"', "><title>", "</title><style>\n      @keyframes fadeInUp {\n        from {\n          opacity: 0;\n          transform: translateY(30px);\n        }\n        to {\n          opacity: 1;\n          transform: translateY(0);\n        }\n      }\n      .animate-fade-in-up {\n        animation: fadeInUp 0.6s ease-out forwards;\n      }\n      .scroll-animate {\n        opacity: 0;\n        transform: translateY(30px);\n        transition: opacity 0.6s ease-out, transform 0.6s ease-out;\n      }\n      .scroll-animate.visible {\n        opacity: 1;\n        transform: translateY(0);\n      }\n    </style><script>\n      // Initialize dark mode\n      (() => {\n        if (localStorage.getItem('darkMode') === 'true' ||\n            (!localStorage.getItem('darkMode') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {\n          document.documentElement.classList.add('dark');\n        }\n      })();\n    <\/script>", '</head> <body class="bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300 overflow-x-hidden"> ', ' <main class="min-h-screen"> ', " </main> ", " <script>\n      // Scroll animations\n      const observerOptions = {\n        threshold: 0.1,\n        rootMargin: '0px 0px -50px 0px'\n      };\n\n      const observer = new IntersectionObserver((entries) => {\n        entries.forEach((entry, index) => {\n          if (entry.isIntersecting) {\n            setTimeout(() => {\n              entry.target.classList.add('visible');\n            }, index * 100);\n          }\n        });\n      }, observerOptions);\n\n      window.scrollAnimObserver = observer;\n\n      document.addEventListener('DOMContentLoaded', () => {\n        const animateElements = document.querySelectorAll('.scroll-animate');\n        animateElements.forEach(el => observer.observe(el));\n      });\n    <\/script> </body> </html>"])), addAttribute(favicon, "href"), addAttribute(favicon, "href"), addAttribute(favicon, "href"), addAttribute(description, "content"), title, renderHead(), renderComponent($$result, "Navbar", $$Navbar, {}), renderSlot($$result, $$slots["default"]), renderComponent($$result, "Footer", $$Footer, { "settings": settings }));
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/layouts/Layout.astro", void 0);

export { $$Layout as $, getPageSections as a, getWebsiteSettings as b, getCourseBySlug as c, getCourses as d, getFAQs as e, getFeaturedServices as f, getPageBySlug as g, getPortfolioProjects as h, getTestimonials as i, getPartners as j, getPortfolioProjectBySlug as k, getPortfolioCategories as l, getServiceBySlug as m, getServices as n, getServiceCategories as o };
