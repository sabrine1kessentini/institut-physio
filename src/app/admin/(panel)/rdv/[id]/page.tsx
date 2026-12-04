import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { getAppointment, listStaff } from "@/lib/admin/queries";
import {
  PAYMENT_KIND_LABEL,
  PAYMENT_METHOD_LABEL,
  appointmentReminderText,
  fmtTime,
  formatDate,
  formatDateTime,
  formatPhone,
  formatTnd,
  paymentReminderText,
  waUrl,
} from "@/lib/admin/format";
import { PAYMENT_KINDS, PAYMENT_METHODS } from "@/db/schema";
import { addPayment, deleteAppointment, updateAppointment } from "../../../actions";
import { Card, PageHeader, StatusBadge, inputCls, labelCls, btnPrimary, btnGhost } from "@/components/admin/ui";
import { ActionForm, ConfirmSubmit, DeletePaymentButton, ReminderButton, StatusButtons, SubmitButton } from "@/components/admin/client";
import { AppointmentFields } from "@/components/admin/AppointmentFields";

export const metadata: Metadata = { title: "Rendez-vous" };

export default async function AppointmentPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [a, staff] = await Promise.all([getAppointment(id), listStaff()]);
  if (!a) notFound();

  const price = a.price ?? 0;
  const balance = Math.max(0, price - a.paid);
  const depositDue = Math.max(0, a.depositRequired - a.paid);
  const isDeposit = (a.status === "demande" || a.status === "confirme") && depositDue > 0;
  const reminderDue = a.status === "annule" ? 0 : isDeposit ? depositDue : balance;

  return (
    <>
      <PageHeader
        title={a.clientName}
        subtitle={
          <>
            <span className="first-letter:uppercase">{formatDate(a.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span> · {fmtTime(a.time)} · {a.serviceTitle} · Réf. {a.ref}
          </>
        }
        actions={
          <>
            <a href={`/admin/ticket/${a.id}`} target="_blank" rel="noopener" className={btnGhost}>🧾 Imprimer le ticket</a>
            <Link href={`/admin/clients/${a.clientId}`} className={btnGhost}>Fiche client</Link>
            <a href={`tel:${a.clientPhone}`} className={btnGhost}>Appeler</a>
            <ReminderButton
              appointmentId={a.id}
              kind="rdv"
              url={waUrl(a.clientPhone, appointmentReminderText({ name: a.clientName, service: a.serviceTitle, date: a.date, time: a.time }))}
              className={btnGhost}
            >
              Rappel RDV
            </ReminderButton>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card title="Statut" action={<StatusBadge status={a.status} />}>
            <StatusButtons appointmentId={a.id} status={a.status} />
            {a.status === "demande" && (
              <p className="mt-3 text-sm text-amber-800">
                Demande à confirmer : appelez le client, puis passez le statut à « Confirmé ».
              </p>
            )}
          </Card>

          <Card title="Détails du rendez-vous">
            <ActionForm action={updateAppointment.bind(null, a.id)}>
              <AppointmentFields
                d={{
                  serviceSlug: a.serviceSlug,
                  date: a.date,
                  time: a.time,
                  durationMin: a.durationMin,
                  staffId: a.staffId,
                  price: a.price,
                  depositRequired: a.depositRequired,
                  internalNote: a.internalNote,
                }}
                staff={staff}
              />
              <div className="mt-4">
                <SubmitButton>Enregistrer</SubmitButton>
              </div>
            </ActionForm>
          </Card>

          {(a.message || a.source === "site") && (
            <Card title="Demande du patient">
              <dl className="grid gap-2 text-sm sm:grid-cols-3">
                <div><dt className="text-muted">Origine</dt><dd className="font-semibold capitalize">{a.source}</dd></div>
                <div><dt className="text-muted">1re visite</dt><dd className="font-semibold">{a.firstVisit ? "Oui" : "Non"}</dd></div>
                <div><dt className="text-muted">Ordonnance</dt><dd className="font-semibold">{a.prescription ? "Oui" : "Non"}</dd></div>
              </dl>
              {a.message && <p className="mt-4 rounded-xl bg-sand p-4 text-sm whitespace-pre-line">{a.message}</p>}
            </Card>
          )}

          <form action={deleteAppointment.bind(null, a.id)}>
            <ConfirmSubmit
              message="Supprimer ce rendez-vous ? (S'il a des paiements, il sera annulé au lieu d'être supprimé.)"
              className="text-sm font-semibold text-rose-600 hover:underline"
            >
              Supprimer le rendez-vous
            </ConfirmSubmit>
          </form>
        </div>

        <div className="space-y-6">
          <Card title="Paiement">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Prix</dt><dd className="font-bold">{formatTnd(a.price)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Acompte demandé</dt><dd className="font-semibold">{formatTnd(a.depositRequired)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Déjà payé</dt><dd className="font-bold text-emerald-700">{formatTnd(a.paid)}</dd></div>
              <div className="flex justify-between border-t border-ink/10 pt-2">
                <dt className="font-bold">Reste à payer</dt>
                <dd className={`font-display text-xl font-bold ${balance ? "text-coral-dark" : "text-emerald-700"}`}>{formatTnd(balance)}</dd>
              </div>
            </dl>
            {isDeposit && (
              <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
                Acompte en attente : {formatTnd(depositDue)}
              </p>
            )}
            {reminderDue > 0 && (
              <div className="mt-3">
                <ReminderButton
                  appointmentId={a.id}
                  kind="paiement"
                  amountDue={reminderDue}
                  url={waUrl(a.clientPhone, paymentReminderText({ name: a.clientName, service: a.serviceTitle, date: a.date, due: reminderDue, deposit: isDeposit }))}
                >
                  Relancer le paiement ({formatTnd(reminderDue)})
                </ReminderButton>
              </div>
            )}

            <ActionForm action={addPayment.bind(null, a.id)} resetOnSuccess className="mt-5 space-y-3 border-t border-ink/10 pt-5">
              <p className="text-sm font-bold">Encaisser un paiement</p>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className={labelCls}>Montant (DT)</span>
                  <input name="amount" inputMode="decimal" required defaultValue={isDeposit ? String(depositDue / 1000).replace(".", ",") : balance ? String(balance / 1000).replace(".", ",") : ""} className={inputCls} />
                </label>
                <label className="block">
                  <span className={labelCls}>Type</span>
                  <select name="kind" defaultValue={isDeposit ? "acompte" : a.paid > 0 ? "solde" : "seance"} className={inputCls}>
                    {PAYMENT_KINDS.map((k) => <option key={k} value={k}>{PAYMENT_KIND_LABEL[k]}</option>)}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className={labelCls}>Moyen</span>
                <select name="method" defaultValue="especes" className={inputCls}>
                  {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{PAYMENT_METHOD_LABEL[m]}</option>)}
                </select>
              </label>
              <input name="note" placeholder="Note (facultatif)" className={inputCls} />
              <SubmitButton className={`${btnPrimary} w-full`}>Enregistrer le paiement</SubmitButton>
            </ActionForm>
          </Card>

          <Card title="Historique">
            {a.payments.length === 0 && a.reminders.length === 0 ? (
              <p className="text-sm text-muted">Aucun paiement ni relance.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {a.payments.map((p) => (
                  <li key={`p${p.id}`} className="flex items-start justify-between gap-3">
                    <span>
                      <span className="font-bold text-emerald-700">+ {formatTnd(p.amount)}</span>{" "}
                      <span className="text-muted">{PAYMENT_KIND_LABEL[p.kind]} · {PAYMENT_METHOD_LABEL[p.method]}</span>
                      <span className="block text-xs text-muted">{formatDateTime(p.paidAt)}{p.note && ` · ${p.note}`}</span>
                    </span>
                    <DeletePaymentButton id={p.id} />
                  </li>
                ))}
                {a.reminders.map((r) => (
                  <li key={`r${r.id}`} className="text-muted">
                    <span className="font-semibold text-ink">{r.kind === "paiement" ? "Relance paiement" : "Rappel RDV"}</span> WhatsApp
                    {r.amountDue > 0 && ` (${formatTnd(r.amountDue)})`}
                    <span className="block text-xs">{formatDateTime(r.sentAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Client">
            <p className="font-bold">{a.clientName}</p>
            <p className="text-sm text-muted">{formatPhone(a.clientPhone)}{a.clientEmail && ` · ${a.clientEmail}`}</p>
          </Card>
        </div>
      </div>
    </>
  );
}
