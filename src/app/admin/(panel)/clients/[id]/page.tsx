import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { getClient } from "@/lib/admin/queries";
import { todayInTunis } from "@/lib/hours";
import { fmtTime, formatDate, formatPhone, formatTnd, isInactive, loyaltyTier, waUrl } from "@/lib/admin/format";
import { updateClient } from "../../../actions";
import { Card, PageHeader, StaffDot, StatusBadge, Stat, TierBadge, inputCls, labelCls, btnAccent, btnGhost } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/client";

export const metadata: Metadata = { title: "Fiche client" };

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const c = await getClient(id);
  if (!c) notFound();
  const today = todayInTunis();
  const tier = loyaltyTier(c.visits);
  const inactive = isInactive(c.lastVisit, today) && !c.nextAppt;
  const favoriteStaff = (() => {
    const counts = new Map<string, number>();
    for (const a of c.appointments) if (a.status === "termine" && a.staffName) counts.set(a.staffName, (counts.get(a.staffName) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  })();
  const unpaid = c.appointments
    .filter((a) => (a.status === "termine" || a.status === "absent") && a.price != null && a.paid < a.price)
    .reduce((s, a) => s + (a.price! - a.paid), 0);

  return (
    <>
      <PageHeader
        title={c.name}
        subtitle={<>{formatPhone(c.phone)} · client depuis {new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(c.createdAt))}</>}
        actions={
          <>
            <a href={`tel:${c.phone}`} className={btnGhost}>Appeler</a>
            <a href={waUrl(c.phone, `Bonjour ${c.name.split(" ")[0]}, c'est le Centre Institut Physio. `)} target="_blank" rel="noopener noreferrer" className={btnGhost}>WhatsApp</a>
            <Link href={`/admin/rdv/nouveau?client=${c.id}`} className={btnAccent}>+ Nouveau RDV</Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Fidélité" value={<TierBadge visits={c.visits} />} hint={tier.next ? `${tier.next - c.visits} séance(s) avant le palier suivant` : "Palier maximum"} />
        <Stat label="Séances terminées" value={c.visits} hint={c.noShows ? `${c.noShows} absence(s)` : "Aucune absence"} />
        <Stat label="Total payé" value={formatTnd(c.totalPaid)} hint={unpaid ? `Reste dû : ${formatTnd(unpaid)}` : "Rien à régler"} tone={unpaid ? "warn" : "default"} />
        <Stat label="Dernière visite" value={c.lastVisit ? formatDate(c.lastVisit, { day: "numeric", month: "short" }) : "—"} hint={inactive ? "Inactif : pensez à le recontacter" : favoriteStaff ? `Suivi surtout par ${favoriteStaff}` : undefined} tone={inactive ? "warn" : "default"} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card title={`Historique (${c.appointments.length})`}>
          {c.appointments.length === 0 ? (
            <p className="text-sm text-muted">Aucun rendez-vous.</p>
          ) : (
            <ul className="divide-y divide-ink/5">
              {c.appointments.map((a) => (
                <li key={a.id}>
                  <Link href={`/admin/rdv/${a.id}`} className="grid grid-cols-[1fr_auto] gap-2 py-3 hover:bg-sand/40 sm:grid-cols-[9rem_1fr_7rem_6rem]">
                    <span className="text-sm font-bold">{formatDate(a.date)} · {fmtTime(a.time)}</span>
                    <span className="hidden min-w-0 sm:block">
                      <span className="block truncate text-sm">{a.serviceTitle}</span>
                      <StaffDot name={a.staffName} color={a.staffColor} />
                    </span>
                    <span><StatusBadge status={a.status} /></span>
                    <span className="hidden text-right text-sm sm:block">
                      {formatTnd(a.paid)}
                      {a.price != null && a.paid < a.price && a.status !== "annule" && (
                        <span className="block text-xs font-semibold text-coral-dark">reste {formatTnd(a.price - a.paid)}</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Fiche">
          <ActionForm action={updateClient.bind(null, c.id)} className="space-y-3">
            <label className="block"><span className={labelCls}>Nom</span><input name="name" defaultValue={c.name} required className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Téléphone</span><input name="phone" defaultValue={c.phone} required className={inputCls} /></label>
            <label className="block"><span className={labelCls}>E-mail</span><input name="email" type="email" defaultValue={c.email} className={inputCls} /></label>
            <label className="block">
              <span className={labelCls}>Notes (antécédents, préférences…)</span>
              <textarea name="notes" rows={5} defaultValue={c.notes} className={`${inputCls} resize-y`} />
            </label>
            <SubmitButton>Enregistrer</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
