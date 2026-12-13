import { useEffect, type ReactNode } from "react";

/** Een eenvoudig venster in het midden van het scherm. Esc of een tik ernaast sluit het. */
export function Kiezer({ titel, onSluit, toets, children }: { titel: ReactNode; onSluit: () => void; toets?: (k: string) => void; children: ReactNode }) {
  useEffect(() => {
    const t = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSluit();
      else toets?.(e.key);
    };
    window.addEventListener("keydown", t);
    return () => window.removeEventListener("keydown", t);
  }, [onSluit, toets]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-in fade-in duration-150" onClick={onSluit}>
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-2xl bg-white p-5 shadow-2xl animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4">{titel}</div>
        {children}
      </div>
    </div>
  );
}
