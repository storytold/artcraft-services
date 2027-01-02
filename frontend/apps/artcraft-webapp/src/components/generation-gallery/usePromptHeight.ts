import { useCallback, useRef, useState } from "react";

// Leave the same 12px gap above and below the floating prompt.
const PROMPT_CLEARANCE = 24;

export function usePromptHeight() {
  const observer = useRef<ResizeObserver | null>(null);
  const [promptHeight, setPromptHeight] = useState(138);

  // The prompt mounts after the session check and again after leaving mobile.
  const promptBoxRef = useCallback((element: HTMLDivElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!element) return;

    const measure = () => setPromptHeight(element.offsetHeight);
    measure();
    if (typeof ResizeObserver !== "undefined") {
      observer.current = new ResizeObserver(measure);
      observer.current.observe(element);
    }
  }, []);

  return { promptBoxRef, bottomOffset: promptHeight + PROMPT_CLEARANCE };
}
