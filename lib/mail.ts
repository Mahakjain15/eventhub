import nodemailer from "nodemailer";
export async function sendMail(to: string, subject: string, html: string) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  if (!SMTP_HOST) { console.log(`[mail disabled] to=${to} subject=${subject}`); return; }
  try {
    const t = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT) || 587, auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined });
    await t.sendMail({ from: MAIL_FROM || "EventHub <no-reply@eventhub.local>", to, subject, html });
  } catch (e) { console.error("Email failed:", e); } // never block a registration on email trouble
}
