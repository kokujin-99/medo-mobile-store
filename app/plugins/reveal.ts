/**
 * v-reveal: fade/slide elements in as they scroll into view. Server render leaves content visible;
 * only elements that start below the fold get hidden-then-revealed on the client, so there is no
 * flash, no hidden content for crawlers/no-JS, and reduced-motion users see everything immediately.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let io: IntersectionObserver | null = null;
  const reduce = import.meta.client && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const observer = () =>
    (io ??= new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io!.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    ));

  nuxtApp.vueApp.directive<HTMLElement, number | undefined>("reveal", {
    getSSRProps: () => ({}),
    mounted(el, binding) {
      if (reduce || !("IntersectionObserver" in window)) return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92) return; // already visible: leave as-is
      if (binding.value) el.style.setProperty("--d", String(binding.value));
      el.setAttribute("data-reveal", "");
      observer().observe(el);
    },
    unmounted(el) {
      io?.unobserve(el);
    },
  });
});
