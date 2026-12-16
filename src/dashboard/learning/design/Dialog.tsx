/** A dialog on the browser's own <dialog>: it keeps Tab inside, closes with Escape and gives focus back. */
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon, type IconName } from './Parts';

export function Dialog({ title, icon, tone, side = false, onClose, children }: {
  title: string; icon?: IconName; tone?: 'warn'; /** Opens as a panel on the right, so the video stays in view. */ side?: boolean; onClose: () => void; children: ReactNode;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const node = box.current;
    if (node && !node.open) node.showModal?.();
    heading.current?.focus();
    return () => { node?.close?.(); opener?.focus?.(); };
  }, []);
  return (
    <dialog ref={box} className={`cr cr-dialog${side ? ' is-side' : ''}`} aria-labelledby={id} onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className={`cr-dialog-head${tone ? ` is-${tone}` : ''}`}>
        <h2 id={id} ref={heading} tabIndex={-1}>{icon && <Icon name={icon} size={24} />}{title}</h2>
        <button type="button" className="cr-close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
      </div>
      <div className="cr-dialog-body">{children}</div>
    </dialog>
  );
}
