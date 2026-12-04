import type { ReactNode } from "react";

export function SectionLabel({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ${
        light ? "bg-cream/10 text-mint" : "bg-mint-soft text-teal"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${light ? "bg-mint" : "bg-teal"}`} />
      {children}
    </span>
  );
}
