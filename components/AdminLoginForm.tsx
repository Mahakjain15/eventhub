"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { call } from "@/lib/client";

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await call("/api/admin/login", "POST", { email, password });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <Link href="/" className="brand"><span className="brand-mark">E</span>EventHub</Link>
        <div className="auth-copy">
          <span className="eyebrow" style={{ color: "#fff", background: "rgba(255,255,255,.12)" }}>Platform control</span>
          <h1>Keep every event in good shape.</h1>
          <p>Review organizations, monitor activity, and take action when the platform needs attention.</p>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <form className="auth-form stack" onSubmit={submit}>
            <div><span className="dashboard-accent">ADMIN ACCESS</span><h1 style={{ marginTop: ".8rem" }}>Platform login</h1></div>
            {error && <div className="alert e" role="alert">{error}</div>}
            <div><label htmlFor="admin-email">Email</label><input id="admin-email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><label htmlFor="admin-password">Password</label><input id="admin-password" className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <button className="btn accent" disabled={busy}>{busy ? "Opening…" : "Open admin panel"}</button>
          </form>
        </div>
      </section>
    </main>
  );
}
