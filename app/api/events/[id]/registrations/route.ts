import { prisma } from "@/lib/db";
import { fail, withOwnedEvent } from "@/lib/api";
import { NextResponse } from "next/server";

const csvCell = (v: any) => {
  let s = Array.isArray(v) ? v.join("; ") : v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // block CSV/Excel formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await withOwnedEvent(id, { fields: { orderBy: { order: "asc" } } });
  if (r.error) return r.error;
  const u = new URL(req.url).searchParams;
  const q = u.get("q")?.trim(), ticket = u.get("ticket"), from = u.get("from"), to = u.get("to");
  const where: any = { eventId: r.event.id };
  if (q) where.OR = ["name", "email", "phone"].map((k) => ({ [k]: { contains: q, mode: "insensitive" } }));
  if (ticket) where.ticketCategoryId = ticket;
  if (from || to) where.createdAt = { ...(from ? { gte: new Date(from) } : {}), ...(to ? { lt: new Date(new Date(to).getTime() + 86400000) } : {}) };
  if ((from && Number.isNaN(Date.parse(from))) || (to && Number.isNaN(Date.parse(to)))) return fail("Invalid date filter.");
  const rows = await prisma.registration.findMany({ where, orderBy: { createdAt: "desc" }, include: { ticket: { select: { name: true } } } });

  if (u.get("format") === "csv") {
    const head = ["Registration ID", "Registered at", "Ticket", ...r.event.fields.map((f: any) => f.label)];
    const lines = [head, ...rows.map((x: any) => [x.code, x.createdAt.toISOString(), x.ticket.name, ...r.event.fields.map((f: any) => x.answers?.[f.key])])];
    return new NextResponse(lines.map((l) => l.map(csvCell).join(",")).join("\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${r.event.slug}-participants.csv"` },
    });
  }
  return NextResponse.json(rows);
}
