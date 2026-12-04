import "server-only";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";
import { hashPassword } from "@/lib/auth/password";

/**
 * Base de données :
 *  - en local : fichier SQLite « local.db » à la racine du projet (aucune installation) ;
 *  - sur Vercel : base Turso (libSQL) via TURSO_DATABASE_URL + TURSO_AUTH_TOKEN.
 */
const url = process.env.TURSO_DATABASE_URL ?? "file:local.db";

const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

export const db = drizzle(client, { schema });

const DDL = [
  `CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT '',
    color TEXT NOT NULL DEFAULT '#0f766e',
    phone TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    sort INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS clients_name_idx ON clients(name)`,
  `CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref TEXT NOT NULL UNIQUE,
    client_id INTEGER NOT NULL REFERENCES clients(id),
    service_slug TEXT NOT NULL,
    service_title TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT,
    duration_min INTEGER NOT NULL DEFAULT 45,
    staff_id INTEGER REFERENCES staff(id),
    status TEXT NOT NULL DEFAULT 'demande',
    price INTEGER,
    deposit_required INTEGER NOT NULL DEFAULT 0,
    source TEXT NOT NULL DEFAULT 'site',
    first_visit INTEGER NOT NULL DEFAULT 0,
    prescription INTEGER NOT NULL DEFAULT 0,
    message TEXT NOT NULL DEFAULT '',
    internal_note TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS appt_date_idx ON appointments(date)`,
  `CREATE INDEX IF NOT EXISTS appt_client_idx ON appointments(client_id)`,
  `CREATE INDEX IF NOT EXISTS appt_staff_idx ON appointments(staff_id)`,
  `CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    appointment_id INTEGER NOT NULL REFERENCES appointments(id),
    client_id INTEGER NOT NULL REFERENCES clients(id),
    amount INTEGER NOT NULL,
    kind TEXT NOT NULL,
    method TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    paid_at INTEGER NOT NULL,
    created_by INTEGER REFERENCES admins(id)
  )`,
  `CREATE INDEX IF NOT EXISTS pay_appt_idx ON payments(appointment_id)`,
  `CREATE INDEX IF NOT EXISTS pay_client_idx ON payments(client_id)`,
  `CREATE TABLE IF NOT EXISTS reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    appointment_id INTEGER NOT NULL REFERENCES appointments(id),
    kind TEXT NOT NULL,
    channel TEXT NOT NULL DEFAULT 'whatsapp',
    amount_due INTEGER NOT NULL DEFAULT 0,
    sent_at INTEGER NOT NULL,
    sent_by INTEGER REFERENCES admins(id)
  )`,
  `CREATE INDEX IF NOT EXISTS rem_appt_idx ON reminders(appointment_id)`,
];

/** Équipe initiale (modifiable ensuite dans Admin › Équipe). */
const DEFAULT_STAFF = [
  { name: "Yasmine", role: "Kinésithérapeute", color: "#0f766e" },
  { name: "Hadir", role: "Kinésithérapeute", color: "#ff6b4a" },
  { name: "Fatouma", role: "Kinésithérapeute", color: "#7c3aed" },
  { name: "Membre 4", role: "À renseigner", color: "#2563eb" },
  { name: "Membre 5", role: "À renseigner", color: "#d97706" },
];

async function init() {
  await client.batch(DDL, "write");

  const staffCount = await client.execute("SELECT COUNT(*) AS n FROM staff");
  if (Number(staffCount.rows[0].n) === 0) {
    await db
      .insert(schema.staff)
      .values(DEFAULT_STAFF.map((s, i) => ({ ...s, sort: i })));
  }

  // Compte administrateur initial, créé une seule fois à partir des variables d'environnement.
  const adminCount = await client.execute("SELECT COUNT(*) AS n FROM admins");
  if (Number(adminCount.rows[0].n) === 0) {
    const isProd = process.env.NODE_ENV === "production";
    const email = process.env.ADMIN_EMAIL ?? (isProd ? undefined : "admin@institutphysio.tn");
    const password = process.env.ADMIN_PASSWORD ?? (isProd ? undefined : "admin1234");
    if (email && password) {
      await db.insert(schema.admins).values({
        email: email.toLowerCase().trim(),
        name: process.env.ADMIN_NAME ?? "Administrateur",
        passwordHash: await hashPassword(password),
        createdAt: Date.now(),
      });
    } else {
      console.warn("[db] Aucun admin : définissez ADMIN_EMAIL et ADMIN_PASSWORD.");
    }
  }
}

let ready: Promise<void> | null = null;

/** Crée les tables et les données initiales au premier appel (idempotent). */
export function ensureDb() {
  ready ??= init().catch((err) => {
    ready = null;
    throw err;
  });
  return ready;
}

export { schema };
