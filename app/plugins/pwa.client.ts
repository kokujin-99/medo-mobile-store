/** Registers the service worker (production only) and captures the install prompt. */
interface BIPEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

export default defineNuxtPlugin(() => {
  const deferred = useState<BIPEvent | null>("pwa-prompt", () => null);
  const installed = useState("pwa-installed", () => matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true);

  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred.value = e as BIPEvent;
  });
  addEventListener("appinstalled", () => {
    deferred.value = null;
    installed.value = true;
  });

  if (!import.meta.dev && "serviceWorker" in navigator && isSecureContext) {
    const register = () => navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    // plugins can run after window "load" has already fired
    if (document.readyState === "complete") register();
    else addEventListener("load", register, { once: true });
  }
});
