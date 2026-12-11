import Link from "next/link";
import { requireOrg } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const org = await requireOrg();
  return (
    <>
      <header className="topbar"><div className="container">
        <Link href="/dashboard" className="brand">{org.logoUrl ? <img src={org.logoUrl} alt="" /> : <span className="brand-mark">E</span>}<span>{org.name}</span></Link>
        <div className="row"><Link className="btn accent sm" href="/dashboard/events/new">＋ New event</Link><LogoutButton /></div>
      </div></header>
      <main className="container">{children}</main>
    </>
  );
}
