/* empty css                                 */
import { e as createComponent, k as renderComponent, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_90JeqF3R.mjs';
import 'piccolore';
import { e as getFAQs, g as getPageBySlug, $ as $$Layout } from '../chunks/Layout_5KI6COvg.mjs';
export { renderers } from '../renderers.mjs';

const $$Faq = createComponent(async ($$result, $$props, $$slots) => {
  const [faqs, page] = await Promise.all([
    getFAQs(),
    getPageBySlug("faq")
  ]);
  const seoTitle = page?.seo_title || "FAQ - Harurael Digital Technologies";
  const seoDesc = page?.seo_description || "Common questions about Harurael Digital Technologies";
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": seoTitle, "description": seoDesc }, { "default": async ($$result2) => renderTemplate`  ${maybeRenderHead()}<section class="py-20"> <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"> <h1 class="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-6">
Frequently Asked Questions
</h1> <p class="text-xl text-gray-600 dark:text-gray-400"> ${seoDesc} </p> </div> </section>  <section class="pb-24"> <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"> ${faqs.length > 0 ? renderTemplate`<div class="space-y-4"> ${faqs.map((item) => renderTemplate`<details class="group border-b border-gray-200 dark:border-gray-800 pb-6"> <summary class="flex items-center justify-between cursor-pointer list-none py-4"> <span class="text-lg md:text-xl font-semibold text-gray-900 dark:text-white text-left pr-4"> ${item.question} </span> <div class="w-11 h-11 bg-gray-700 dark:bg-gray-700 rounded-full flex items-center justify-center text-white flex-shrink-0 group-open:rotate-45 transition-transform duration-200"> <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path> </svg> </div> </summary> <div class="pt-2"> <p class="text-gray-600 dark:text-gray-400 text-lg">${item.answer}</p> </div> </details>`)} </div>` : renderTemplate`<div class="text-center py-20"> <div class="text-6xl mb-6">❓</div> <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">No FAQs Yet</h2> <p class="text-gray-600 dark:text-gray-400 mb-8">
We're adding questions and answers. In the meantime, feel free to contact us directly.
</p> <a href="/contact" class="inline-flex items-center bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors">
Ask Us Directly
</a> </div>`} ${faqs.length > 0 && renderTemplate`<div class="mt-16 p-5 sm:p-8 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 text-center"> <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-3">Still have questions?</h3> <p class="text-gray-600 dark:text-gray-400 mb-6">
Our team is here to help. Get in touch and we'll respond as soon as possible.
</p> <a href="/contact" class="inline-flex items-center bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-gray-900 px-8 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-yellow-500/30">
Contact Us
</a> </div>`} </div> </section> ` })}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/faq.astro", void 0);

const $$file = "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/faq.astro";
const $$url = "/faq";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Faq,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
