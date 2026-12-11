export type Field = { key: string; label: string; type: string; required: boolean; options?: any; rules?: any };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9\s-]{7,15}$/;

/** Shared by the browser (instant feedback) and the server (the real check). */
export function validateAnswers(fields: Field[], answers: Record<string, any>) {
  const errors: Record<string, string> = {};
  const clean: Record<string, any> = {};
  for (const f of fields) {
    let v = answers?.[f.key];
    if (typeof v === "string") v = v.trim();
    const empty = v == null || v === "" || (Array.isArray(v) && v.length === 0);
    if (empty) { if (f.required) errors[f.key] = `${f.label} is required`; continue; }
    const r = f.rules || {}; const opts: string[] = Array.isArray(f.options) ? f.options : [];
    if (f.type === "checkbox") {
      if (!Array.isArray(v) || v.some((x) => !opts.includes(x))) { errors[f.key] = "Pick from the listed options"; continue; }
    } else if (typeof v !== "string") { errors[f.key] = "Invalid value"; continue; }
    else if (f.type === "email" && !EMAIL.test(v)) { errors[f.key] = "Enter a valid email address"; continue; }
    else if (f.type === "phone" && !PHONE.test(v)) { errors[f.key] = "Enter a valid phone number (7–15 digits)"; continue; }
    else if (f.type === "number") {
      const n = Number(v);
      if (Number.isNaN(n)) { errors[f.key] = "Enter a number"; continue; }
      if (r.min != null && r.min !== "" && n < Number(r.min)) { errors[f.key] = `Must be at least ${r.min}`; continue; }
      if (r.max != null && r.max !== "" && n > Number(r.max)) { errors[f.key] = `Must be at most ${r.max}`; continue; }
    } else if (f.type === "date" && Number.isNaN(Date.parse(v))) { errors[f.key] = "Enter a valid date"; continue; }
    else if (f.type === "file" && !/^data:[^;,]+;base64,/i.test(v)) { errors[f.key] = "Upload a valid file"; continue; }
    else if (f.type === "file" && v.length > 1_500_000) { errors[f.key] = "File is too large (maximum 1 MB)"; continue; }
    else if ((f.type === "dropdown" || f.type === "radio") && !opts.includes(v)) { errors[f.key] = "Pick from the listed options"; continue; }
    else if (["text", "textarea", "email", "phone"].includes(f.type)) {
      if (v.length > (Number(r.maxLength) || 2000)) { errors[f.key] = `Maximum ${r.maxLength || 2000} characters`; continue; }
      if (r.minLength && v.length < Number(r.minLength)) { errors[f.key] = `Minimum ${r.minLength} characters`; continue; }
    }
    clean[f.key] = v;
  }
  return { errors, clean };
}
