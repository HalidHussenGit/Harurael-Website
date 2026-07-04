/* empty css                                    */
import { e as createComponent, k as renderComponent, r as renderTemplate, h as createAstro, m as maybeRenderHead, g as addAttribute } from '../../chunks/astro/server_90JeqF3R.mjs';
import 'piccolore';
import { m as getServiceBySlug, $ as $$Layout, n as getServices } from '../../chunks/Layout_5KI6COvg.mjs';
export { renderers } from '../../renderers.mjs';

const $$Astro = createAstro();
async function getStaticPaths() {
  const services = await getServices();
  return services.filter((s) => s.slug).map((s) => ({ params: { slug: s.slug } }));
}
const $$slug = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$slug;
  const { slug } = Astro2.params;
  const service = await getServiceBySlug(slug);
  if (!service) {
    return Astro2.redirect("/404", 404);
  }
  const fallbackImage = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80";
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": `${service.title} \u2014 Harurael Digital Technologies`, "description": service.short_description || `Learn about our ${service.title} service.` }, { "default": async ($$result2) => renderTemplate`  ${maybeRenderHead()}<section class="bg-gray-50 dark:bg-gray-900 py-16 md:py-24"> <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6"> <a href="/" class="hover:text-yellow-600 transition-colors">Home</a> <span>/</span> <a href="/services" class="hover:text-yellow-600 transition-colors">Services</a> <span>/</span> <span class="text-gray-900 dark:text-white font-medium">${service.title}</span> </div> ${service.category?.name && renderTemplate`<span class="inline-block text-sm text-yellow-600 dark:text-yellow-400 font-semibold bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800/40 px-3 py-1 rounded-full mb-4"> ${service.category.name} </span>`} <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white mb-6 leading-tight"> ${service.title} </h1> <p class="text-lg text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed"> ${service.short_description} </p> </div> </section>  <section class="py-16 md:py-24"> <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="grid lg:grid-cols-2 gap-12 items-start"> <!-- Image --> <div class="sticky top-24"> <img${addAttribute(service.image || fallbackImage, "src")}${addAttribute(service.title, "alt")} class="w-full rounded-2xl object-cover h-72 sm:h-96 border border-gray-200 dark:border-gray-800 shadow-lg"${addAttribute(`this.src='${fallbackImage}'`, "onerror")}> </div> <!-- Details --> <div> ${service.full_description && renderTemplate`<div class="prose prose-gray dark:prose-invert max-w-none mb-10"> <p class="text-gray-600 dark:text-gray-300 leading-relaxed text-base"> ${service.full_description} </p> </div>`} <div class="p-6 rounded-2xl bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200/60 dark:border-yellow-800/30 mb-8"> <h3 class="text-base font-bold text-gray-900 dark:text-white mb-2">Ready to get started?</h3> <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
Tell us about your project and we'll get back within 24 hours.
</p> <a href="/contact" class="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-gray-900 font-bold px-6 py-3 rounded-xl transition-all shadow-md hover:-translate-y-0.5">
Discuss This Service
<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3"></path> </svg> </a> </div> <a href="/services" class="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 text-sm font-medium transition-colors"> <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16l-4-4m0 0l4-4m-4 4h18"></path> </svg>
Back to all services
</a> </div> </div> </div> </section> ` })}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/services/[slug].astro", void 0);

const $$file = "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/services/[slug].astro";
const $$url = "/services/[slug]";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$slug,
  file: $$file,
  getStaticPaths,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
