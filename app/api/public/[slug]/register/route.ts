import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import { regState } from "@/lib/reg";
import { validateAnswers } from "@/lib/formValidate";
import { regCode, fmtDate } from "@/lib/utils";
import { sendMail } from "@/lib/mail";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const body = await req.json().catch(() => null);
  if (!body || typeof body.ticketCategoryId !== "string" || typeof body.answers !== "object") return fail("Invalid request.");
  const event = await prisma.event.findUnique({ where: { slug }, include: { fields: { orderBy: { order: "asc" } }, tickets: true } });
  if (!event || ["draft", "cancelled"].includes(event.status)) return fail("Event not found.", 404);

  const { errors, clean } = validateAnswers(event.fields as any, body.answers);
  if (Object.keys(errors).length) return NextResponse.json({ error: "Please fix the highlighted fields.", errors }, { status: 422 });

  const ef = event.fields as any[];
  const email = ef.find((f) => f.type === "email" && clean[f.key]);
  const phone = ef.find((f) => f.type === "phone" && clean[f.key]);
  const nameF = ef.find((f) => f.type === "text" && /name/i.test(f.label) && clean[f.key]) || ef.find((f) => f.type === "text" && clean[f.key]);
  if (!email) return fail("This event's form needs an email field.", 422);

  try {
    // Serializable transaction: two people can't both take the last seat.
    const reg = await prisma.$transaction(async (tx) => {
      const groups = await tx.registration.groupBy({ by: ["ticketCategoryId"], where: { eventId: event.id }, _count: true });
      const counts: Record<string, number> = {};
      groups.forEach((g) => (counts[g.ticketCategoryId] = g._count));
      const st = regState(event, counts);
      if (!st.open) throw new Error(st.reason);
      const t = st.tickets.find((x: any) => x.id === body.ticketCategoryId);
      if (!t) throw new Error("Pick a valid ticket category.");
      if (t.remaining < 1) throw new Error(`"${t.name}" is sold out.`);
      return tx.registration.create({
        data: { code: regCode(), eventId: event.id, ticketCategoryId: t.id, name: nameF ? clean[nameF.key] : clean[email.key], email: clean[email.key], phone: phone ? clean[phone.key] : null, answers: clean },
        include: { ticket: true },
      });
    }, { isolationLevel: "Serializable" });

    await sendMail(reg.email, `You're registered: ${event.name}`,
      `<h2>Registration confirmed</h2><p>Hi ${esc(reg.name)}, you're in for <b>${esc(event.name)}</b>.</p>
       <p>Registration ID: <b>${reg.code}</b><br>Ticket: ${esc(reg.ticket.name)}<br>Date: ${fmtDate(event.date)}, ${event.startTime}–${event.endTime}<br>Venue: ${esc(event.venue)}</p>
       <p><a href="${process.env.APP_URL || ""}/event/${event.slug}/confirmation/${reg.code}">View your confirmation</a></p>`);
    return ok({ code: reg.code });
  } catch (e: any) {
    if (e?.code === "P2034") return fail("Lots of people are registering right now. Please try again.", 409);
    return fail(e?.message || "Could not register.", 409);
  }
}
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
