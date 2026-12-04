import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { listClients } from "@/lib/admin/queries";
import { todayInTunis } from "@/lib/hours";
import { formatDate, formatPhone, formatTnd, isInactive } from "@/lib/admin/format";
import { Card, Empty, PageHeader, TierBadge, btnGhost, inputCls } from "@/components/admin/ui";
import { FilterSelect } from "@/components/admin/client";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string; tri?: string; filtre?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const today = todayInTunis();
  let clients = await listClients(sp.q);
  if (sp.filtre === "inactifs") clients = clients.filter((c) => isInactive(c.lastVisit, today) && !c.nextAppt);
  if (sp.filtre === "fideles") clients = clients.filter((c) => c.visits >= 10);
  if (sp.tri === "visites") clients = [...clients].sort((a, b) => b.visits - a.visits);
  if (sp.tri === "depense") clients = [...clients].sort((a, b) => b.totalPaid - a.totalPaid);
  if (sp.tri === "recent") clients = [...clients].sort((a, b) => (b.lastVisit ?? "").localeCompare(a.lastVisit ?? ""));

  return (
    <>
      <PageHeader title="Clients" subtitle={`${clients.length} client${clients.length > 1 ? "s" : ""}`} />
      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <form className="flex flex-1 items-center gap-2">
            <input name="q" defaultValue={sp.q} placeholder="Nom ou téléphone…" className={`${inputCls} min-w-48`} />
            <button className={btnGhost}>Rechercher</button>
          </form>
          <FilterSelect
            name="filtre"
            label="Filtre"
            value={sp.filtre ?? ""}
            options={[
              { value: "", label: "Tous les clients" },
              { value: "fideles", label: "Fidèles et VIP (10+ séances)" },
              { value: "inactifs", label: "Inactifs depuis 60 jours" },
            ]}
          />
          <FilterSelect
            name="tri"
            label="Tri"
            value={sp.tri ?? ""}
            options={[
              { value: "", label: "Tri : nom" },
              { value: "visites", label: "Tri : nombre de séances" },
              { value: "depense", label: "Tri : total payé" },
              { value: "recent", label: "Tri : dernière visite" },
            ]}
          />
        </div>

        {clients.length === 0 ? (
          <Empty>Aucun client. Ils apparaissent ici dès la première demande de rendez-vous.</Empty>
        ) : (
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[46rem] text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-left text-xs font-bold uppercase tracking-wide text-muted">
                  <th className="px-5 py-2">Client</th>
                  <th className="px-2 py-2">Fidélité</th>
                  <th className="px-2 py-2 text-right">Séances</th>
                  <th className="px-2 py-2">Dernière visite</th>
                  <th className="px-2 py-2">Prochain RDV</th>
                  <th className="px-5 py-2 text-right">Total payé</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {clients.map((c) => (
                  <tr key={c.id} className="hover:bg-sand/50">
                    <td className="px-5 py-3">
                      <Link href={`/admin/clients/${c.id}`} className="font-bold hover:underline">{c.name}</Link>
                      <span className="block text-xs text-muted">{formatPhone(c.phone)}</span>
                    </td>
                    <td className="px-2 py-3">
                      <TierBadge visits={c.visits} />
                      {isInactive(c.lastVisit, today) && !c.nextAppt && (
                        <span className="ml-1.5 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600">inactif</span>
                      )}
                    </td>
                    <td className="px-2 py-3 text-right font-semibold">
                      {c.visits}
                      {c.noShows > 0 && <span className="ml-1 text-xs text-rose-600">({c.noShows} abs.)</span>}
                    </td>
                    <td className="px-2 py-3">{c.lastVisit ? formatDate(c.lastVisit) : "—"}</td>
                    <td className="px-2 py-3">{c.nextAppt ? formatDate(c.nextAppt) : "—"}</td>
                    <td className="px-5 py-3 text-right font-semibold">{formatTnd(c.totalPaid)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
