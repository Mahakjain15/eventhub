export const SECTION_META: Record<string, { label: string; items?: [string, string]; body?: boolean }> = {
  about: { label: "About the event", body: true },
  schedule: { label: "Event schedule", items: ["Time", "Session"] },
  speakers: { label: "Speakers / guests", items: ["Name", "Role or short bio"] },
  sponsors: { label: "Sponsors", items: ["Sponsor name", "Website or tagline"] },
  venue: { label: "Venue details", body: true },
  faq: { label: "FAQs", items: ["Question", "Answer"] },
  contact: { label: "Contact information", body: true },
};
export const defaultSection = (type: string, enabled = true) => ({ type, enabled, content: { heading: SECTION_META[type].label, body: "", items: [] as { a: string; b: string }[] } });
export const DEFAULT_THEME = { template: "classic", primary: "#2447D6", background: "#FFFFFF", text: "#14213D", font: "sans", heading: "", subheading: "", highlights: [] as string[] };
export const FONTS: Record<string, string> = {
  sans: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, 'SF Mono', Menlo, monospace",
};
