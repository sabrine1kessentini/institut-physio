import Link from "next/link";
import type { ReactNode } from "react";
import type { AppointmentStatus } from "@/db/schema";
import { STATUS, loyaltyTier } from "@/lib/admin/format";

export const inputCls =
  "w-full rounded-xl border-0 bg-white px-3.5 py-2.5 text-sm text-ink ring-1 ring-ink/15 outline-none transition placeholder:text-muted/60 focus:ring-2 focus:ring-teal";
export const labelCls = "mb-1 block text-xs font-bold uppercase tracking-wide text-muted";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-cream transition hover:bg-teal disabled:opacity-50";
export const btnAccent =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-coral px-4 py-2.5 text-sm font-bold text-white transition hover:bg-coral-dark disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-ink ring-1 ring-ink/15 transition hover:bg-sand disabled:opacity-50";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "", title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) {
  return (
    <section className={`rounded-2xl bg-white p-5 ring-1 ring-ink/5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-display text-lg font-bold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, tone = "default", href }: { label: string; value: ReactNode; hint?: string; tone?: "default" | "accent" | "dark" | "warn"; href?: string }) {
  const tones = {
    default: "bg-white ring-1 ring-ink/5",
    accent: "bg-mint",
    dark: "bg-ink text-cream",
    warn: "bg-amber-50 ring-1 ring-amber-200",
  };
  const body = (
    <div className={`h-full rounded-2xl p-5 transition ${tones[tone]} ${href ? "hover:-translate-y-0.5 hover:shadow-lg" : ""}`}>
      <p className={`text-xs font-bold uppercase tracking-wide ${tone === "dark" ? "text-cream/60" : "text-muted"}`}>{label}</p>
      <p className="mt-2 font-display text-3xl font-bold tracking-tight">{value}</p>
      {hint && <p className={`mt-1 text-xs ${tone === "dark" ? "text-cream/60" : "text-muted"}`}>{hint}</p>}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const s = STATUS[status];
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ring-1 ${s.className}`}>{s.label}</span>;
}

export function TierBadge({ visits }: { visits: number }) {
  const t = loyaltyTier(visits);
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${t.className}`}>{t.label}</span>;
}

export function StaffDot({ name, color }: { name: string | null; color: string | null }) {
  if (!name) return <span className="text-xs font-semibold text-amber-700">Non assigné</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color ?? "#999" }} />
      {name}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border-2 border-dashed border-ink/10 p-6 text-center text-sm text-muted">{children}</p>;
}

export function Loading() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Chargement">
      <div className="h-9 w-64 rounded-xl bg-ink/10" />
      <div className="grid gap-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-ink/5" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-ink/5" />
    </div>
  );
}
