"use client";

import { useEffect, useId, useRef } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  /** false renders in place (inside a positioned parent) instead of the top layer — for previews. */
  modal?: boolean;
};

// Native <dialog> + showModal() gives focus trap, Esc, top layer and focus return for free.
export default function Dialog({ open, onClose, title, children, actions, modal = true }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      if (modal) el.showModal();
      else el.show();
    } else if (!open && el.open) el.close();
  }, [open, modal]);

  return (
    <dialog
      ref={ref}
      className={modal ? "dialog" : "dialog dialog-inline"}
      aria-labelledby={titleId}
      onClose={onClose}
      // The inner box fills the dialog, so a click that lands on <dialog> itself is on the backdrop.
      // Closing the element (not calling onClose) lets the native "close" event report it exactly once.
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      // Non-modal dialogs get no native Esc handling.
      onKeyDown={(e) => { if (!modal && e.key === "Escape") e.currentTarget.close(); }}
    >
      <div className="dialog-box">
        <div className="dialog-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="dialog-close" aria-label="Close" onClick={() => ref.current?.close()}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div className="dialog-body">{children}</div>
        {actions ? <div className="dialog-actions">{actions}</div> : null}
      </div>
    </dialog>
  );
}
