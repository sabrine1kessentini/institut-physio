import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

export function newRef() {
  return `IP-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(Math.random() * 36).toString(36).toUpperCase()}`;
}

/** Retrouve un client par téléphone ou le crée. */
export async function upsertClient(o: { name: string; phone: string; email?: string }) {
  const [existing] = await db.select().from(schema.clients).where(eq(schema.clients.phone, o.phone));
  if (existing) {
    if (o.email && !existing.email) {
      await db.update(schema.clients).set({ email: o.email }).where(eq(schema.clients.id, existing.id));
    }
    return existing.id;
  }
  const [row] = await db
    .insert(schema.clients)
    .values({ name: o.name, phone: o.phone, email: o.email ?? "", createdAt: Date.now() })
    .returning({ id: schema.clients.id });
  return row.id;
}
