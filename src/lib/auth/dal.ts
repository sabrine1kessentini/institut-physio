import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, ensureDb, schema } from "@/db";
import { readSession } from "./session";

export type Admin = { id: number; name: string; email: string };

/**
 * Couche d'accès : vérifie la session et renvoie l'admin connecté,
 * sinon redirige vers la page de connexion. À appeler dans CHAQUE page et action admin.
 */
export const requireAdmin = cache(async (): Promise<Admin> => {
  const session = await readSession();
  if (!session) redirect("/admin/login");
  await ensureDb();
  const [admin] = await db
    .select({ id: schema.admins.id, name: schema.admins.name, email: schema.admins.email })
    .from(schema.admins)
    .where(eq(schema.admins.id, session.adminId));
  if (!admin) redirect("/admin/login");
  return admin;
});
