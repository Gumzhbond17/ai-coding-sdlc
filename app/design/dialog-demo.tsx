"use client";

import { useState } from "react";
import Dialog from "@/app/ui/dialog";
import { useStore } from "@/app/ui/store-provider";
import styles from "./design.module.css";

const VARIANTS = {
  standard: {
    title: "Save address?",
    body: "This will be set as your default delivery address for future orders.",
    note: "You can change this anytime in Account settings.",
    confirm: "Confirm",
    confirmClass: "btn-primary",
    toast: "Address saved",
  },
  danger: {
    title: "Remove item?",
    body: "Whole Milk Fresh 2L will be removed from your cart.",
    note: "You can add it again from the product page.",
    confirm: "Remove",
    confirmClass: "btn-danger",
    toast: "Item removed from cart",
  },
} as const;

type Variant = keyof typeof VARIANTS;

export default function DialogDemo() {
  // The frame preview opens in place; the page-modal button shows the real top-layer behaviour.
  const [open, setOpen] = useState<{ variant: Variant; modal: boolean } | null>(null);
  const { toast } = useStore();
  const v = VARIANTS[open?.variant ?? "standard"];

  function confirm() {
    setOpen(null);
    toast(v.toast);
  }

  const dialog = (modal: boolean) => (
    <Dialog
      open={open?.modal === modal}
      modal={modal}
      // Only clear state if this dialog is the open one — switching inline → modal closes the other.
      onClose={() => setOpen((o) => (o?.modal === modal ? null : o))}
      title={v.title}
      actions={
        <>
          <button type="button" className="btn-outline" onClick={() => setOpen(null)}>Cancel</button>
          <button type="button" className={v.confirmClass} onClick={confirm}>{v.confirm}</button>
        </>
      }
    >
      <p>{v.body}</p>
      <p className="dialog-note">{v.note}</p>
    </Dialog>
  );

  return (
    <div className={styles.dialogShowcase}>
      <p className={styles.showcaseLabel}>Dialog / Modal — standard &amp; danger variant</p>
      <div className={styles.row}>
        <button type="button" className="btn-primary" style={{ width: "auto", padding: "0 26px" }} onClick={() => setOpen({ variant: "standard", modal: false })}>
          Open Standard Dialog
        </button>
        <button type="button" className="btn-danger" onClick={() => setOpen({ variant: "danger", modal: false })}>
          Open Danger Dialog
        </button>
        <button type="button" className="btn-outline" onClick={() => setOpen({ variant: "standard", modal: true })}>
          Open as page modal
        </button>
      </div>
      {/* The frame is the overlay: a click on it (outside the surface) dismisses, like the real backdrop. */}
      <div className={styles.dialogFrame} onClick={(e) => { if (e.target === e.currentTarget) setOpen(null); }}>
        <p>Click a button above — this frame previews the overlay + surface in place.</p>
        {dialog(false)}
      </div>
      {dialog(true)}
    </div>
  );
}
