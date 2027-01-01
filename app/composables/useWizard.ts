import type { Product } from "#shared/types";

export type WizardKind = "g" | "p" | "r";
export interface WizardOpen { kind: WizardKind; product?: Product | null; message?: string; method?: "store" | "pickup" | "" }

/** Global handle for the WhatsApp request wizard (rendered once in the layout). */
export function useWizard() {
  const req = useState<WizardOpen | null>("wizard", () => null);
  return {
    req,
    general: (message?: string) => (req.value = { kind: "g", message }),
    product: (product: Product) => (req.value = { kind: "p", product }),
    repair: (method: "store" | "pickup" | "" = "") => (req.value = { kind: "r", method }),
    close: () => (req.value = null),
  };
}

/** Strip control + bidi-override chars and cap length for anything we put in a WhatsApp message. */
export const waClean = (v: unknown, max = 300) => String(v ?? "").replace(/[\u0000-\u001f\u007f‪-‮⁦-⁩]+/g, " ").trim().slice(0, max);
export const waLink = (phone: string, text: string) => `https://wa.me/${encodeURIComponent(phone)}?text=${encodeURIComponent(text)}`;
