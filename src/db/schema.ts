import { sqliteTable, integer, text, index } from "drizzle-orm/sqlite-core";

/**
 * Montants stockés en MILLIMES (entier) : 1 TND = 1000 millimes.
 * Dates de RDV en texte « AAAA-MM-JJ », heures en « HH:MM » (heure de Tunis).
 * Horodatages techniques en millisecondes (Date.now()).
 */

export const admins = sqliteTable("admins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const staff = sqliteTable("staff", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role").notNull().default(""),
  color: text("color").notNull().default("#0f766e"),
  phone: text("phone").notNull().default(""),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  sort: integer("sort").notNull().default(0),
});

export const clients = sqliteTable(
  "clients",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    phone: text("phone").notNull().unique(),
    email: text("email").notNull().default(""),
    notes: text("notes").notNull().default(""),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("clients_name_idx").on(t.name)],
);

export const APPOINTMENT_STATUSES = ["demande", "confirme", "termine", "annule", "absent"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const appointments = sqliteTable(
  "appointments",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    ref: text("ref").notNull().unique(),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id),
    serviceSlug: text("service_slug").notNull(),
    serviceTitle: text("service_title").notNull(),
    date: text("date").notNull(),
    time: text("time"), // null = horaire flexible
    durationMin: integer("duration_min").notNull().default(45),
    staffId: integer("staff_id").references(() => staff.id),
    status: text("status").$type<AppointmentStatus>().notNull().default("demande"),
    price: integer("price"), // millimes
    depositRequired: integer("deposit_required").notNull().default(0), // millimes
    source: text("source").notNull().default("site"),
    firstVisit: integer("first_visit", { mode: "boolean" }).notNull().default(false),
    prescription: integer("prescription", { mode: "boolean" }).notNull().default(false),
    message: text("message").notNull().default(""),
    internalNote: text("internal_note").notNull().default(""),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    index("appt_date_idx").on(t.date),
    index("appt_client_idx").on(t.clientId),
    index("appt_staff_idx").on(t.staffId),
  ],
);

export const PAYMENT_KINDS = ["acompte", "solde", "seance"] as const;
export const PAYMENT_METHODS = ["especes", "carte", "virement", "cheque", "d17", "flouci"] as const;

export const payments = sqliteTable(
  "payments",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    appointmentId: integer("appointment_id")
      .notNull()
      .references(() => appointments.id),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id),
    amount: integer("amount").notNull(), // millimes
    kind: text("kind").$type<(typeof PAYMENT_KINDS)[number]>().notNull(),
    method: text("method").$type<(typeof PAYMENT_METHODS)[number]>().notNull(),
    note: text("note").notNull().default(""),
    paidAt: integer("paid_at").notNull(),
    createdBy: integer("created_by").references(() => admins.id),
  },
  (t) => [index("pay_appt_idx").on(t.appointmentId), index("pay_client_idx").on(t.clientId)],
);

export const reminders = sqliteTable(
  "reminders",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    appointmentId: integer("appointment_id")
      .notNull()
      .references(() => appointments.id),
    kind: text("kind").$type<"paiement" | "rdv">().notNull(),
    channel: text("channel").notNull().default("whatsapp"),
    amountDue: integer("amount_due").notNull().default(0),
    sentAt: integer("sent_at").notNull(),
    sentBy: integer("sent_by").references(() => admins.id),
  },
  (t) => [index("rem_appt_idx").on(t.appointmentId)],
);

export type Staff = typeof staff.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type Payment = typeof payments.$inferSelect;
