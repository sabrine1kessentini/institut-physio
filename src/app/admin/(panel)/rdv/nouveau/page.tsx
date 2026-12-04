import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/dal";
import { listStaff } from "@/lib/admin/queries";
import { db, schema } from "@/db";
import { todayInTunis } from "@/lib/hours";
import { createAppointment } from "../../../actions";
import { Card, PageHeader, inputCls, labelCls, btnAccent } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/client";
import { AppointmentFields } from "@/components/admin/AppointmentFields";

export const metadata: Metadata = { title: "Nouveau rendez-vous" };

export default async function NewAppointment({ searchParams }: { searchParams: Promise<{ client?: string; date?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const staff = await listStaff();
  const clientId = Number(sp.client);
  const [client] = Number.isInteger(clientId) && clientId > 0
    ? await db.select().from(schema.clients).where(eq(schema.clients.id, clientId))
    : [];

  return (
    <>
      <PageHeader title="Nouveau rendez-vous" subtitle="Pour un appel, un passage au centre ou un message WhatsApp." />
      <ActionForm action={createAppointment} className="space-y-6">
        <Card title="Client">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className={labelCls}>Nom et prénom</span>
              <input name="name" required defaultValue={client?.name} className={inputCls} />
            </label>
            <label className="block">
              <span className={labelCls}>Téléphone</span>
              <input name="phone" type="tel" required defaultValue={client?.phone} placeholder="XX XXX XXX" className={inputCls} />
            </label>
            <label className="block">
              <span className={labelCls}>E-mail (facultatif)</span>
              <input name="email" type="email" defaultValue={client?.email} className={inputCls} />
            </label>
          </div>
          <p className="mt-3 text-xs text-muted">
            Si le numéro existe déjà, le rendez-vous est ajouté à la fiche du client existant.
          </p>
          <div className="mt-4 flex flex-wrap gap-5 text-sm font-semibold">
            <label className="flex items-center gap-2"><input type="checkbox" name="firstVisit" className="h-4 w-4 accent-teal" defaultChecked={!client} /> Première visite</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="prescription" className="h-4 w-4 accent-teal" /> Ordonnance</label>
          </div>
        </Card>
        <Card title="Rendez-vous">
          <AppointmentFields d={{ date: sp.date ?? todayInTunis() }} staff={staff} />
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className={labelCls}>Statut</span>
              <select name="status" defaultValue="confirme" className={inputCls}>
                <option value="confirme">Confirmé</option>
                <option value="demande">À confirmer</option>
              </select>
            </label>
            <label className="block">
              <span className={labelCls}>Origine</span>
              <select name="source" defaultValue="telephone" className={inputCls}>
                <option value="telephone">Téléphone</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="sur-place">Sur place</option>
                <option value="fresha">Fresha</option>
              </select>
            </label>
          </div>
        </Card>
        <SubmitButton className={`${btnAccent} px-6 py-3`}>Créer le rendez-vous</SubmitButton>
      </ActionForm>
    </>
  );
}
