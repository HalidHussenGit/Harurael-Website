/* empty css                                 */
import { e as createComponent, k as renderComponent, n as renderScript, r as renderTemplate, m as maybeRenderHead, g as addAttribute } from '../chunks/astro/server_90JeqF3R.mjs';
import 'piccolore';
import { h as getPortfolioProjects, l as getPortfolioCategories, $ as $$Layout } from '../chunks/Layout_5KI6COvg.mjs';
export { renderers } from '../renderers.mjs';

const $$Index = createComponent(async ($$result, $$props, $$slots) => {
  const [projects, categories] = await Promise.all([
    getPortfolioProjects(false),
    getPortfolioCategories()
  ]);
  const fallbackPortfolioImages = [
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80"
  ];
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "Portfolio - Harurael Digital Technologies", "description": "Explore our recent work and see how we've helped businesses transform digitally." }, { "default": async ($$result2) => renderTemplate`  ${maybeRenderHead()}<section class="bg-gray-50 dark:bg-gray-900 py-20"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="text-center"> <h1 class="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
Our Portfolio
</h1> <p class="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
Explore our recent work and see how we've helped businesses transform digitally.
</p> </div> </div> </section>  <section class="py-10 border-b border-gray-200 dark:border-gray-800"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="flex flex-col lg:flex-row gap-6 items-center justify-between"> <div class="flex flex-wrap gap-3" id="filterButtons"> <button class="filter-btn active px-5 py-2 rounded-lg bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-medium transition-all" data-filter="all">
All
</button> ${categories.map((cat) => renderTemplate`<button class="filter-btn px-5 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"${addAttribute(cat.slug, "data-filter")}> ${cat.name} </button>`)} </div> <div class="w-full lg:w-auto"> <input type="text" id="searchInput" placeholder="Search projects..." class="w-full lg:w-80 px-5 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-yellow-500 outline-none"> </div> </div> </div> </section>  ${projects.length > 0 ? renderTemplate`<section class="py-20"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8" id="projectsGrid"> ${projects.map((project, i) => {
    const thumbnail = project.media?.find((m) => m.is_thumbnail) || project.media?.[0];
    return renderTemplate`<div class="project-card group cursor-pointer"${addAttribute(project.category?.slug || "", "data-category")}${addAttribute(project.title.toLowerCase(), "data-title")}${addAttribute((project.technologies || []).join(" ").toLowerCase(), "data-techs")}> <a${addAttribute(project.slug ? `/portfolio/${project.slug}` : "#", "href")} class="block"> <div class="overflow-hidden rounded-xl mb-4 border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-800"> <img${addAttribute(thumbnail?.url || fallbackPortfolioImages[i % fallbackPortfolioImages.length], "src")}${addAttribute(project.title, "alt")} class="w-full h-48 sm:h-64 object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy"${addAttribute(`this.onerror=null; this.src='${fallbackPortfolioImages[i % fallbackPortfolioImages.length]}';`, "onerror")}> </div> <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">${project.category?.name}</p> <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-yellow-600 dark:group-hover:text-yellow-400 transition-colors">${project.title}</h3> </a> ${project.description && renderTemplate`<p class="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">${project.description}</p>`} ${project.technologies && project.technologies.length > 0 && renderTemplate`<div class="flex flex-wrap gap-2"> ${project.technologies.map((t) => renderTemplate`<span class="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full">${t}</span>`)} </div>`} <div class="flex items-center gap-4 mt-3"> ${project.slug && renderTemplate`<a${addAttribute(`/portfolio/${project.slug}`, "href")} class="inline-flex items-center gap-1 text-yellow-600 dark:text-yellow-400 text-sm font-medium hover:underline">
View Details
<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path> </svg> </a>`} ${project.live_url && renderTemplate`<a${addAttribute(project.live_url, "href")} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-gray-500 dark:text-gray-400 text-sm font-medium hover:underline" onclick="event.stopPropagation()">
Live
<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path> </svg> </a>`} </div> </div>`;
  })} </div> <!-- Empty state when filtered --> <div id="noResults" class="hidden text-center py-20"> <div class="text-5xl mb-4">🔍</div> <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">No projects found</h3> <p class="text-gray-600 dark:text-gray-400">Try a different category or search term.</p> </div> </div> </section>` : renderTemplate`<section class="py-16 sm:py-32"> <div class="max-w-xl mx-auto px-4 sm:px-6 text-center"> <div class="text-6xl mb-6">🎨</div> <img${addAttribute(fallbackPortfolioImages[0], "src")} alt="Project analytics dashboard" class="w-full h-72 object-cover rounded-2xl mb-8 border border-gray-200 dark:border-gray-800 shadow-sm" loading="lazy"> <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">Portfolio Coming Soon</h2> <p class="text-gray-600 dark:text-gray-400 mb-8">
We're adding our completed projects to the database. Check back soon.
</p> <a href="/contact" class="inline-flex items-center bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors">
Start Your Project
</a> </div> </section>`} <section class="py-20 bg-gray-50 dark:bg-gray-900"> <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"> <h2 class="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
Let's Build Something Amazing Together
</h2> <p class="text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
Have a project in mind? We'd love to hear about it and discuss how we can help bring it to life.
</p> <a href="/contact" class="inline-flex items-center bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-10 py-4 rounded-lg font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors">
Start Your Project
</a> </div> </section> ` })} ${renderScript($$result, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/portfolio/index.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/portfolio/index.astro", void 0);

const $$file = "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/portfolio/index.astro";
const $$url = "/portfolio";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
