import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { listBalances, listRecentPayments } from "@/lib/admin/queries";
import { PAYMENT_KIND_LABEL, PAYMENT_METHOD_LABEL, formatDate, formatDateTime, formatPhone, formatTnd, paymentReminderText, waUrl } from "@/lib/admin/format";
import { Card, Empty, PageHeader, Stat } from "@/components/admin/ui";
import { ReminderButton } from "@/components/admin/client";

export const metadata: Metadata = { title: "Paiements" };

export default async function PaymentsPage() {
  await requireAdmin();
  const [balances, recent] = await Promise.all([listBalances(), listRecentPayments()]);
  const deposits = balances.filter((b) => b.group === "acompte");
  const upcoming = balances.filter((b) => b.group === "a-venir");
  const unpaid = balances.filter((b) => b.group === "impaye");
  const sum = (xs: typeof balances) => xs.reduce((s, b) => s + b.due, 0);

  return (
    <>
      <PageHeader title="Paiements & relances" subtitle="Tout ce qui reste à encaisser : acomptes, séances à venir et impayés." />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="Acomptes en attente" value={formatTnd(sum(deposits))} hint={`${deposits.length} rendez-vous à venir`} tone="warn" />
        <Stat label="Reste à payer (à venir)" value={formatTnd(sum(upcoming))} hint={`${upcoming.length} séance(s) à venir`} />
        <Stat label="Impayés (séances passées)" value={formatTnd(sum(unpaid))} hint={`${unpaid.length} séance(s) passée(s)`} tone="dark" />
      </div>

      <div className="mt-6 space-y-6">
        <BalanceTable title="Acomptes à percevoir" rows={deposits} empty="Aucun acompte en attente." />
        <BalanceTable title="Reste à payer : séances à venir" rows={upcoming} empty="Aucun reste à payer sur les séances à venir." />
        <BalanceTable title="Impayés : séances passées" rows={unpaid} empty="Toutes les séances passées sont réglées. 🎉" />

        <Card title="Derniers paiements">
          {recent.length === 0 ? (
            <Empty>Aucun paiement enregistré.</Empty>
          ) : (
            <ul className="divide-y divide-ink/5 text-sm">
              {recent.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <Link href={`/admin/rdv/${p.appointmentId}`} className="font-bold hover:underline">{p.clientName}</Link>
                    <span className="block truncate text-xs text-muted">
                      {p.serviceTitle} · {PAYMENT_KIND_LABEL[p.kind]} · {PAYMENT_METHOD_LABEL[p.method]} · {formatDateTime(p.paidAt)}
                    </span>
                  </span>
                  <span className="font-bold text-emerald-700">+ {formatTnd(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

function BalanceTable({ title, rows, empty }: { title: string; rows: Awaited<ReturnType<typeof listBalances>>; empty: string }) {
  return (
    <Card title={title}>
      {rows.length === 0 ? (
        <Empty>{empty}</Empty>
      ) : (
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left text-xs font-bold uppercase tracking-wide text-muted">
                <th className="px-5 py-2">Client</th>
                <th className="px-2 py-2">Séance</th>
                <th className="px-2 py-2 text-right">À payer</th>
                <th className="px-2 py-2">Dernière relance</th>
                <th className="px-5 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3">
                    <Link href={`/admin/clients/${b.clientId}`} className="font-bold hover:underline">{b.clientName}</Link>
                    <span className="block text-xs text-muted">{formatPhone(b.clientPhone)}</span>
                  </td>
                  <td className="px-2 py-3">
                    <Link href={`/admin/rdv/${b.id}`} className="hover:underline">{formatDate(b.date)}</Link>
                    <span className="block text-xs text-muted">{b.serviceTitle}</span>
                  </td>
                  <td className="px-2 py-3 text-right">
                    <span className="font-display text-base font-bold text-coral-dark">{formatTnd(b.due)}</span>
                    <span className="block text-xs text-muted">
                      payé {formatTnd(b.paid)}{b.price != null && ` / ${formatTnd(b.price)}`}
                    </span>
                  </td>
                  <td className="px-2 py-3 text-xs text-muted">
                    {b.lastReminder ? (
                      <>
                        {formatDateTime(b.lastReminder)}
                        <span className="block">{b.reminderCount} relance(s)</span>
                      </>
                    ) : (
                      "Jamais relancé"
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <ReminderButton
                      appointmentId={b.id}
                      kind="paiement"
                      amountDue={b.due}
                      url={waUrl(b.clientPhone, paymentReminderText({ name: b.clientName, service: b.serviceTitle, date: b.date, due: b.due, deposit: b.isDeposit }))}
                    >
                      Relancer
                    </ReminderButton>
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
