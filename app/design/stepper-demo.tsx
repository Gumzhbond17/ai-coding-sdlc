"use client";

import { useState } from "react";
import QtyStepper from "@/app/ui/qty-stepper";

export default function InContextStepper() {
  const [qty, setQty] = useState("1");
  return <QtyStepper value={qty} onChange={setQty} />;
}
