/* empty css                                    */
import { e as createComponent, k as renderComponent, r as renderTemplate, h as createAstro, m as maybeRenderHead, g as addAttribute } from '../../chunks/astro/server_90JeqF3R.mjs';
import 'piccolore';
import { k as getPortfolioProjectBySlug, $ as $$Layout, h as getPortfolioProjects } from '../../chunks/Layout_5KI6COvg.mjs';
export { renderers } from '../../renderers.mjs';

const $$Astro = createAstro();
async function getStaticPaths() {
  const projects = await getPortfolioProjects(false);
  return projects.filter((p) => p.slug).map((p) => ({ params: { slug: p.slug } }));
}
const $$slug = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$slug;
  const { slug } = Astro2.params;
  const project = await getPortfolioProjectBySlug(slug);
  if (!project) {
    return Astro2.redirect("/404", 404);
  }
  const fallbackImage = "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80";
  const thumbnail = project.media?.find((m) => m.is_thumbnail) || project.media?.[0];
  const gallery = project.media?.filter((m) => !m.is_thumbnail) || [];
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": `${project.title} \u2014 Harurael Portfolio`, "description": project.description || `View our work on ${project.title}.` }, { "default": async ($$result2) => renderTemplate`  ${maybeRenderHead()}<section class="bg-gray-50 dark:bg-gray-900 py-16 md:py-24"> <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6"> <a href="/" class="hover:text-yellow-600 transition-colors">Home</a> <span>/</span> <a href="/portfolio" class="hover:text-yellow-600 transition-colors">Portfolio</a> <span>/</span> <span class="text-gray-900 dark:text-white font-medium">${project.title}</span> </div> ${project.category?.name && renderTemplate`<span class="inline-block text-sm text-yellow-600 dark:text-yellow-400 font-semibold bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800/40 px-3 py-1 rounded-full mb-4"> ${project.category.name} </span>`} <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white mb-6 leading-tight"> ${project.title} </h1> ${project.description && renderTemplate`<p class="text-lg text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed"> ${project.description} </p>`} </div> </section>  <section class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 mb-16"> <img${addAttribute(thumbnail?.url || fallbackImage, "src")}${addAttribute(project.title, "alt")} class="w-full rounded-2xl object-cover h-64 sm:h-96 border border-gray-200 dark:border-gray-800 shadow-xl"${addAttribute(`this.src='${fallbackImage}'`, "onerror")}> </section>  <section class="py-8 md:py-16"> <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="grid lg:grid-cols-3 gap-12"> <!-- Meta sidebar --> <div class="lg:col-span-1 space-y-6"> ${project.client && renderTemplate`<div class="p-5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800"> <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Client</p> <p class="text-gray-900 dark:text-white font-semibold">${project.client}</p> </div>`} ${project.completion_date && renderTemplate`<div class="p-5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800"> <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Completed</p> <p class="text-gray-900 dark:text-white font-semibold"> ${new Date(project.completion_date).toLocaleDateString("en-US", { year: "numeric", month: "long" })} </p> </div>`} ${project.technologies && project.technologies.length > 0 && renderTemplate`<div class="p-5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800"> <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Technologies</p> <div class="flex flex-wrap gap-2"> ${project.technologies.map((t) => renderTemplate`<span class="text-xs bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border border-yellow-200/60 dark:border-yellow-800/40 px-2.5 py-1 rounded-full font-medium">${t}</span>`)} </div> </div>`} ${project.live_url && renderTemplate`<a${addAttribute(project.live_url, "href")} target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-gray-900 font-bold px-6 py-3 rounded-xl transition-all shadow-md hover:-translate-y-0.5 w-full">
View Live Project
<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path> </svg> </a>`} ${project.github_url && renderTemplate`<a${addAttribute(project.github_url, "href")} target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-yellow-400 hover:text-yellow-600 dark:hover:text-yellow-400 font-semibold px-6 py-3 rounded-xl transition-all w-full">
View on GitHub
</a>`} </div> <!-- Gallery --> <div class="lg:col-span-2"> ${gallery.length > 0 && renderTemplate`<div class="grid grid-cols-1 sm:grid-cols-2 gap-4"> ${gallery.map((m) => renderTemplate`<img${addAttribute(m.url, "src")}${addAttribute(project.title, "alt")} class="w-full rounded-xl object-cover h-48 border border-gray-200 dark:border-gray-800" loading="lazy"${addAttribute(`this.src='${fallbackImage}'`, "onerror")}>`)} </div>`} <div class="mt-10"> <a href="/contact" class="inline-flex items-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-3 rounded-xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors">
Start a Similar Project
</a> </div> </div> </div> <div class="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800"> <a href="/portfolio" class="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 text-sm font-medium transition-colors"> <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16l-4-4m0 0l4-4m-4 4h18"></path> </svg>
Back to portfolio
</a> </div> </div> </section> ` })}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/portfolio/[slug].astro", void 0);

const $$file = "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/portfolio/[slug].astro";
const $$url = "/portfolio/[slug]";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$slug,
  file: $$file,
  getStaticPaths,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
