"use client";

export const clampQty = (v: number, max = 99) => Math.max(1, Math.min(max, Math.trunc(v) || 1));

type Props = {
  value: string; // string so the field can be cleared while typing
  onChange: (value: string) => void;
  max?: number;
  disabled?: boolean;
  size?: "md" | "lg"; // lg = qty-stepper-lg, paired with btn-primary is-lg
};

export default function QtyStepper({ value, onChange, max = 99, disabled, size = "md" }: Props) {
  const step = (d: number) => onChange(String(clampQty(Number(value) + d, max)));

  return (
    <div className={size === "lg" ? "qty is-lg" : "qty"}>
      <button type="button" aria-label="Decrease quantity" disabled={disabled} onClick={() => step(-1)}>−</button>
      <input
        type="number" min={1} max={max} inputMode="numeric" aria-label="Quantity"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => onChange(String(clampQty(Number(value), max)))}
      />
      <button type="button" aria-label="Increase quantity" disabled={disabled} onClick={() => step(1)}>+</button>
    </div>
  );
}
