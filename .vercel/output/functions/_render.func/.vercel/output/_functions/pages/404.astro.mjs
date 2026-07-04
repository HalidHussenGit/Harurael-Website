/* empty css                                 */
import { e as createComponent, k as renderComponent, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_90JeqF3R.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout_5KI6COvg.mjs';
export { renderers } from '../renderers.mjs';

const $$404 = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "404 \u2014 Page Not Found | Harurael Digital Technologies", "description": "The page you're looking for doesn't exist." }, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<section class="relative min-h-screen flex items-center justify-center overflow-hidden bg-white dark:bg-gray-950 px-4"> <!-- Background glow orbs --> <div class="absolute top-1/4 left-1/4 w-72 h-72 bg-yellow-400/10 rounded-full blur-[100px] animate-pulse" style="animation-duration:6s;"></div> <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-yellow-300/8 rounded-full blur-[120px] animate-pulse" style="animation-duration:9s;"></div> <!-- Grid texture --> <div class="absolute inset-0 bg-[linear-gradient(to_right,rgba(245,184,0,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(245,184,0,0.04)_1px,transparent_1px)] bg-[size:4rem_4rem]"></div> <div class="relative text-center max-w-2xl mx-auto"> <!-- Logo --> <div class="flex justify-center mb-8"> <div class="relative"> <div class="absolute inset-0 rounded-full bg-yellow-400/20 blur-2xl animate-pulse"></div> <img src="/harurael_logo-removebg-preview.png" alt="Harurael" class="relative h-20 w-auto object-contain drop-shadow-[0_0_18px_rgba(245,184,0,0.5)]"> </div> </div> <!-- 404 number --> <div class="relative mb-6"> <p class="text-[9rem] sm:text-[12rem] font-black leading-none text-transparent bg-clip-text bg-gradient-to-b from-yellow-400 to-yellow-600 select-none opacity-20 absolute inset-0 flex items-center justify-center pointer-events-none">
404
</p> <p class="text-[9rem] sm:text-[12rem] font-black leading-none text-transparent bg-clip-text bg-gradient-to-b from-yellow-400 to-yellow-600 select-none relative">
404
</p> </div> <!-- Gold divider --> <div class="flex items-center justify-center gap-3 mb-8"> <div class="h-px w-12 bg-gradient-to-r from-transparent to-yellow-400"></div> <div class="w-2 h-2 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(245,184,0,0.8)]"></div> <div class="h-px w-12 bg-gradient-to-l from-transparent to-yellow-400"></div> </div> <h1 class="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mb-4">
Page Not Found
</h1> <p class="text-gray-500 dark:text-gray-400 mb-10 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
The page you're looking for doesn't exist or may have been moved. Let's get you back on track.
</p> <!-- Action buttons --> <div class="flex flex-col sm:flex-row gap-4 justify-center"> <a href="/" class="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-gray-900 font-bold px-8 py-4 rounded-xl transition-all shadow-lg shadow-yellow-500/25 hover:-translate-y-1"> <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path> </svg>
Go Home
</a> <a href="/services" class="inline-flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white hover:border-yellow-400 hover:text-yellow-600 dark:hover:text-yellow-400 font-bold px-8 py-4 rounded-xl transition-all hover:-translate-y-1">
Our Services
</a> <a href="/portfolio" class="inline-flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white hover:border-yellow-400 hover:text-yellow-600 dark:hover:text-yellow-400 font-bold px-8 py-4 rounded-xl transition-all hover:-translate-y-1">
Portfolio
</a> </div> <!-- Contact note --> <p class="mt-10 text-sm text-gray-400 dark:text-gray-500">
Still lost?${" "} <a href="/contact" class="text-yellow-600 dark:text-yellow-400 hover:underline font-medium">Contact us</a> ${" "}and we'll help.
</p> </div> </section> ` })}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/404.astro", void 0);

const $$file = "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/404.astro";
const $$url = "/404";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$404,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
