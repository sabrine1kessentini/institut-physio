import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { getAppointment } from "@/lib/admin/queries";
import { site } from "@/lib/site";
import {
  PAYMENT_KIND_LABEL,
  PAYMENT_METHOD_LABEL,
  fmtTime,
  formatDate,
  formatDateTime,
  formatPhone,
  formatTnd,
} from "@/lib/admin/format";
import { PrintControls } from "./PrintControls";

export const metadata: Metadata = { title: "Ticket" };
export const instant = false;

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ largeur?: string }> };

/** Ticket de caisse imprimable (imprimante thermique 80 mm ou 58 mm). */
export default function TicketPage(props: Props) {
  return (
    <Suspense fallback={<p className="p-6 text-sm">Préparation du ticket…</p>}>
      <Ticket {...props} />
    </Suspense>
  );
}

function Row({ left, right, strong = false }: { left: string; right: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-2 ${strong ? "text-[1.15em] font-bold" : ""}`}>
      <span>{left}</span>
      <span className="text-right whitespace-nowrap">{right}</span>
    </div>
  );
}

const Rule = () => <div className="my-2 border-t border-dashed border-black" />;

async function Ticket({ params, searchParams }: Props) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const a = await getAppointment(id);
  if (!a) notFound();
  const width = (await searchParams).largeur === "58" ? 58 : 80;

  const payments = [...a.payments].sort((x, y) => x.paidAt - y.paidAt);
  const remaining = a.price != null ? Math.max(0, a.price - a.paid) : null;
  const printedAt = formatDateTime(Date.now());

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @page { margin: 0; }
            @media print {
              html, body, body > div { background: #fff !important; min-height: 0 !important; }
              .no-print { display: none !important; }
              .ticket { box-shadow: none !important; margin: 0 !important; }
            }
          `,
        }}
      />
      <PrintControls id={a.id} width={width} />

      <div
        className="ticket mx-auto my-6 bg-white px-[4mm] py-[4mm] font-sans text-black shadow-xl"
        style={{ width: `${width}mm`, fontSize: width === 58 ? "10.5px" : "12px", lineHeight: 1.35 }}
      >
        <div className="text-center">
          <p className="text-[1.35em] font-extrabold uppercase">{site.name}</p>
          <p>{site.address.street}</p>
          <p>{site.address.city}</p>
          <p>Tél. {site.phoneDisplay}</p>
          {site.taxId && <p>MF : {site.taxId}</p>}
        </div>

        <Rule />
        <p className="text-center font-bold uppercase">Reçu de paiement</p>
        <Row left="Réf." right={a.ref} />
        <Row left="Imprimé le" right={printedAt} />

        <Rule />
        <Row left="Client" right={a.clientName} />
        <Row left="Tél." right={formatPhone(a.clientPhone)} />
        <Row left="Soin" right={a.serviceTitle} />
        <Row left="Séance" right={`${formatDate(a.date, { day: "2-digit", month: "2-digit", year: "numeric" })} ${a.time ? fmtTime(a.time) : ""}`} />
        {a.staffName && <Row left="Praticien" right={a.staffName} />}

        <Rule />
        <Row left="Prix de la séance" right={formatTnd(a.price)} />
        {a.depositRequired > 0 && <Row left="Acompte demandé" right={formatTnd(a.depositRequired)} />}

        {payments.length > 0 && (
          <>
            <Rule />
            <p className="font-bold">Paiements reçus</p>
            {payments.map((p) => (
              <div key={p.id} className="mt-1">
                <Row left={`${PAYMENT_KIND_LABEL[p.kind]} (${PAYMENT_METHOD_LABEL[p.method]})`} right={formatTnd(p.amount)} />
                <p className="text-[0.9em]">{formatDateTime(p.paidAt)}</p>
              </div>
            ))}
          </>
        )}

        <Rule />
        <Row left="Total payé" right={formatTnd(a.paid)} strong />
        {remaining != null && <Row left="Reste à payer" right={formatTnd(remaining)} strong />}
        {remaining === 0 && <p className="mt-1 text-center font-bold">*** SOLDÉ ***</p>}

        <Rule />
        <p className="text-center">Merci de votre confiance !</p>
        <p className="text-center text-[0.9em]">Ce reçu ne constitue pas une facture.</p>
      </div>
    </>
  );
}
