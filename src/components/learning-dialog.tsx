import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function LearningDialog({title, close, children}: {title:string; close:()=>void; children:ReactNode}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog ref={dialog} aria-labelledby={titleId} onCancel={close}
    className="fixed inset-0 m-auto max-h-[88svh] w-[min(44rem,94vw)] overflow-y-auto rounded-2xl border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-black/50">
    <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-surface px-5 py-3">
      <h2 id={titleId} className="font-serif text-2xl">{title}</h2>
      <button type="button" onClick={close} aria-label="Close dialog" className="grid size-10 place-items-center rounded-lg hover:bg-stone-100"><X size={18}/></button>
    </header><div className="space-y-4 p-5">{children}</div>
  </dialog>;
}
