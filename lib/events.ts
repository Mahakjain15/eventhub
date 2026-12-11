import { prisma } from "./db";
import { slugify } from "./utils";
import { SECTION_META, defaultSection, DEFAULT_THEME } from "./sections";

export async function uniqueSlug(name: string) {
  const base = slugify(name) || "event";
  let s = base, i = 1;
  while (await prisma.event.findUnique({ where: { slug: s } })) s = `${base}-${++i}`;
  return s;
}
export const defaultFields = [
  { key: "full-name", label: "Full name", type: "text", required: true, order: 0 },
  { key: "email", label: "Email", type: "email", required: true, order: 1 },
  { key: "phone", label: "Phone", type: "phone", required: true, order: 2 },
];
export const seedSections = (description: string, venue: string) =>
  Object.keys(SECTION_META).map((type, i) => {
    const s = defaultSection(type, ["about", "venue", "contact"].includes(type));
    if (type === "about") s.content.body = description;
    if (type === "venue") s.content.body = venue;
    return { ...s, order: i };
  });
export { DEFAULT_THEME };
