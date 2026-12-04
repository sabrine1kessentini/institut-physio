import { Suspense } from "react";
import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { LogoMark } from "@/components/Logo";
import { AdminNav } from "@/components/admin/client";
import { Loading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/dal";
import { db, schema } from "@/db";
import { logout } from "../actions";

export const instant = false;

async function SidebarAccount() {
  const admin = await requireAdmin();
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)` })
    .from(schema.appointments)
    .where(eq(schema.appointments.status, "demande"));
  return (
    <>
      <AdminNav badge={Number(n)} />
      <div className="mt-auto hidden border-t border-cream/10 pt-4 lg:block">
        <p className="truncate text-sm font-bold text-cream">{admin.name}</p>
        <p className="truncate text-xs text-cream/50">{admin.email}</p>
        <form action={logout} className="mt-3">
          <button className="text-xs font-semibold text-mint hover:underline">Se déconnecter</button>
        </form>
      </div>
    </>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="lg:flex">
      <aside className="sticky top-0 z-30 flex flex-col gap-3 bg-ink px-3 py-3 lg:h-screen lg:w-64 lg:shrink-0 lg:gap-6 lg:px-4 lg:py-6">
        <div className="flex items-center justify-between gap-3 px-1">
          <Link href="/admin" className="flex items-center gap-2.5">
            <LogoMark className="h-9 w-9" light />
            <span className="font-display text-sm leading-tight font-bold text-cream">
              Centre Institut Physio
              <span className="block text-xs font-semibold text-mint">Admin</span>
            </span>
          </Link>
          <form action={logout} className="lg:hidden">
            <button className="rounded-lg px-2 py-1 text-xs font-semibold text-mint">Déconnexion</button>
          </form>
        </div>
        <Suspense fallback={<div className="h-10 lg:h-72" />}>
          <SidebarAccount />
        </Suspense>
        <Link href="/" target="_blank" className="hidden text-xs font-semibold text-cream/50 hover:text-cream lg:block">
          Voir le site ↗
        </Link>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </div>
      </main>
    </div>
  );
}
