/* empty css                                 */
import { e as createComponent, k as renderComponent, r as renderTemplate, m as maybeRenderHead, l as Fragment, g as addAttribute } from '../chunks/astro/server_90JeqF3R.mjs';
import 'piccolore';
import { g as getPageBySlug, a as getPageSections, $ as $$Layout } from '../chunks/Layout_5KI6COvg.mjs';
export { renderers } from '../renderers.mjs';

const $$About = createComponent(async ($$result, $$props, $$slots) => {
  const [page, sections] = await Promise.all([
    getPageBySlug("about"),
    getPageSections("about")
  ]);
  const seoTitle = page?.seo_title || "About Us - Harurael Digital Technologies";
  const seoDesc = page?.seo_description || "We're a team of passionate technologists dedicated to helping businesses grow through innovation.";
  const heroSection = sections[0] || null;
  const storySection = sections[1] || null;
  const fallbackStoryImage = "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80";
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": seoTitle, "description": seoDesc }, { "default": async ($$result2) => renderTemplate`  ${maybeRenderHead()}<section class="bg-gray-50 dark:bg-gray-900 py-20"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="text-center"> <h1 class="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6"> ${heroSection?.title || "About Harurael"} </h1> <p class="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto"> ${heroSection?.description || seoDesc} </p> </div> </div> </section>  <section class="py-20"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center"> <div> <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">Our Story</h2> ${storySection?.description ? renderTemplate`<p class="text-gray-600 dark:text-gray-400 mb-6">${storySection.description}</p>` : renderTemplate`${renderComponent($$result2, "Fragment", Fragment, {}, { "default": async ($$result3) => renderTemplate` <p class="text-gray-600 dark:text-gray-400 mb-6">
Founded with a vision to bridge the gap between technology and business, Harurael Digital Technologies has grown from a small team of passionate developers to a trusted partner for businesses worldwide.
</p> <p class="text-gray-600 dark:text-gray-400 mb-6">
We believe that technology should empower people and organizations to achieve more. Every project we undertake is driven by this philosophy, ensuring that our solutions are technically sound, meaningful, and impactful.
</p> <p class="text-gray-600 dark:text-gray-400">
Today, we continue to push boundaries, innovate relentlessly, and deliver excellence to our clients while staying true to our core values.
</p> ` })}`} </div> <div> <img${addAttribute(storySection?.image || fallbackStoryImage, "src")} alt="Team workspace with laptops" class="rounded-2xl w-full shadow-sm border border-gray-200 dark:border-gray-800 object-cover h-56 sm:h-72 lg:h-80" loading="lazy"> </div> </div> </div> </section>  <section class="py-20 bg-gray-50 dark:bg-gray-900"> <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <div class="grid md:grid-cols-3 gap-8"> <div class="bg-white dark:bg-gray-800 p-5 md:p-8 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-yellow-500 transition-all"> <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">Mission</h3> <p class="text-gray-600 dark:text-gray-400">
To help businesses grow through technology while empowering people with practical digital skills that transform lives and careers.
</p> </div> <div class="bg-white dark:bg-gray-800 p-5 md:p-8 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-yellow-500 transition-all"> <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">Vision</h3> <p class="text-gray-600 dark:text-gray-400">
To be the leading digital transformation partner, recognized globally for excellence, innovation, and positive impact.
</p> </div> <div class="bg-white dark:bg-gray-800 p-5 md:p-8 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-yellow-500 transition-all"> <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">Values</h3> <ul class="text-gray-600 dark:text-gray-400 space-y-2"> <li>Excellence in everything we do</li> <li>Integrity and transparency</li> <li>Innovation and continuous learning</li> <li>Client success as our priority</li> </ul> </div> </div> </div> </section>  <section class="py-20"> <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center"> <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">Our Philosophy</h2> <p class="text-lg text-gray-600 dark:text-gray-400 mb-10">
We believe technology should be accessible, practical, and beneficial. Our approach combines technical expertise with business acumen to deliver solutions that truly make a difference.
</p> <div class="grid md:grid-cols-2 gap-8 mt-12"> <div class="text-left p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800"> <h4 class="font-semibold text-gray-900 dark:text-white mb-3">Why We Exist</h4> <p class="text-gray-600 dark:text-gray-400">
To democratize access to useful technology and empower businesses of all sizes to compete and thrive in the digital economy.
</p> </div> <div class="text-left p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800"> <h4 class="font-semibold text-gray-900 dark:text-white mb-3">Future Goals</h4> <p class="text-gray-600 dark:text-gray-400">
To expand our global presence, innovate new technologies, and empower millions through education and digital solutions.
</p> </div> </div> </div> </section>  <section class="py-20 bg-gray-50 dark:bg-gray-900"> <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"> <h2 class="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
Join Us on This Journey
</h2> <p class="text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
Whether you're looking for a technology partner or seeking to join our team, we'd love to hear from you.
</p> <a href="/contact" class="inline-flex items-center bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-10 py-4 rounded-lg font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors">
Get in Touch
</a> </div> </section> ` })}`;
}, "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/about.astro", void 0);

const $$file = "C:/Users/pc/Documents/trae_projects/Harurael Websute/src/pages/about.astro";
const $$url = "/about";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$About,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
