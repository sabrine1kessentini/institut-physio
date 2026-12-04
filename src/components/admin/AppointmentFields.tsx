import { services, BILAN } from "@/lib/services";
import { tndInput } from "@/lib/admin/format";
import type { Staff } from "@/db/schema";
import { inputCls, labelCls } from "./ui";

export type ApptDefaults = {
  serviceSlug?: string;
  date?: string;
  time?: string | null;
  durationMin?: number;
  staffId?: number | null;
  price?: number | null;
  depositRequired?: number;
  internalNote?: string;
};

/** Champs communs à la création et à la modification d'un RDV. */
export function AppointmentFields({ d, staff }: { d: ApptDefaults; staff: Staff[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block sm:col-span-2">
        <span className={labelCls}>Soin</span>
        <select name="service" defaultValue={d.serviceSlug ?? ""} required className={inputCls}>
          <option value="" disabled>Choisir…</option>
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>{s.title}</option>
          ))}
          <option value={BILAN.slug}>Bilan</option>
        </select>
      </label>
      <label className="block">
        <span className={labelCls}>Date</span>
        <input type="date" name="date" defaultValue={d.date} required className={inputCls} />
      </label>
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <label className="block">
          <span className={labelCls}>Heure</span>
          <input type="time" name="time" step={300} defaultValue={d.time ?? ""} className={inputCls} />
        </label>
        <label className="block">
          <span className={labelCls}>Durée (min)</span>
          <input type="number" name="duration" min={10} max={300} step={5} defaultValue={d.durationMin ?? 45} className={inputCls} />
        </label>
      </div>
      <label className="block">
        <span className={labelCls}>Membre de l&apos;équipe</span>
        <select name="staffId" defaultValue={d.staffId ?? ""} className={inputCls}>
          <option value="">Non assigné</option>
          {staff
            .filter((s) => s.active || s.id === d.staffId)
            .map((s) => (
              <option key={s.id} value={s.id}>{s.name}{s.role ? ` · ${s.role}` : ""}</option>
            ))}
        </select>
      </label>
      <label className="block">
        <span className={labelCls}>Prix (DT)</span>
        <input name="price" inputMode="decimal" placeholder="ex. 35" defaultValue={tndInput(d.price)} className={inputCls} />
      </label>
      <label className="block">
        <span className={labelCls}>Acompte demandé (DT)</span>
        <input name="deposit" inputMode="decimal" placeholder="0" defaultValue={d.depositRequired ? tndInput(d.depositRequired) : ""} className={inputCls} />
      </label>
      <label className="block sm:col-span-2">
        <span className={labelCls}>Note interne (visible par l&apos;équipe uniquement)</span>
        <textarea name="internalNote" rows={2} defaultValue={d.internalNote} className={`${inputCls} resize-y`} />
      </label>
      <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
        <input type="checkbox" name="force" className="h-4 w-4 accent-coral" />
        Forcer même si le membre est déjà occupé sur ce créneau
      </label>
    </div>
  );
}
