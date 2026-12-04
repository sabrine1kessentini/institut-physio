import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { getDashboard, listAppointments, listStaff } from "@/lib/admin/queries";
import { todayInTunis } from "@/lib/hours";
import { addDays, appointmentReminderText, fmtTime, formatDate, formatPhone, formatTnd, waUrl } from "@/lib/admin/format";
import { Card, Empty, PageHeader, StatusBadge, Stat, btnAccent } from "@/components/admin/ui";
import { ReminderButton, StaffAssign } from "@/components/admin/client";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function Dashboard() {
  const admin = await requireAdmin();
  const today = todayInTunis();
  const tomorrow = addDays(today, 1);
  const monthStart = Date.parse(`${today.slice(0, 8)}01T00:00:00+01:00`);
  const [d, staff, tomorrowAppts] = await Promise.all([
    getDashboard(today, monthStart),
    listStaff(),
    listAppointments({ from: tomorrow, to: tomorrow }),
  ]);
  const activeToday = d.todayAppts.filter((a) => a.status !== "annule");
  const toRemind = tomorrowAppts.filter((a) => a.status === "confirme" || a.status === "demande");
  const maxLoad = Math.max(1, ...d.perStaff.map((s) => Number(s.n)));

  return (
    <>
      <PageHeader
        title={`Bonjour ${admin.name.split(" ")[0]}`}
        subtitle={formatDate(today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        actions={
          <Link href="/admin/rdv/nouveau" className={btnAccent}>
            + Nouveau RDV
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="RDV aujourd'hui" value={activeToday.length} hint={`${d.monthCompleted} séance(s) terminée(s) ce mois`} tone="dark" href="/admin/rdv" />
        <Stat label="À confirmer" value={d.pending} hint="Demandes du site" tone={d.pending ? "warn" : "default"} href="/admin/rdv?vue=liste&statut=demande" />
        <Stat label="Encaissé ce mois" value={formatTnd(d.monthRevenue)} hint={`${d.newClients} nouveaux clients`} tone="accent" />
        <Stat label="Reste à encaisser" value={formatTnd(d.outstanding)} hint={`${d.balancesCount} dossiers à relancer`} href="/admin/paiements" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Aujourd'hui" action={<Link href="/admin/rdv" className="text-sm font-semibold text-teal hover:underline">Planning →</Link>}>
          {d.todayAppts.length === 0 ? (
            <Empty>Aucun rendez-vous aujourd&apos;hui.</Empty>
          ) : (
            <ul className="divide-y divide-ink/5">
              {d.todayAppts.map((a) => (
                <li key={a.id} className="grid grid-cols-[3.5rem_1fr] items-center gap-3 py-3 sm:grid-cols-[3.5rem_1fr_10rem_6rem]">
                  <span className="font-display text-lg font-bold">{fmtTime(a.time)}</span>
                  <Link href={`/admin/rdv/${a.id}`} className="min-w-0 hover:underline">
                    <span className="block truncate font-bold">{a.clientName}</span>
                    <span className="block truncate text-xs text-muted">{a.serviceTitle}</span>
                  </Link>
                  <div className="col-span-2 sm:col-span-1">
                    <StaffAssign appointmentId={a.id} staffId={a.staffId} staff={staff} compact />
                  </div>
                  <div className="hidden sm:block">
                    <StatusBadge status={a.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Rappels pour demain">
            {toRemind.length === 0 ? (
              <Empty>Aucun rendez-vous demain.</Empty>
            ) : (
              <ul className="space-y-3">
                {toRemind.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">{a.clientName}</span>
                      <span className="block text-xs text-muted">
                        {fmtTime(a.time)} · {formatPhone(a.clientPhone)}
                      </span>
                    </span>
                    <ReminderButton
                      appointmentId={a.id}
                      kind="rdv"
                      url={waUrl(a.clientPhone, appointmentReminderText({ name: a.clientName, service: a.serviceTitle, date: a.date, time: a.time }))}
                    >
                      Rappeler
                    </ReminderButton>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Charge de l'équipe ce mois">
            <ul className="space-y-3">
              {d.perStaff.map((s) => (
                <li key={s.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-semibold">{s.name}</span>
                    <span className="text-muted">{Number(s.n)} RDV</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-sand">
                    <div className="h-full rounded-full" style={{ width: `${(Number(s.n) / maxLoad) * 100}%`, background: s.color }} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
