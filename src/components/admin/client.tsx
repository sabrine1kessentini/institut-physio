"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { assignStaff, logReminder, setStatus, deletePayment, type FormState } from "@/app/admin/actions";
import type { AppointmentStatus } from "@/db/schema";
import { STATUS } from "@/lib/admin/format";
import { btnPrimary } from "./ui";

/* ---------- Navigation ---------- */

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: "M3 12l9-8 9 8M5 10v10h14V10" },
  { href: "/admin/rdv", label: "Rendez-vous", icon: "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" },
  { href: "/admin/clients", label: "Clients", icon: "M16 19a4 4 0 0 0-8 0M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 19a3 3 0 0 0-3-3M17 9a2.5 2.5 0 1 0 0-5" },
  { href: "/admin/paiements", label: "Paiements", icon: "M3 7h18v12H3zM3 11h18M7 15h3" },
  { href: "/admin/equipe", label: "Équipe", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0" },
  { href: "/admin/parametres", label: "Paramètres", icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19 12l2-1-1-3-2 .2-1.5-1.5L16.7 5l-3-1-1 2h-1.4l-1-2-3 1 .2 1.7L6 8.2 4 8l-1 3 2 1v1.4l-2 1 1 3 2-.2 1.5 1.5-.2 2 3 1 1-2h1.4l1 2 3-1-.2-2 1.5-1.5 2 .2 1-3-2-1z" },
];

export function AdminNav({ badge }: { badge?: number }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Administration">
      {NAV.map((n) => {
        const active = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              active ? "bg-cream text-ink" : "text-cream/70 hover:bg-cream/10 hover:text-cream"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={n.icon} />
            </svg>
            <span>{n.label}</span>
            {n.href === "/admin/rdv" && !!badge && (
              <span className="ml-auto rounded-full bg-coral px-2 py-0.5 text-xs font-bold text-white">{badge}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

/* ---------- Formulaires ---------- */

const PendingContext = createContext(false);

export function SubmitButton({ children, className = btnPrimary }: { children: ReactNode; className?: string }) {
  const status = useFormStatus();
  const pending = useContext(PendingContext) || status.pending;
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "Enregistrement…" : children}
    </button>
  );
}

/** Formulaire relié à une action serveur, avec message de succès / d'erreur. */
export function ActionForm({
  action,
  children,
  className = "",
  resetOnSuccess = false,
}: {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnSuccess && state?.ok) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      <PendingContext value={pending}>
      {children}
      {state?.error && (
        <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {state.error}
        </p>
      )}
      {state?.ok && state.message && (
        <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
          {state.message}
        </p>
      )}
      </PendingContext>
    </form>
  );
}

/* ---------- Actions rapides ---------- */

export function StaffAssign({
  appointmentId,
  staffId,
  staff,
  compact = false,
}: {
  appointmentId: number;
  staffId: number | null;
  staff: { id: number; name: string; color: string; active: boolean }[];
  compact?: boolean;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const current = staff.find((s) => s.id === staffId);
  return (
    <div>
      <div className="relative">
        {current && (
          <span className="pointer-events-none absolute top-1/2 left-3 h-2.5 w-2.5 -translate-y-1/2 rounded-full" style={{ background: current.color }} />
        )}
        <select
          aria-label="Membre de l'équipe"
          value={staffId ?? ""}
          disabled={pending}
          onChange={(e) => {
            const v = e.target.value ? Number(e.target.value) : null;
            setError(null);
            start(async () => {
              const res = await assignStaff(appointmentId, v);
              if (res?.error) setError(res.error);
            });
          }}
          className={`w-full appearance-none rounded-xl bg-white py-2 pr-8 text-sm font-semibold ring-1 outline-none focus:ring-2 focus:ring-teal disabled:opacity-60 ${
            current ? "pl-8 ring-ink/15" : "pl-3 text-amber-800 ring-amber-300"
          } ${compact ? "py-1.5 text-xs" : ""}`}
        >
          <option value="">Non assigné</option>
          {staff
            .filter((s) => s.active || s.id === staffId)
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
        </select>
        <svg className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {error && <p className="mt-1 text-xs font-semibold text-rose-700">{error}</p>}
    </div>
  );
}

export function StatusButtons({ appointmentId, status }: { appointmentId: number; status: AppointmentStatus }) {
  const [pending, start] = useTransition();
  const options: AppointmentStatus[] = ["demande", "confirme", "termine", "absent", "annule"];
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((s) => (
        <button
          key={s}
          type="button"
          disabled={pending || s === status}
          onClick={() => start(() => setStatus(appointmentId, s))}
          className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 transition disabled:cursor-default ${
            s === status ? STATUS[s].className : "bg-white text-muted ring-ink/10 hover:bg-sand"
          }`}
        >
          {STATUS[s].label}
        </button>
      ))}
    </div>
  );
}

/** Ouvre WhatsApp avec le message prérempli et enregistre la relance. */
export function ReminderButton({
  appointmentId,
  kind,
  amountDue = 0,
  url,
  children,
  className = "",
}: {
  appointmentId: number;
  kind: "paiement" | "rdv";
  amountDue?: number;
  url: string;
  children: ReactNode;
  className?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        window.open(url, "_blank", "noopener,noreferrer");
        start(() => logReminder(appointmentId, kind, amountDue));
      }}
      className={
        className ||
        "inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-600 disabled:opacity-60"
      }
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
      </svg>
      {children}
    </button>
  );
}

export function DeletePaymentButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm("Supprimer ce paiement ?")) start(() => deletePayment(id));
      }}
      className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50"
    >
      Supprimer
    </button>
  );
}

export function ConfirmSubmit({ message, children, className }: { message: string; children: ReactNode; className: string }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

/** Navigation par paramètres d'URL (filtres). */
export function FilterSelect({ name, value, options, label }: { name: string; value: string; options: { value: string; label: string }[]; label: string }) {
  const router = useRouter();
  const path = usePathname();
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => {
        const sp = new URLSearchParams(window.location.search);
        if (e.target.value) sp.set(name, e.target.value);
        else sp.delete(name);
        router.push(`${path}?${sp.toString()}`);
      }}
      className="rounded-xl bg-white px-3 py-2 text-sm font-semibold ring-1 ring-ink/15 outline-none focus:ring-2 focus:ring-teal"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
