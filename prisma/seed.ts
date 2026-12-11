import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();

async function main() {
  const email = "demo@eventhub.dev";
  await prisma.organization.deleteMany({ where: { email } });
  const org = await prisma.organization.create({ data: { name: "Demo Tech Club", email, phone: "9876543210", passwordHash: await bcrypt.hash("Demo@1234", 10), description: "Demo organization for reviewers." } });
  const adminEmail = process.env.ADMIN_EMAIL || "admin@eventhub.dev";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@1234";
  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { name: "Platform Admin", passwordHash: await bcrypt.hash(adminPassword, 10) },
    create: { name: "Platform Admin", email: adminEmail, passwordHash: await bcrypt.hash(adminPassword, 10) },
  });
  const date = new Date(Date.now() + 30 * 86400000);
  await prisma.event.create({
    data: {
      orgId: org.id, name: "TechFest 2027", slug: "techfest-2027", description: "A day of talks, workshops and a hackathon for students and professionals.",
      category: "Fest", date, startTime: "09:30", endTime: "18:00", mode: "offline", venue: "Main Auditorium, Pune", organizerName: "Demo Tech Club", contactEmail: "hello@eventhub.dev", status: "published",
      theme: { template: "classic", primary: "#2447D6", background: "#FFFFFF", text: "#14213D", font: "sans", heading: "", subheading: "Talks. Workshops. A 12-hour hackathon.", highlights: ["20+ speakers", "Free entry", "Lunch included"] },
      maxRegistrations: 150, regEnd: new Date(date.getTime() - 86400000),
      tickets: { create: [{ name: "General", quantity: 100 }, { name: "Student Pass", quantity: 40 }, { name: "VIP", quantity: 10 }] },
      fields: { create: [
        { key: "full-name", label: "Full name", type: "text", required: true, order: 0 },
        { key: "email", label: "Email", type: "email", required: true, order: 1 },
        { key: "phone", label: "Phone", type: "phone", required: true, order: 2 },
        { key: "college", label: "College / University", type: "text", required: false, order: 3 },
        { key: "year", label: "Year of study", type: "dropdown", required: false, options: ["1st", "2nd", "3rd", "4th"], order: 4 },
        { key: "interests", label: "Interests", type: "checkbox", required: false, options: ["Web", "AI", "Cloud", "Design"], order: 5 },
      ] },
      sections: { create: [
        { type: "about", order: 0, enabled: true, content: { heading: "About the event", body: "TechFest brings students, builders and industry mentors together for one day of learning.", items: [] } },
        { type: "schedule", order: 1, enabled: true, content: { heading: "Schedule", body: "", items: [{ a: "09:30", b: "Registration and coffee" }, { a: "10:30", b: "Keynote" }, { a: "13:00", b: "Workshops" }, { a: "16:00", b: "Hackathon demos" }] } },
        { type: "speakers", order: 2, enabled: true, content: { heading: "Speakers", body: "", items: [{ a: "Asha Rao", b: "Staff engineer" }, { a: "Vikram Shah", b: "Founder" }] } },
        { type: "faq", order: 3, enabled: true, content: { heading: "FAQs", body: "", items: [{ a: "Is it free?", b: "Yes, every ticket is free." }] } },
        { type: "venue", order: 4, enabled: true, content: { heading: "Venue", body: "Main Auditorium, Pune. Parking is available.", items: [] } },
        { type: "contact", order: 5, enabled: true, content: { heading: "Contact", body: "hello@eventhub.dev", items: [] } },
      ] },
    },
  });
  console.log(`Seeded. Organization: demo@eventhub.dev / Demo@1234  ·  Admin: ${adminEmail} / ${adminPassword}  ·  Public page: /event/techfest-2027`);
}
main().finally(() => prisma.$disconnect());
