import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { links } from '../lib/site';
import { Sidebar } from './Sidebar';

export function NavDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label="Navigation"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 ml-auto h-dvh max-h-none w-80 max-w-[88vw] overflow-y-auto border-l bg-bg backdrop:bg-black/60"
    >
      <div className="p-5">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex gap-4 text-sm text-fg-2">
            <a href={links.npm} target="_blank" rel="noreferrer" className="hover:text-fg">npm</a>
            <a href={links.github} target="_blank" rel="noreferrer" className="hover:text-fg">GitHub</a>
          </div>
          <button type="button" onClick={onClose} aria-label="Close navigation" className="grid size-9 place-items-center rounded text-fg-2 hover:bg-raised hover:text-fg"><X size={18} aria-hidden /></button>
        </div>
        <Sidebar onNavigate={onClose} />
      </div>
    </dialog>
  );
}
