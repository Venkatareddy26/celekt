import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Check } from "lucide-react";
const ToastContext = createContext(() => {});
export function ToastProvider({ children }) {
	const [message, setMessage] = useState(null);
	const timer = useRef(null);
	const notify = useCallback((next) => {
		setMessage(next);
		if (timer.current) window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => setMessage(null), 3600);
	}, []);
	return <ToastContext.Provider value={notify}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-5 right-5 z-[90] flex justify-end">
        {message && <div className="animate-rise pointer-events-auto flex max-w-[380px] items-center gap-3 rounded-[12px] border border-night-line bg-night px-3.5 py-3 text-[12.5px] text-[#f3efe6] shadow-float">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2f5d4a] text-[#dff0e6]">
              <Check size={13} strokeWidth={2.4} />
            </span>
            <span className="leading-snug">{message}</span>
          </div>}
      </div>
    </ToastContext.Provider>;
}
export function useToast() {
	return useContext(ToastContext);
}
