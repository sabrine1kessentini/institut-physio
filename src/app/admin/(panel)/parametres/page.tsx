import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/dal";
import { db, schema } from "@/db";
import { addAdmin, changePassword } from "../../actions";
import { Card, PageHeader, inputCls, labelCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/client";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const me = await requireAdmin();
  const admins = await db
    .select({ id: schema.admins.id, name: schema.admins.name, email: schema.admins.email })
    .from(schema.admins)
    .orderBy(asc(schema.admins.id));

  return (
    <>
      <PageHeader title="Paramètres" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Changer mon mot de passe">
          <ActionForm action={changePassword} resetOnSuccess className="space-y-3">
            <label className="block"><span className={labelCls}>Mot de passe actuel</span><input type="password" name="current" autoComplete="current-password" required className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Nouveau (8 caractères min.)</span><input type="password" name="next" autoComplete="new-password" minLength={8} required className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Confirmer</span><input type="password" name="confirm" autoComplete="new-password" required className={inputCls} /></label>
            <SubmitButton>Modifier</SubmitButton>
          </ActionForm>
        </Card>

        <Card title="Comptes administrateurs">
          <ul className="mb-5 divide-y divide-ink/5 text-sm">
            {admins.map((a) => (
              <li key={a.id} className="py-2">
                <span className="font-bold">{a.name}</span> {a.id === me.id && <span className="text-xs text-teal">(vous)</span>}
                <span className="block text-muted">{a.email}</span>
              </li>
            ))}
          </ul>
          <ActionForm action={addAdmin} resetOnSuccess className="space-y-3 border-t border-ink/10 pt-4">
            <p className="text-sm font-bold">Ajouter un compte (ex. secrétariat)</p>
            <label className="block"><span className={labelCls}>Nom</span><input name="name" required className={inputCls} /></label>
            <label className="block"><span className={labelCls}>E-mail</span><input type="email" name="email" required className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Mot de passe provisoire</span><input type="password" name="password" minLength={8} required autoComplete="new-password" className={inputCls} /></label>
            <SubmitButton>Créer le compte</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
