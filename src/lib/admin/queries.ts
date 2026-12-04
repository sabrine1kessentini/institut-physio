import "server-only";
import { and, asc, desc, eq, gte, inArray, like, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import type { AppointmentStatus } from "@/db/schema";

const { appointments: A, clients: C, staff: S, payments: P, reminders: R } = schema;

/** Montant déjà réglé pour un RDV (sous-requête). */
const paidSql = sql<number>`coalesce((select sum(p.amount) from payments p where p.appointment_id = "appointments"."id"), 0)`;

const apptColumns = {
  id: A.id,
  ref: A.ref,
  date: A.date,
  time: A.time,
  durationMin: A.durationMin,
  status: A.status,
  serviceTitle: A.serviceTitle,
  serviceSlug: A.serviceSlug,
  price: A.price,
  depositRequired: A.depositRequired,
  source: A.source,
  firstVisit: A.firstVisit,
  createdAt: A.createdAt,
  staffId: A.staffId,
  clientId: A.clientId,
  clientName: C.name,
  clientPhone: C.phone,
  staffName: S.name,
  staffColor: S.color,
  paid: paidSql,
};

export type ApptRow = Awaited<ReturnType<typeof listAppointments>>[number];

export async function listStaff(onlyActive = false) {
  return db
    .select()
    .from(S)
    .where(onlyActive ? eq(S.active, true) : undefined)
    .orderBy(asc(S.sort), asc(S.id));
}

export async function listAppointments(f: {
  from?: string;
  to?: string;
  status?: AppointmentStatus | "";
  staffId?: number | "none" | null;
  q?: string;
  limit?: number;
}) {
  const where: SQL[] = [];
  if (f.from) where.push(gte(A.date, f.from));
  if (f.to) where.push(lte(A.date, f.to));
  if (f.status) where.push(eq(A.status, f.status));
  if (f.staffId === "none") where.push(sql`${A.staffId} is null`);
  else if (typeof f.staffId === "number") where.push(eq(A.staffId, f.staffId));
  if (f.q) {
    const q = `%${f.q.trim()}%`;
    where.push(or(like(C.name, q), like(C.phone, q), like(A.ref, q))!);
  }
  return db
    .select(apptColumns)
    .from(A)
    .innerJoin(C, eq(A.clientId, C.id))
    .leftJoin(S, eq(A.staffId, S.id))
    .where(where.length ? and(...where) : undefined)
    .orderBy(asc(A.date), sql`${A.time} is null`, asc(A.time))
    .limit(f.limit ?? 500);
}

export async function getAppointment(id: number) {
  const [appt] = await db
    .select({ ...apptColumns, message: A.message, internalNote: A.internalNote, prescription: A.prescription, clientEmail: C.email })
    .from(A)
    .innerJoin(C, eq(A.clientId, C.id))
    .leftJoin(S, eq(A.staffId, S.id))
    .where(eq(A.id, id));
  if (!appt) return null;
  const [pays, rems] = await Promise.all([
    db.select().from(P).where(eq(P.appointmentId, id)).orderBy(desc(P.paidAt)),
    db.select().from(R).where(eq(R.appointmentId, id)).orderBy(desc(R.sentAt)),
  ]);
  return { ...appt, payments: pays, reminders: rems };
}

/** RDV d'un membre qui chevauchent un créneau (hors annulés). */
export async function findConflicts(o: { staffId: number; date: string; time: string; durationMin: number; excludeId?: number }) {
  const rows = await db
    .select({ id: A.id, time: A.time, durationMin: A.durationMin, clientName: C.name })
    .from(A)
    .innerJoin(C, eq(A.clientId, C.id))
    .where(
      and(
        eq(A.staffId, o.staffId),
        eq(A.date, o.date),
        sql`${A.time} is not null`,
        inArray(A.status, ["demande", "confirme"]),
        o.excludeId ? ne(A.id, o.excludeId) : undefined,
      ),
    );
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const start = toMin(o.time);
  const end = start + o.durationMin;
  return rows.filter((r) => {
    const s = toMin(r.time!);
    return s < end && start < s + r.durationMin;
  });
}

/* ---------- Clients & fidélité ---------- */

// Sous-requêtes écrites avec des alias explicites : Drizzle n'ajoute pas le nom de table
// aux colonnes quand la requête principale ne porte que sur « clients ».
const clientStats = {
  visits: sql<number>`(select count(*) from appointments a where a.client_id = "clients"."id" and a.status = 'termine')`,
  noShows: sql<number>`(select count(*) from appointments a where a.client_id = "clients"."id" and a.status = 'absent')`,
  lastVisit: sql<string | null>`(select max(a.date) from appointments a where a.client_id = "clients"."id" and a.status = 'termine')`,
  nextAppt: sql<string | null>`(select min(a.date) from appointments a where a.client_id = "clients"."id" and a.status in ('demande','confirme') and a.date >= date('now'))`,
  totalPaid: sql<number>`coalesce((select sum(p.amount) from payments p where p.client_id = "clients"."id"), 0)`,
};

export async function listClients(q?: string) {
  const term = q?.trim();
  return db
    .select({ id: C.id, name: C.name, phone: C.phone, email: C.email, createdAt: C.createdAt, ...clientStats })
    .from(C)
    .where(term ? or(like(C.name, `%${term}%`), like(C.phone, `%${term}%`)) : undefined)
    .orderBy(asc(C.name))
    .limit(500);
}

export async function getClient(id: number) {
  const [client] = await db
    .select({ id: C.id, name: C.name, phone: C.phone, email: C.email, notes: C.notes, createdAt: C.createdAt, ...clientStats })
    .from(C)
    .where(eq(C.id, id));
  if (!client) return null;
  const appts = await db
    .select(apptColumns)
    .from(A)
    .innerJoin(C, eq(A.clientId, C.id))
    .leftJoin(S, eq(A.staffId, S.id))
    .where(eq(A.clientId, id))
    .orderBy(desc(A.date), desc(A.time));
  return { ...client, appointments: appts };
}

/* ---------- Paiements ---------- */

/**
 * RDV (hors annulés) pour lesquels il reste de l'argent à encaisser :
 *  - « acompte » : séance à venir dont l'acompte demandé n'est pas encore versé ;
 *  - « a-venir » : séance à venir avec un prix et un reste à payer ;
 *  - « impaye »  : séance passée (terminée ou absence) pas entièrement réglée.
 */
export async function listBalances() {
  const lastReminder = sql<number | null>`(select max(r.sent_at) from reminders r where r.appointment_id = "appointments"."id" and r.kind = 'paiement')`;
  const reminderCount = sql<number>`(select count(*) from reminders r where r.appointment_id = "appointments"."id" and r.kind = 'paiement')`;
  const rows = await db
    .select({ ...apptColumns, lastReminder, reminderCount })
    .from(A)
    .innerJoin(C, eq(A.clientId, C.id))
    .leftJoin(S, eq(A.staffId, S.id))
    .where(
      and(
        inArray(A.status, ["demande", "confirme", "termine", "absent"]),
        or(
          sql`${A.price} is not null and ${paidSql} < ${A.price}`,
          sql`${A.depositRequired} > 0 and ${paidSql} < ${A.depositRequired} and ${A.status} in ('demande','confirme')`,
        ),
      ),
    )
    .orderBy(asc(A.date));
  return rows.map((r) => {
    const upcoming = r.status === "demande" || r.status === "confirme";
    const isDeposit = upcoming && r.depositRequired > r.paid;
    const remaining = Math.max(0, (r.price ?? 0) - r.paid);
    const due = isDeposit ? r.depositRequired - r.paid : remaining;
    const group: "acompte" | "a-venir" | "impaye" = isDeposit ? "acompte" : upcoming ? "a-venir" : "impaye";
    return { ...r, isDeposit, remaining, due, group };
  });
}

export async function listRecentPayments(limit = 30) {
  return db
    .select({
      id: P.id,
      amount: P.amount,
      kind: P.kind,
      method: P.method,
      paidAt: P.paidAt,
      clientName: C.name,
      clientId: C.id,
      appointmentId: P.appointmentId,
      serviceTitle: A.serviceTitle,
    })
    .from(P)
    .innerJoin(C, eq(P.clientId, C.id))
    .innerJoin(A, eq(P.appointmentId, A.id))
    .orderBy(desc(P.paidAt))
    .limit(limit);
}

/* ---------- Tableau de bord ---------- */

export async function getDashboard(today: string, monthStartMs: number) {
  const [todayAppts, pending, monthRevenue, monthCompleted, newClients, perStaff] = await Promise.all([
    listAppointments({ from: today, to: today }),
    db.select({ n: sql<number>`count(*)` }).from(A).where(eq(A.status, "demande")),
    db.select({ total: sql<number>`coalesce(sum(${P.amount}), 0)` }).from(P).where(gte(P.paidAt, monthStartMs)),
    db
      .select({ n: sql<number>`count(*)` })
      .from(A)
      .where(and(eq(A.status, "termine"), gte(A.date, today.slice(0, 8) + "01"))),
    db.select({ n: sql<number>`count(*)` }).from(C).where(gte(C.createdAt, monthStartMs)),
    db
      .select({ id: S.id, name: S.name, color: S.color, n: sql<number>`count(${A.id})` })
      .from(S)
      .leftJoin(
        A,
        and(eq(A.staffId, S.id), gte(A.date, today.slice(0, 8) + "01"), inArray(A.status, ["confirme", "termine"])),
      )
      .where(eq(S.active, true))
      .groupBy(S.id)
      .orderBy(asc(S.sort)),
  ]);
  const balances = await listBalances();
  return {
    todayAppts,
    pending: Number(pending[0].n),
    monthRevenue: Number(monthRevenue[0].total),
    monthCompleted: Number(monthCompleted[0].n),
    newClients: Number(newClients[0].n),
    perStaff,
    outstanding: balances.reduce((s, b) => s + Math.max(b.remaining, b.due), 0),
    balancesCount: balances.length,
  };
}
