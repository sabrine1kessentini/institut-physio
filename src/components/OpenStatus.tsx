"use client";

import { openStatus } from "@/lib/hours";
import { useMinute } from "@/lib/useMinute";

/** Badge « Ouvert / Fermé » calculé en direct à l'heure de Tunis. */
export function OpenStatus({ className = "" }: { className?: string }) {
  const minute = useMinute();
  const status = minute === null ? null : openStatus(new Date(minute));

  if (!status) {
    return <span className={`inline-block h-5 w-36 rounded-full bg-current/10 ${className}`} />;
  }

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="relative flex h-2.5 w-2.5">
        {status.open && (
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-emerald-500" />
        )}
        <span
          className={`relative h-2.5 w-2.5 rounded-full ${status.open ? "bg-emerald-500" : "bg-coral"}`}
        />
      </span>
      {status.label}
    </span>
  );
}
