"use client";
import { useRouter } from "next/navigation";
import { call } from "@/lib/client";
export default function LogoutButton() {
  const r = useRouter();
  return <button className="btn secondary sm" onClick={async () => { await call("/api/auth/logout", "POST"); r.push("/login"); r.refresh(); }}>Log out</button>;
}
