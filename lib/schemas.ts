import { z } from "zod";
const img = z.string().max(1_500_000).refine((s) => /^data:image\/(png|jpe?g|webp|gif);base64,/.test(s) || /^https?:\/\//.test(s), "Invalid image");
const phone = z.string().regex(/^\+?[0-9\s-]{7,15}$/, "Enter a valid phone number");
export const signupSchema = z.object({
  name: z.string().trim().min(2).max(100), email: z.string().trim().toLowerCase().email(), phone,
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  description: z.string().max(1000).optional().or(z.literal("")), logoUrl: img.optional().or(z.literal("")),
});
export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });
export const eventSchema = z.object({
  name: z.string().trim().min(3).max(120), description: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(60), date: z.string().refine((s) => !Number.isNaN(Date.parse(s)), "Invalid date"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/), endTime: z.string().regex(/^\d{2}:\d{2}$/),
  mode: z.enum(["online", "offline"]), venue: z.string().trim().min(2).max(200),
  organizerName: z.string().trim().min(2).max(100), contactEmail: z.string().trim().email(),
  contactPhone: phone.optional().or(z.literal("")),
  bannerUrl: img.nullable().optional(), logoUrl: img.nullable().optional(),
  videoUrl: z.string().url().optional().or(z.literal("")),
});
export const eventPatchSchema = eventSchema.partial().extend({
  status: z.enum(["draft", "published", "closed", "cancelled"]).optional(),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes").min(3).max(60).optional(),
  maxRegistrations: z.number().int().min(1).nullable().optional(),
  regStart: z.string().nullable().optional(), regEnd: z.string().nullable().optional(),
  images: z.array(img).max(6).optional(),
  theme: z.object({
    template: z.enum(["classic", "split"]), primary: z.string().regex(/^#[0-9a-fA-F]{6}$/), background: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    text: z.string().regex(/^#[0-9a-fA-F]{6}$/), font: z.enum(["sans", "serif", "mono"]),
    heading: z.string().max(150), subheading: z.string().max(300), highlights: z.array(z.string().max(120)).max(8),
  }).optional(),
});
export const sectionsSchema = z.array(z.object({
  type: z.enum(["about", "schedule", "speakers", "sponsors", "venue", "faq", "contact"]), enabled: z.boolean(),
  content: z.object({ heading: z.string().max(120), body: z.string().max(5000), items: z.array(z.object({ a: z.string().max(300), b: z.string().max(1000) })).max(50) }),
})).max(30);
export const fieldsSchema = z.array(z.object({
  label: z.string().trim().min(1).max(80),
  type: z.enum(["text", "textarea", "email", "phone", "number", "dropdown", "radio", "checkbox", "date", "file"]),
  required: z.boolean(), options: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  rules: z.object({ minLength: z.any().optional(), maxLength: z.any().optional(), min: z.any().optional(), max: z.any().optional() }).default({}),
})).min(1, "Keep at least one field").max(30);
export const ticketsSchema = z.array(z.object({ id: z.string().optional(), name: z.string().trim().min(1).max(60), quantity: z.number().int().min(1).max(1_000_000) })).min(1, "Add at least one ticket category").max(10);
