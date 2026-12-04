import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { listStaff } from "@/lib/admin/queries";
import { saveStaff } from "../../actions";
import { Card, PageHeader, inputCls, labelCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/client";
import type { Staff } from "@/db/schema";

export const metadata: Metadata = { title: "Équipe" };

function StaffForm({ s }: { s?: Staff }) {
  return (
    <ActionForm action={saveStaff.bind(null, s?.id ?? null)} resetOnSuccess={!s}>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_5rem]">
        <label className="block"><span className={labelCls}>Nom</span><input name="name" defaultValue={s?.name} required className={inputCls} /></label>
        <label className="block"><span className={labelCls}>Rôle</span><input name="role" defaultValue={s?.role} placeholder="Kinésithérapeute" className={inputCls} /></label>
        <label className="block"><span className={labelCls}>Téléphone</span><input name="phone" defaultValue={s?.phone} className={inputCls} /></label>
        <label className="block"><span className={labelCls}>Couleur</span><input type="color" name="color" defaultValue={s?.color ?? "#0f766e"} className="h-10 w-full cursor-pointer rounded-xl ring-1 ring-ink/15" /></label>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" name="active" defaultChecked={s?.active ?? true} className="h-4 w-4 accent-teal" />
          Actif (apparaît dans le planning)
        </label>
        <SubmitButton>{s ? "Enregistrer" : "Ajouter"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

export default async function TeamPage() {
  await requireAdmin();
  const staff = await listStaff();
  return (
    <>
      <PageHeader title="Équipe" subtitle="Les membres actifs apparaissent comme colonnes dans le planning et peuvent être affectés aux rendez-vous." />
      <div className="space-y-4">
        {staff.map((s) => (
          <Card key={s.id} className={s.active ? "" : "opacity-60"}>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
              <h2 className="font-display text-lg font-bold">{s.name}</h2>
            </div>
            <StaffForm s={s} />
          </Card>
        ))}
        <Card title="Ajouter un membre">
          <StaffForm />
        </Card>
      </div>
    </>
  );
}
