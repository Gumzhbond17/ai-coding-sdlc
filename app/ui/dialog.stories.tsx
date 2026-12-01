import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import Dialog from "./dialog";

type Args = {
  title: string;
  body: string;
  note?: string;
  confirmLabel?: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const meta = {
  title: "Components/Dialog",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Dialog / Modal from DESIGN.md: `dialog-surface` (white card, `rounded.lg`, `spacing.xl` padding, max 440px, Overlay shadow) over `dialog-overlay` (`scrim`). " +
          "Native `<dialog>` + `showModal()`: focus is trapped, Esc / ✕ / overlay click close it, focus returns to the trigger. " +
          "Footer: `button-outline` Cancel + `button-primary` Confirm, or `button-danger` for destructive actions.",
      },
    },
  },
  args: {
    title: "Save address?",
    body: "This will be set as your default delivery address for future orders.",
    note: "You can change this anytime in Account settings.",
    confirmLabel: "Confirm",
    danger: false,
    onClose: fn(),
    onConfirm: fn(),
  },
  argTypes: {
    note: { description: "Optional supporting line in `body-sm` / `muted`" },
    confirmLabel: { description: "Leave empty for a dialog without actions" },
    danger: { description: "Destructive confirmation → `button-danger`" },
  },
  render: function Render({ title, body, note, confirmLabel, danger, onClose, onConfirm }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" className="btn-primary" style={{ width: "auto", padding: "0 26px" }} onClick={() => setOpen(true)}>
          Open dialog
        </button>
        <Dialog
          open={open}
          onClose={() => { setOpen(false); onClose(); }}
          title={title}
          actions={confirmLabel ? (
            <>
              <button type="button" className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
              <button type="button" className={danger ? "btn-danger" : "btn-primary"} onClick={() => { onConfirm(); setOpen(false); }}>{confirmLabel}</button>
            </>
          ) : undefined}
        >
          {body.split("\n").map((p, i) => <p key={i}>{p}</p>)}
          {note ? <p className="dialog-note">{note}</p> : null}
        </Dialog>
      </>
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

// Play functions only run on the story canvas, so the Docs page shows closed triggers instead of stacked modals.
const openDialog: Story["play"] = async ({ canvasElement }) => {
  await userEvent.click(within(canvasElement).getByRole("button", { name: "Open dialog" }));
};

export const Default: Story = { play: openDialog };

export const Danger: Story = {
  args: {
    title: "Remove item?",
    body: "Whole Milk Fresh 2L will be removed from your cart.",
    note: "You can add it again from the product page.",
    confirmLabel: "Remove",
    danger: true,
  },
  play: openDialog,
};

export const WithoutActions: Story = {
  args: {
    title: "Delivery slots",
    body: "Same-day delivery is available for orders placed before 2 PM.\nOrders after 2 PM arrive the next morning between 8 and 11 AM.",
    note: "",
    confirmLabel: "",
  },
  play: openDialog,
};

export const SmallScreen: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
  parameters: { docs: { description: { story: "≤ 420px: actions stack full width, primary on top." } } },
  play: openDialog,
};

export const Behaviour: Story = {
  parameters: { docs: { description: { story: "Interaction test: opens, confirms, closes and hands focus back to the trigger." } } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Open dialog" });

    await userEvent.click(trigger);
    const dialog = await canvas.findByRole("dialog", { name: args.title });
    await expect(dialog).toHaveAttribute("open");

    await userEvent.click(within(dialog).getByRole("button", { name: args.confirmLabel }));
    await expect(args.onConfirm).toHaveBeenCalledOnce();
    // The native "close" event is dispatched asynchronously.
    await waitFor(() => expect(args.onClose).toHaveBeenCalledOnce());
    await expect(dialog).not.toHaveAttribute("open");
    await expect(trigger).toHaveFocus();

    // Backdrop click: a click whose target is the <dialog> element itself.
    await userEvent.click(trigger);
    await waitFor(() => expect(dialog).toHaveAttribute("open"));
    await userEvent.click(dialog);
    await waitFor(() => expect(args.onClose).toHaveBeenCalledTimes(2));
    await expect(dialog).not.toHaveAttribute("open");
  },
};
