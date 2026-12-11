import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/adminAuth";
import { plain } from "@/lib/api";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin();
  const [organizations, events, totalRegistrations] = await Promise.all([
    prisma.organization.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { events: true } } } }),
    prisma.event.findMany({ orderBy: { createdAt: "desc" }, include: { org: { select: { name: true } }, _count: { select: { registrations: true } } } }),
    prisma.registration.count(),
  ]);
  return <AdminPanel admin={plain(admin)} organizations={plain(organizations)} events={plain(events)} totalRegistrations={totalRegistrations} />;
}
