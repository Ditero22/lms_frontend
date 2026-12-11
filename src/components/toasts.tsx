import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react';

type Kind = 'success' | 'error' | 'info';
type Notice = { id: number; kind: Kind; message: string };
const ToastContext = createContext<(kind: Kind, message: string) => void>(() => undefined);
const icons = { success: CheckCircle2, error: CircleAlert, info: Info };
const colors = { success: 'text-teal-800', error: 'text-red-800', info: 'text-sky-800' };

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const nextId = useRef(0);
  const publish = useCallback((kind: Kind, message: string) => {
    const id = ++nextId.current;
    setNotices((current) => current.some((notice) => notice.kind === kind && notice.message === message)
      ? current
      : [...current.slice(-2), { id, kind, message }]);
  }, []);
  const dismiss = useCallback((id: number) => {
    setNotices((current) => current.filter((notice) => notice.id !== id));
  }, []);

  return <ToastContext.Provider value={publish}>
    {children}
    <ol aria-label="Notifications" className="pointer-events-none fixed inset-x-3 bottom-3 z-50 space-y-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-96">
      {notices.map((notice) => <Toast key={notice.id} notice={notice} dismiss={dismiss} />)}
    </ol>
  </ToastContext.Provider>;
}

function Toast({ notice, dismiss }: { notice: Notice; dismiss: (id: number) => void }) {
  const [interacting, setInteracting] = useState(false);
  useEffect(() => {
    if (interacting || notice.kind === 'error') return;
    const timer = window.setTimeout(() => dismiss(notice.id), 6500);
    return () => window.clearTimeout(timer);
  }, [dismiss, interacting, notice.id, notice.kind]);

  const Icon = icons[notice.kind];
  return <li className="pointer-events-auto flex items-center gap-3 rounded-xl border border-stone-200 bg-white py-2 pl-4 pr-2 text-sm text-stone-950 shadow-lg shadow-stone-950/15"
    onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
    onFocus={() => setInteracting(true)} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
    }}>
    <Icon size={20} aria-hidden="true" className={`shrink-0 ${colors[notice.kind]}`} />
    <p className="min-w-0 flex-1 break-words font-medium" role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.message}</p>
    <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(notice.id)}
      className="grid size-11 shrink-0 place-items-center rounded-lg text-stone-700 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-teal-800">
      <X size={18} aria-hidden="true" />
    </button>
  </li>;
}
