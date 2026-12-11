import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export default async function Confirmation({ params }: { params: Promise<{ slug: string; code: string }> }) {
  const { slug, code } = await params;
  const reg = await prisma.registration.findFirst({ where: { code, event: { slug } }, include: { event: true, ticket: true } });
  if (!reg) notFound();
  const e = reg.event;
  const confirmationUrl = `${process.env.APP_URL || ""}/event/${e.slug}/confirmation/${reg.code}`;
  const qr = await QRCode.toDataURL(confirmationUrl, { width: 220, margin: 2 });
  return (
    <main className="container narrow stack">
      <div className="card stack">
        <div className="alert s" role="status">You're registered, {reg.name}. A confirmation email is on its way to {reg.email}.</div>
        <h1>{e.name}</h1>
        <div className="grid g2">
          <div><span className="muted small">Registration ID</span><h2 style={{ letterSpacing: 1 }}>{reg.code}</h2></div>
          <div><span className="muted small">Ticket</span><h2>{reg.ticket.name}</h2></div>
        </div>
        <p style={{ margin: 0 }}>{fmtDate(e.date)} · {e.startTime}–{e.endTime}<br />{e.venue}</p>
        <p className="muted small" style={{ margin: 0 }}>Keep your registration ID. You may be asked for it at the event.</p>
        <div className="card" style={{ textAlign: "center", background: "#fff" }}>
          <img src={qr} alt="QR code for this registration" width={220} height={220} style={{ maxWidth: "100%", height: "auto" }} />
          <p className="muted small">Scan to reopen your registration confirmation.</p>
          <a className="btn secondary" href={qr} download={`eventhub-${reg.code}.png`}>Download ticket QR</a>
        </div>
        <Link className="btn secondary" href={`/event/${e.slug}`}>Back to the event page</Link>
      </div>
    </main>
  );
}
