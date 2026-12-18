"use client";

import { useEffect, useState } from "react";
import { btnDanger, btnGhost } from "./ui";

export function ConfirmButton({ onConfirm, label = "Delete", confirmLabel = "Confirm delete" }: { onConfirm: () => void; label?: string; confirmLabel?: string }) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);

  if (armed) {
    return (
      <button type="button" className={btnDanger} onClick={onConfirm} aria-label={confirmLabel}>
        {confirmLabel}
      </button>
    );
  }
  return (
    <button type="button" className={btnGhost} onClick={() => setArmed(true)} aria-label={label}>
      {label}
    </button>
  );
}
