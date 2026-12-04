import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { listAppointments, listStaff, type ApptRow } from "@/lib/admin/queries";
import { todayInTunis } from "@/lib/hours";
import { addDays, fmtTime, formatDate, formatPhone, formatTnd, STATUS } from "@/lib/admin/format";
import { APPOINTMENT_STATUSES, type AppointmentStatus } from "@/db/schema";
import { Card, Empty, PageHeader, StatusBadge, btnAccent, btnGhost, inputCls } from "@/components/admin/ui";
import { FilterSelect, StaffAssign } from "@/components/admin/client";

export const metadata: Metadata = { title: "Rendez-vous" };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function RdvPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const sp = await searchParams;
  const today = todayInTunis();
  const vue = one(sp.vue) === "liste" ? "liste" : "planning";
  const staff = await listStaff();

  const tabs = (
    <div className="inline-flex rounded-xl bg-white p-1 ring-1 ring-ink/10">
      {(["planning", "liste"] as const).map((v) => (
        <Link
          key={v}
          href={`/admin/rdv?vue=${v}`}
          className={`rounded-lg px-4 py-2 text-sm font-bold capitalize ${vue === v ? "bg-ink text-cream" : "text-muted hover:text-ink"}`}
        >
          {v}
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <PageHeader
        title="Rendez-vous"
        subtitle="Affectez un membre de l'équipe à chaque rendez-vous."
        actions={
          <>
            {tabs}
            <Link href="/admin/rdv/nouveau" className={btnAccent}>
              + Nouveau RDV
            </Link>
          </>
        }
      />
      {vue === "planning" ? (
        <Planning date={/^\d{4}-\d{2}-\d{2}$/.test(one(sp.date)) ? one(sp.date) : today} today={today} staff={staff} />
      ) : (
        <List sp={sp} today={today} staff={staff} />
      )}
    </>
  );
}

type StaffList = Awaited<ReturnType<typeof listStaff>>;

async function Planning({ date, today, staff }: { date: string; today: string; staff: StaffList }) {
  const appts = (await listAppointments({ from: date, to: date })).filter((a) => a.status !== "annule");
  const columns = [
    ...staff.filter((s) => s.active).map((s) => ({ id: s.id as number | null, name: s.name, color: s.color })),
    { id: null, name: "Non assigné", color: "#d97706" },
  ];

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link href={`/admin/rdv?date=${addDays(date, -1)}`} className={btnGhost} aria-label="Jour précédent">←</Link>
        <Link href={`/admin/rdv?date=${today}`} className={btnGhost}>Aujourd&apos;hui</Link>
        <Link href={`/admin/rdv?date=${addDays(date, 1)}`} className={btnGhost} aria-label="Jour suivant">→</Link>
        <form className="flex items-center gap-2">
          <input type="date" name="date" defaultValue={date} className={`${inputCls} w-auto`} aria-label="Choisir une date" />
          <button className={btnGhost}>Voir</button>
        </form>
        <p className="ml-auto font-display text-lg font-bold first-letter:uppercase">
          {formatDate(date, { weekday: "long", day: "numeric", month: "long" })} · {appts.length} RDV
        </p>
      </div>

      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="grid min-w-[60rem] gap-3" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
          {columns.map((col) => {
            const items = appts.filter((a) => a.staffId === col.id);
            return (
              <div key={col.id ?? "none"} className="rounded-2xl bg-white/60 p-2 ring-1 ring-ink/5">
                <div className="mb-2 flex items-center gap-2 px-2 pt-1">
                  <span className="h-3 w-3 rounded-full" style={{ background: col.color }} />
                  <span className="text-sm font-bold">{col.name}</span>
                  <span className="ml-auto text-xs text-muted">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.length === 0 && <p className="px-2 py-6 text-center text-xs text-muted">Libre</p>}
                  {items.map((a) => (
                    <PlanningCard key={a.id} a={a} staff={staff} color={col.color} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

function PlanningCard({ a, staff, color }: { a: ApptRow; staff: StaffList; color: string }) {
  return (
    <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-ink/5" style={{ borderLeft: `4px solid ${color}` }}>
      <Link href={`/admin/rdv/${a.id}`} className="block">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display font-bold">{fmtTime(a.time)}</span>
          <span className="text-xs text-muted">{a.durationMin} min</span>
        </div>
        <p className="mt-1 truncate text-sm font-bold hover:underline">{a.clientName}</p>
        <p className="truncate text-xs text-muted">{a.serviceTitle}</p>
      </Link>
      <div className="mt-2 flex items-center gap-2">
        <StatusBadge status={a.status} />
        {a.firstVisit && <span className="rounded-full bg-mint-soft px-2 py-0.5 text-[0.65rem] font-bold text-teal">1re visite</span>}
      </div>
      <div className="mt-2">
        <StaffAssign appointmentId={a.id} staffId={a.staffId} staff={staff} compact />
      </div>
    </div>
  );
}

async function List({ sp, today, staff }: { sp: Record<string, string | string[] | undefined>; today: string; staff: StaffList }) {
  const statusRaw = one(sp.statut) as AppointmentStatus;
  const status = APPOINTMENT_STATUSES.includes(statusRaw) ? statusRaw : "";
  const membre = one(sp.membre);
  const periode = one(sp.periode) || "avenir";
  const q = one(sp.q);
  const range =
    periode === "passes" ? { from: addDays(today, -90), to: addDays(today, -1) } : periode === "tous" ? {} : { from: today };
  const appts = await listAppointments({
    ...range,
    status,
    staffId: membre === "none" ? "none" : membre ? Number(membre) : null,
    q,
  });
  const rows = periode === "passes" ? [...appts].reverse() : appts;

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <form className="flex flex-1 items-center gap-2">
          <input type="hidden" name="vue" value="liste" />
          {status && <input type="hidden" name="statut" value={status} />}
          {membre && <input type="hidden" name="membre" value={membre} />}
          <input type="hidden" name="periode" value={periode} />
          <input name="q" defaultValue={q} placeholder="Nom, téléphone ou référence…" className={`${inputCls} min-w-48`} />
          <button className={btnGhost}>Rechercher</button>
        </form>
        <FilterSelect
          name="periode"
          label="Période"
          value={periode}
          options={[
            { value: "avenir", label: "À venir" },
            { value: "passes", label: "90 derniers jours" },
            { value: "tous", label: "Tout" },
          ]}
        />
        <FilterSelect
          name="statut"
          label="Statut"
          value={status}
          options={[{ value: "", label: "Tous statuts" }, ...APPOINTMENT_STATUSES.map((s) => ({ value: s, label: STATUS[s].label }))]}
        />
        <FilterSelect
          name="membre"
          label="Membre"
          value={membre}
          options={[
            { value: "", label: "Toute l'équipe" },
            { value: "none", label: "Non assigné" },
            ...staff.map((s) => ({ value: String(s.id), label: s.name })),
          ]}
        />
      </div>

      {rows.length === 0 ? (
        <Empty>Aucun rendez-vous ne correspond.</Empty>
      ) : (
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[52rem] text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left text-xs font-bold uppercase tracking-wide text-muted">
                <th className="px-5 py-2">Date</th>
                <th className="px-2 py-2">Client</th>
                <th className="px-2 py-2">Soin</th>
                <th className="w-44 px-2 py-2">Membre</th>
                <th className="px-2 py-2">Statut</th>
                <th className="px-5 py-2 text-right">Payé / Prix</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((a) => (
                <tr key={a.id} className="hover:bg-sand/50">
                  <td className="px-5 py-3 whitespace-nowrap">
                    <Link href={`/admin/rdv/${a.id}`} className="font-bold hover:underline">
                      {formatDate(a.date)} · {fmtTime(a.time)}
                    </Link>
                    <span className="block text-xs text-muted">{a.ref}</span>
                  </td>
                  <td className="px-2 py-3">
                    <Link href={`/admin/clients/${a.clientId}`} className="font-semibold hover:underline">{a.clientName}</Link>
                    <span className="block text-xs text-muted">{formatPhone(a.clientPhone)}</span>
                  </td>
                  <td className="px-2 py-3">
                    {a.serviceTitle}
                    {a.source === "site" && <span className="ml-1.5 rounded bg-sky-50 px-1.5 py-0.5 text-[0.65rem] font-bold text-sky-700">site</span>}
                  </td>
                  <td className="px-2 py-3">
                    <StaffAssign appointmentId={a.id} staffId={a.staffId} staff={staff} compact />
                  </td>
                  <td className="px-2 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <span className={a.price != null && a.paid >= a.price ? "font-bold text-emerald-700" : "font-semibold"}>
                      {formatTnd(a.paid)}
                    </span>
                    <span className="text-muted"> / {formatTnd(a.price)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
