"use client";

import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import { submitBooking, type BookingState } from "@/app/actions";
import { services, BILAN } from "@/lib/services";
import { openingHours, site, slotMinutes, whatsappLink } from "@/lib/site";
import { nowInTunis, todayInTunis, toMinutes } from "@/lib/hours";
import { useMinute } from "@/lib/useMinute";
import { BOOK_EVENT } from "./BookButton";
import { ArrowRight, Calendar, Check, Phone, ServiceIcon, Sparkle, Whatsapp } from "./Icons";
import { SectionLabel } from "./SectionLabel";

const initial: BookingState = { status: "idle" };
const STEPS = ["Soin", "Date", "Coordonnées"];

type Day = { iso: string; dow: number; label: { wd: string; d: string; m: string } };

function upcomingDays(todayIso: string, count = 21): Day[] {
  const start = new Date(todayIso + "T00:00:00Z");
  const days: Day[] = [];
  for (let i = 0; days.length < count && i < 60; i++) {
    const d = new Date(start.getTime() + i * 86_400_000);
    const dow = d.getUTCDay();
    if (!openingHours[dow]) continue;
    const f = (o: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat("fr-FR", { ...o, timeZone: "UTC" }).format(d).replace(".", "");
    days.push({
      iso: d.toISOString().slice(0, 10),
      dow,
      label: { wd: f({ weekday: "short" }), d: f({ day: "numeric" }), m: f({ month: "short" }) },
    });
  }
  return days;
}

function slotsFor(day: Day, isToday: boolean, nowMinutes: number) {
  const h = openingHours[day.dow];
  if (!h) return [];
  const out: string[] = [];
  const earliest = isToday ? nowMinutes + 60 : 0;
  for (let t = toMinutes(h.open); t + slotMinutes <= toMinutes(h.close); t += slotMinutes) {
    if (t < earliest) continue;
    out.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  }
  return out;
}

export function Booking() {
  const [state, dispatch, pending] = useActionState(submitBooking, initial);
  const [step, setStep] = useState(0);
  const [service, setService] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
    firstVisit: "oui",
    prescription: "non",
  });
  const [dismissed, setDismissed] = useState<string | null>(null);

  // Les dates dépendent de l'heure actuelle : calcul côté navigateur uniquement
  const minute = useMinute();
  const todayIso = minute === null ? null : todayInTunis(new Date(minute));
  const days = useMemo(() => (todayIso ? upcomingDays(todayIso) : []), [todayIso]);

  // Un bouton « Réserver » ailleurs sur la page présélectionne un soin
  useEffect(() => {
    const onBook = (e: Event) => {
      const slug = (e as CustomEvent<string | null>).detail;
      if (state.status === "success") setDismissed(state.ref);
      if (slug) {
        setService(slug);
        setStep(1);
      } else {
        setStep(0);
      }
    };
    window.addEventListener(BOOK_EVENT, onBook);
    return () => window.removeEventListener(BOOK_EVENT, onBook);
  }, [state]);

  // En cas d'erreur serveur, revenir à l'étape concernée
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state.status === "error" && state.fields) {
      if (state.fields.service) setStep(0);
      else if (state.fields.date || state.fields.time) setStep(1);
    }
  }

  const selectedDay = days.find((d) => d.iso === date);
  const slots = useMemo(
    () =>
      selectedDay && minute !== null
        ? slotsFor(selectedDay, selectedDay.iso === todayIso, nowInTunis(new Date(minute)).minutes)
        : [],
    [selectedDay, todayIso, minute],
  );

  const errors = state.status === "error" ? state.fields ?? {} : {};
  const success = state.status === "success" && state.ref !== dismissed ? state : null;

  const canNext = step === 0 ? !!service : step === 1 ? !!date && !!time : true;
  const serviceTitle =
    service === BILAN.slug ? BILAN.title : services.find((s) => s.slug === service)?.title;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("service", service);
    fd.set("date", date);
    fd.set("time", time);
    startTransition(() => dispatch(fd));
  }

  function reset() {
    if (state.status === "success") setDismissed(state.ref);
    setStep(0);
    setService("");
    setDate("");
    setTime("");
    setForm((f) => ({ ...f, message: "" }));
  }

  const input =
    "w-full rounded-2xl border-0 bg-sand px-4 py-3.5 text-ink ring-1 ring-ink/10 outline-none transition placeholder:text-muted/60 focus:bg-white focus:ring-2 focus:ring-teal";

  return (
    <section id="rdv" className="relative overflow-hidden bg-ink py-24 text-cream sm:py-32">
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[34rem] w-[34rem] rounded-full bg-coral/20 blur-3xl" />
      <div className="pointer-events-none absolute -top-40 right-0 h-[30rem] w-[30rem] rounded-full bg-teal/30 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionLabel light>Rendez-vous en ligne</SectionLabel>
          <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-bold tracking-tight">
            Votre séance en <span className="italic text-mint">1 minute</span>.
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-cream/70">
            Choisissez un soin et un créneau. Le centre vous rappelle rapidement pour confirmer
            votre rendez-vous.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              "Aucun compte à créer",
              "Confirmation par téléphone",
              "Apportez votre ordonnance et vos examens (radio, IRM…)",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-ink">
                  <Check className="h-4 w-4" />
                </span>
                <span className="text-cream/85">{t}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10 rounded-[1.5rem] bg-cream/5 p-6 ring-1 ring-cream/10">
            <p className="text-sm font-semibold text-cream/60">Vous préférez parler à quelqu&apos;un ?</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={`tel:${site.phone}`}
                className="inline-flex items-center gap-2 rounded-full bg-cream px-5 py-3 font-bold text-ink"
              >
                <Phone className="h-4 w-4" /> {site.phoneDisplay}
              </a>
              <a
                href={whatsappLink("Bonjour, je souhaite prendre rendez-vous.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 font-bold text-white"
              >
                <Whatsapp className="h-5 w-5" /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Carte de réservation */}
        <div className="min-w-0 rounded-[2rem] bg-cream p-5 text-ink shadow-2xl sm:p-8">
          {success ? (
            <div className="flex min-h-[28rem] flex-col items-center justify-center py-8 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-mint text-ink">
                <Check className="h-10 w-10" />
              </span>
              <h3 className="mt-6 font-display text-3xl font-bold">
                {success.emailed ? "Demande envoyée !" : "Presque terminé !"}
              </h3>
              <p className="mt-3 max-w-sm text-muted">
                {success.emailed
                  ? `Merci ${success.summary.name.split(" ")[0]}, le centre vous rappelle rapidement pour confirmer.`
                  : "Envoyez votre demande sur WhatsApp pour que le centre la reçoive et vous confirme le créneau."}
              </p>
              <dl className="mt-6 w-full max-w-sm space-y-2 rounded-2xl bg-sand p-5 text-left text-sm">
                <div className="flex justify-between gap-4"><dt className="text-muted">Soin</dt><dd className="text-right font-semibold">{success.summary.service}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Date</dt><dd className="text-right font-semibold first-letter:uppercase">{success.summary.date}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Heure</dt><dd className="text-right font-semibold">{success.summary.time}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Référence</dt><dd className="font-mono font-semibold">{success.ref}</dd></div>
              </dl>
              <a
                href={success.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-bold ${
                  success.emailed ? "bg-sand text-ink ring-1 ring-ink/10" : "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                }`}
              >
                <Whatsapp className="h-5 w-5" />
                {success.emailed ? "Confirmer aussi sur WhatsApp" : "Envoyer sur WhatsApp"}
              </a>
              <button type="button" onClick={reset} className="mt-4 text-sm font-semibold text-muted underline-offset-4 hover:underline">
                Faire une autre demande
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              {/* Étapes */}
              <ol className="flex items-center gap-2" aria-label="Étapes">
                {STEPS.map((label, i) => (
                  <li key={label} className="flex flex-1 items-center gap-2">
                    <button
                      type="button"
                      disabled={i > step}
                      onClick={() => setStep(i)}
                      className={`flex items-center gap-2 text-sm font-bold transition ${i <= step ? "text-ink" : "text-muted/60"}`}
                      aria-current={i === step ? "step" : undefined}
                    >
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-xs ${
                          i < step ? "bg-teal text-white" : i === step ? "bg-coral text-white" : "bg-sand"
                        }`}
                      >
                        {i < step ? <Check className="h-4 w-4" /> : i + 1}
                      </span>
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                    {i < STEPS.length - 1 && (
                      <span className={`h-0.5 flex-1 rounded-full ${i < step ? "bg-teal" : "bg-sand"}`} />
                    )}
                  </li>
                ))}
              </ol>

              <div className="mt-7 min-h-[24rem]">
                {step === 0 && (
                  <fieldset>
                    <legend className="font-display text-2xl font-bold">Quel soin vous intéresse ?</legend>
                    <div className="mt-5 grid gap-2 sm:grid-cols-2">
                      {[...services, { slug: BILAN.slug, title: BILAN.title, short: "On vous oriente", icon: null }].map((s) => {
                        const on = service === s.slug;
                        return (
                          <button
                            key={s.slug}
                            type="button"
                            onClick={() => {
                              setService(s.slug);
                              setStep(1);
                            }}
                            aria-pressed={on}
                            className={`flex items-center gap-3 rounded-2xl p-3 text-left ring-1 transition ${
                              on ? "bg-ink text-cream ring-ink" : "ring-ink/10 hover:bg-sand"
                            }`}
                          >
                            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${on ? "bg-cream/10 text-mint" : "bg-mint-soft text-teal"}`}>
                              {s.icon ? <ServiceIcon name={s.icon} className="h-5 w-5" /> : <Sparkle className="h-5 w-5" />}
                            </span>
                            <span>
                              <span className="block text-sm font-bold leading-tight">{s.title}</span>
                              <span className={`block text-xs ${on ? "text-cream/60" : "text-muted"}`}>{s.short}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.service && <p className="mt-3 text-sm font-semibold text-coral-dark">{errors.service}</p>}
                  </fieldset>
                )}

                {step === 1 && (
                  <fieldset>
                    <legend className="font-display text-2xl font-bold">Quand souhaitez-vous venir ?</legend>
                    <p className="mt-1 text-sm text-muted">
                      {serviceTitle} · créneau à confirmer par le centre
                    </p>
                    <div className="no-scrollbar -mx-5 mt-5 flex snap-x gap-2 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8">
                      {days.map((d) => {
                        const on = date === d.iso;
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            onClick={() => {
                              setDate(d.iso);
                              setTime("");
                            }}
                            aria-pressed={on}
                            className={`flex w-16 shrink-0 snap-start flex-col items-center rounded-2xl py-3 transition ${
                              on ? "bg-ink text-cream" : "bg-sand hover:bg-mint-soft"
                            }`}
                          >
                            <span className="text-xs font-semibold capitalize opacity-70">{d.label.wd}</span>
                            <span className="font-display text-2xl font-bold">{d.label.d}</span>
                            <span className="text-xs capitalize opacity-70">{d.label.m}</span>
                          </button>
                        );
                      })}
                    </div>

                    {date ? (
                      <div className="mt-6">
                        <p className="text-sm font-bold">Créneau souhaité</p>
                        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {slots.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setTime(t)}
                              aria-pressed={time === t}
                              className={`rounded-xl py-2.5 text-sm font-bold transition ${
                                time === t ? "bg-coral text-white" : "bg-sand hover:bg-mint-soft"
                              }`}
                            >
                              {t.replace(":", "h")}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setTime("flexible")}
                            aria-pressed={time === "flexible"}
                            className={`col-span-3 rounded-xl py-2.5 text-sm font-bold transition sm:col-span-4 ${
                              time === "flexible" ? "bg-coral text-white" : "bg-sand hover:bg-mint-soft"
                            }`}
                          >
                            Peu importe, je suis flexible
                          </button>
                        </div>
                        {slots.length === 0 && (
                          <p className="mt-3 text-sm text-muted">
                            Plus de créneau aujourd&apos;hui : choisissez « flexible » ou un autre jour.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="mt-6 flex items-center gap-3 rounded-2xl border-2 border-dashed border-ink/10 p-6 text-muted">
                        <Calendar className="h-6 w-6" /> Sélectionnez un jour pour voir les créneaux.
                      </div>
                    )}
                    {(errors.date || errors.time) && (
                      <p className="mt-3 text-sm font-semibold text-coral-dark">{errors.date ?? errors.time}</p>
                    )}
                  </fieldset>
                )}

                {step === 2 && (
                  <fieldset className="space-y-4">
                    <legend className="font-display text-2xl font-bold">Vos coordonnées</legend>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-semibold">Nom et prénom *</span>
                        <input
                          name="name"
                          autoComplete="name"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className={input}
                          aria-invalid={!!errors.name}
                        />
                        {errors.name && <span className="mt-1 block text-sm text-coral-dark">{errors.name}</span>}
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-semibold">Téléphone *</span>
                        <input
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="XX XXX XXX"
                          required
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          className={input}
                          aria-invalid={!!errors.phone}
                        />
                        {errors.phone && <span className="mt-1 block text-sm text-coral-dark">{errors.phone}</span>}
                      </label>
                    </div>
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold">E-mail (facultatif)</span>
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className={input}
                        aria-invalid={!!errors.email}
                      />
                      {errors.email && <span className="mt-1 block text-sm text-coral-dark">{errors.email}</span>}
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {(
                        [
                          ["firstVisit", "Première visite ?"],
                          ["prescription", "Ordonnance médicale ?"],
                        ] as const
                      ).map(([key, label]) => (
                        <div key={key}>
                          <span className="mb-1.5 block text-sm font-semibold">{label}</span>
                          <div className="flex gap-2">
                            {["oui", "non"].map((v) => (
                              <label
                                key={v}
                                className={`flex-1 cursor-pointer rounded-xl py-2.5 text-center text-sm font-bold capitalize ring-1 transition has-focus-visible:ring-2 has-focus-visible:ring-teal ${
                                  form[key] === v ? "bg-ink text-cream ring-ink" : "ring-ink/10 hover:bg-sand"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={key}
                                  value={v}
                                  checked={form[key] === v}
                                  onChange={() => setForm({ ...form, [key]: v })}
                                  className="sr-only"
                                />
                                {v}
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold">Motif ou message (facultatif)</span>
                      <textarea
                        name="message"
                        rows={3}
                        maxLength={1000}
                        placeholder="Ex. douleur au genou depuis 2 semaines après le sport…"
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className={`${input} resize-none`}
                      />
                    </label>
                    {/* Pot de miel anti-spam */}
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                    <p className="text-xs text-muted">
                      Vos informations servent uniquement à organiser votre rendez-vous.
                    </p>
                  </fieldset>
                )}
              </div>

              {state.status === "error" && (
                <p role="alert" className="mt-4 rounded-xl bg-coral/10 px-4 py-3 text-sm font-semibold text-coral-dark">
                  {state.message}
                </p>
              )}

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-ink/10 pt-6">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className={`rounded-full px-5 py-3 font-bold text-muted transition hover:text-ink ${step === 0 ? "invisible" : ""}`}
                >
                  Retour
                </button>
                {step < 2 ? (
                  <button
                    type="button"
                    disabled={!canNext}
                    onClick={() => setStep((s) => s + 1)}
                    className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 font-bold text-cream transition hover:bg-teal disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Continuer <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={pending}
                    className="inline-flex items-center gap-2 rounded-full bg-coral px-7 py-3.5 font-bold text-white shadow-lg shadow-coral/30 transition hover:bg-coral-dark disabled:opacity-60"
                  >
                    {pending ? "Envoi…" : "Envoyer ma demande"}
                    {!pending && <ArrowRight className="h-4 w-4" />}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
