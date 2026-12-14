"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** A button that opens a small panel. Closes on Escape, on an outside click, or when `close` is called. */
export function Popover({
  label, trigger, buttonClass, panelClass = "", align = "left", children,
}: {
  label: string;
  trigger: ReactNode;
  buttonClass: string;
  panelClass?: string;
  align?: "left" | "right";
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: MouseEvent | KeyboardEvent) => {
      const outside = event instanceof KeyboardEvent ? event.key === "Escape" : !ref.current?.contains(event.target as Node);
      if (outside) setOpen(false);
    };
    document.addEventListener("mousedown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("mousedown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button type="button" className={buttonClass} aria-label={label} title={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      {open && (
        <div className={`absolute top-full z-30 mt-1.5 rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-2 shadow-xl ${align === "right" ? "right-0" : "left-0"} ${panelClass}`}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
