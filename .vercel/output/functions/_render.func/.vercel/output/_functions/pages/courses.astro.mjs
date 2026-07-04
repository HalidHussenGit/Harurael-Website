/* empty css                                 */
import { e as createComponent, k as renderComponent, n as renderScript, r as renderTemplate, m as maybeRenderHead, g as addAttribute } from '../chunks/astro/server_90JeqF3R.mjs';
import 'piccolore';
import { $ as $$Layout } from '../chunks/Layout_5KI6COvg.mjs';
export { renderers } from '../renderers.mjs';

const $$Index = createComponent(async ($$result, $$props, $$slots) => {
  const coursesTeaserImage = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80";
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "Courses - Harurael Digital Technologies", "description": "Something big is coming to Harurael Digital Technologies. Our learning experience is being prepared." }, { "default": async ($$result2) => renderTemplate`  ${maybeRenderHead()}<section class="bg-gray-50 dark:bg-gray-900 py-20"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="text-center"> <h1 class="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
Something Big Is Coming
</h1> <p class="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
We are building a fresh learning experience designed to help you grow practical, in-demand digital skills. Stay close.
</p> </div> </div> </section>  <section class="py-16 sm:py-32"> <div class="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 text-center"> <img${addAttribute(coursesTeaserImage, "src")} alt="Students learning digital skills on laptops" class="w-full h-72 object-cover rounded-2xl mb-8 border border-gray-200 dark:border-gray-800 shadow-sm" loading="lazy"> <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">Something Big Is Coming</h2> <p class="text-gray-600 dark:text-gray-400 mb-8">
Our course catalogue is taking shape behind the scenes. Get in touch to be among the first to hear when it launches.
</p> <!-- Register Interest button --> <button id="registerInterestBtn" class="inline-flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 px-8 py-3 rounded-lg font-semibold transition-colors shadow-lg shadow-yellow-500/20"> <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path> </svg>
Register Interest
</button> <!-- Inline registration form (hidden by default) --> <div id="registerFormWrapper" class="hidden mt-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 text-left shadow-md"> <div class="flex items-center justify-between mb-5"> <h3 class="text-lg font-bold text-gray-900 dark:text-white">Register Your Interest</h3> <button id="closeRegisterForm" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"> <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path> </svg> </button> </div> <!-- Success state --> <div id="regSuccess" class="hidden text-center py-6"> <div class="w-14 h-14 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-4"> <svg class="w-7 h-7 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path> </svg> </div> <p class="font-bold text-gray-900 dark:text-white mb-1">You're on the list!</p> <p class="text-sm text-gray-600 dark:text-gray-400">We'll notify you as soon as the courses launch.</p> </div> <!-- Form --> <form id="registerForm" class="space-y-4"> <div> <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
Full Name <span class="text-red-500">*</span> </label> <input id="regName" type="text" required placeholder="Your full name" class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-yellow-500 outline-none transition-all text-sm"> </div> <div> <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
Phone Number <span class="text-red-500">*</span> </label> <input id="regPhone" type="tel" required placeholder="+251 91 234 5678" class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-yellow-500 outline-none transition-all text-sm"> </div> <div> <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
Email Address <span class="text-red-500">*</span> </label> <input id="regEmail" type="email" required placeholder="you@example.com" class="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-yellow-500 outline-none transition-all text-sm"> </div> <div id="regError" class="hidden text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-4 py-3"></div> <button type="submit" id="regSubmitBtn" class="w-full bg-yellow-500 hover:bg-yellow-600 disabled:opacity-60 disabled:cursor-not-allowed text-gray-900 py-3 rounded-xl font-semibold transition-colors text-sm flex items-center justify-center gap-2"> <span id="regBtnText">Notify Me When It Launches</span> <svg id="regSpinner" class="animate-spin h-4 w-4 hidden" viewBox="0 0 24 24" fill="none"> <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle> <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path> </svg> </button> </form> </div> </div> </section>  <section class="py-20 bg-gray-900 dark:bg-gray-950"> <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"> <h2 class="text-3xl lg:text-4xl font-bold text-white mb-6">
Want to Be First in Line?
</h2> <p class="text-gray-400 mb-10 max-w-2xl mx-auto">
Something useful, practical, and built for ambitious learners is on the way. Reach out and we will keep you posted.
</p> <a href="/contact" class="inline-flex items-center bg-white text-gray-900 px-10 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
Contact Us
</a> </div> </section> ` })} ${renderScript($$result, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/courses/index.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/courses/index.astro", void 0);

const $$file = "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/courses/index.astro";
const $$url = "/courses";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
