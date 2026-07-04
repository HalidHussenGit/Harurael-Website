/* empty css                                    */
import { e as createComponent, k as renderComponent, r as renderTemplate, h as createAstro, m as maybeRenderHead, g as addAttribute } from '../../chunks/astro/server_90JeqF3R.mjs';
import 'piccolore';
import { c as getCourseBySlug, $ as $$Layout, d as getCourses } from '../../chunks/Layout_5KI6COvg.mjs';
export { renderers } from '../../renderers.mjs';

const $$Astro = createAstro();
async function getStaticPaths() {
  const courses = await getCourses(false);
  return courses.filter((c) => c.slug).map((c) => ({ params: { slug: c.slug } }));
}
const $$slug = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$slug;
  const { slug } = Astro2.params;
  const course = await getCourseBySlug(slug);
  if (!course) {
    return Astro2.redirect("/404", 404);
  }
  const fallbackImage = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80";
  const levelColors = {
    beginner: "bg-green-50 text-green-700 border-green-200",
    intermediate: "bg-yellow-50 text-yellow-700 border-yellow-200",
    advanced: "bg-red-50 text-red-700 border-red-200"
  };
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": `${course.title} \u2014 Harurael Courses`, "description": course.short_description || `Enroll in ${course.title} by Harurael Digital Technologies.` }, { "default": async ($$result2) => renderTemplate`  ${maybeRenderHead()}<section class="bg-gray-50 dark:bg-gray-900 py-16 md:py-24"> <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6"> <a href="/" class="hover:text-yellow-600 transition-colors">Home</a> <span>/</span> <a href="/courses" class="hover:text-yellow-600 transition-colors">Courses</a> <span>/</span> <span class="text-gray-900 dark:text-white font-medium">${course.title}</span> </div> <div class="flex flex-wrap items-center gap-3 mb-4"> ${course.category?.name && renderTemplate`<span class="text-sm text-yellow-600 dark:text-yellow-400 font-semibold bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800/40 px-3 py-1 rounded-full"> ${course.category.name} </span>`} ${course.level && renderTemplate`<span${addAttribute(`text-sm font-semibold border px-3 py-1 rounded-full capitalize ${levelColors[course.level] || levelColors.beginner}`, "class")}> ${course.level} </span>`} </div> <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white mb-6 leading-tight"> ${course.title} </h1> ${course.short_description && renderTemplate`<p class="text-lg text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed"> ${course.short_description} </p>`} </div> </section>  <section class="py-12 md:py-20"> <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="grid lg:grid-cols-3 gap-12"> <!-- Sticky enroll card --> <div class="lg:col-span-1"> <div class="sticky top-24 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-lg"> <img${addAttribute(course.thumbnail || fallbackImage, "src")}${addAttribute(course.title, "alt")} class="w-full h-48 object-cover"${addAttribute(`this.src='${fallbackImage}'`, "onerror")}> <div class="p-6 bg-white dark:bg-gray-900"> ${course.price !== null && course.price !== void 0 && renderTemplate`<p class="text-3xl font-black text-gray-900 dark:text-white mb-4"> ${course.price === 0 ? "Free" : `$${course.price}`} </p>`} <div class="space-y-3 mb-6 text-sm text-gray-600 dark:text-gray-400"> ${course.duration && renderTemplate`<div class="flex items-center gap-2"> <svg class="w-4 h-4 text-yellow-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path> </svg> <span>${course.duration}</span> </div>`} ${course.language && renderTemplate`<div class="flex items-center gap-2"> <svg class="w-4 h-4 text-yellow-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"></path> </svg> <span>${course.language}</span> </div>`} ${course.instructor && renderTemplate`<div class="flex items-center gap-2"> <svg class="w-4 h-4 text-yellow-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path> </svg> <span>${course.instructor}</span> </div>`} </div> <a href="/contact" class="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-gray-900 font-bold px-6 py-3 rounded-xl transition-all shadow-md hover:-translate-y-0.5">
Enroll / Enquire
<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3"></path> </svg> </a> </div> </div> </div> <!-- Description --> <div class="lg:col-span-2"> ${course.full_description ? renderTemplate`<div class="text-gray-600 dark:text-gray-300 leading-relaxed space-y-4"> <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">About This Course</h2> <p>${course.full_description}</p> </div>` : renderTemplate`<div class="flex flex-col items-center justify-center py-16 text-center text-gray-400"> <svg class="w-12 h-12 mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path> </svg> <p class="font-medium">Detailed course content coming soon.</p> <p class="text-sm mt-1">Contact us for more information.</p> </div>`} <div class="mt-10"> <a href="/courses" class="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 text-sm font-medium transition-colors"> <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16l-4-4m0 0l4-4m-4 4h18"></path> </svg>
Back to courses
</a> </div> </div> </div> </div> </section> ` })}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/courses/[slug].astro", void 0);

const $$file = "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/courses/[slug].astro";
const $$url = "/courses/[slug]";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$slug,
  file: $$file,
  getStaticPaths,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
