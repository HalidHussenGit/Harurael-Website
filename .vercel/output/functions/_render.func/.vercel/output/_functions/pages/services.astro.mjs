/* empty css                                 */
import { e as createComponent, k as renderComponent, n as renderScript, r as renderTemplate, m as maybeRenderHead, g as addAttribute } from '../chunks/astro/server_90JeqF3R.mjs';
import 'piccolore';
import { n as getServices, o as getServiceCategories, $ as $$Layout } from '../chunks/Layout_5KI6COvg.mjs';
export { renderers } from '../renderers.mjs';

const $$Index = createComponent(async ($$result, $$props, $$slots) => {
  const [services, categories] = await Promise.all([
    getServices(),
    getServiceCategories()
  ]);
  const serviceIcons = ["\u{1F4BB}", "\u{1F310}", "\u{1F4F1}", "\u{1F3A8}", "\u{1F916}", "\u{1F680}", "\u{1F4CA}", "\u{1F4C8}", "\u{1F512}", "\u{1F3A5}"];
  const fallbackServiceImages = [
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80"
  ];
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "Services - Harurael Digital Technologies", "description": "Comprehensive digital solutions tailored to your unique business needs." }, { "default": async ($$result2) => renderTemplate`  ${maybeRenderHead()}<section class="bg-gray-50 dark:bg-gray-900 py-20"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="text-center"> <h1 class="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
Our Services
</h1> <p class="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
Comprehensive digital solutions tailored to your unique business needs.
</p> </div> </div> </section>  ${categories.length > 1 && renderTemplate`<section class="py-6 md:py-8 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 sticky top-16 md:top-20 z-10"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="flex flex-wrap gap-2 md:gap-3 justify-center"> <button class="category-btn active px-5 py-2 rounded-lg bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium transition-all" data-category="all">
All Services
</button> ${categories.map((cat) => renderTemplate`<button class="category-btn px-5 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"${addAttribute(cat.slug, "data-category")}> ${cat.name} </button>`)} </div> </div> </section>`} ${services.length > 0 ? renderTemplate`<section class="py-12 md:py-20"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="space-y-10 md:space-y-16" id="servicesContainer"> ${services.map((service, i) => renderTemplate`<div class="service-item grid lg:grid-cols-2 gap-8 lg:gap-12 items-center scroll-animate"${addAttribute(service.category?.slug || "uncategorized", "data-category")}> <div${addAttribute(`order-first ${i % 2 !== 0 ? "lg:order-last" : ""}`, "class")}> <img${addAttribute(service.image || fallbackServiceImages[i % fallbackServiceImages.length], "src")}${addAttribute(service.title, "alt")} class="rounded-2xl w-full shadow-sm border border-gray-200 dark:border-gray-800 object-cover h-48 sm:h-72" loading="lazy"${addAttribute(`this.onerror=null; this.src='${fallbackServiceImages[i % fallbackServiceImages.length]}';`, "onerror")}> </div> <div> <div class="flex items-center gap-3 mb-4"> <span class="text-4xl">${service.icon || serviceIcons[i % serviceIcons.length]}</span> ${service.category?.name && renderTemplate`<span class="text-sm text-yellow-600 dark:text-yellow-400 font-medium bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1 rounded-full"> ${service.category.name} </span>`} </div> <h2 class="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-4">${service.title}</h2> <p class="text-gray-600 dark:text-gray-400 mb-6">${service.short_description}</p> ${service.full_description && renderTemplate`<div class="mb-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800"> <p class="text-gray-600 dark:text-gray-400 text-sm">${service.full_description}</p> </div>`} <div class="flex flex-wrap gap-3"> ${service.slug && renderTemplate`<a${addAttribute(`/services/${service.slug}`, "href")} class="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-gray-900 font-bold px-6 py-3 rounded-xl transition-all shadow-md hover:-translate-y-0.5">
Learn More
<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3"></path> </svg> </a>`} <a href="/contact" class="inline-flex items-center bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors">
Discuss Project
</a> </div> </div> </div>`)} </div> </div> </section>` : renderTemplate`<section class="py-32"> <div class="max-w-xl mx-auto px-4 text-center"> <div class="text-6xl mb-6">🚀</div> <img${addAttribute(fallbackServiceImages[0], "src")} alt="Digital services workspace" class="w-full h-72 object-cover rounded-2xl mb-8 border border-gray-200 dark:border-gray-800 shadow-sm" loading="lazy"> <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">Services Coming Soon</h2> <p class="text-gray-600 dark:text-gray-400 mb-8">
Our team is adding services to the database. Check back soon.
</p> <a href="/contact" class="inline-flex items-center bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors">
Contact Us
</a> </div> </section>`} <section class="py-12 md:py-20 bg-gray-50 dark:bg-gray-900"> <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"> <h2 class="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
Ready to Get Started?
</h2> <p class="text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
Let's discuss how we can help transform your business with our digital solutions.
</p> <a href="/contact" class="inline-flex items-center bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-10 py-4 rounded-lg font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors">
Contact Us Today
</a> </div> </section> ` })} ${renderScript($$result, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/services/index.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/services/index.astro", void 0);

const $$file = "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/services/index.astro";
const $$url = "/services";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
