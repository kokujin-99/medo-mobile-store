export interface Toast { id: number; text: string; err?: boolean }
let n = 0;
export function useToast() {
  const list = useState<Toast[]>("toasts", () => []);
  const push = (text: string, err = false) => {
    const id = ++n;
    list.value = [...list.value, { id, text, err }].slice(-3);
    setTimeout(() => (list.value = list.value.filter((t) => t.id !== id)), 2800);
  };
  // keeps only the 3 most recent toasts
  return { list, push };
}
