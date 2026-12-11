import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/adminAuth";
import AdminLoginForm from "@/components/AdminLoginForm";

export default async function AdminLoginPage() {
  if (await getAdmin()) redirect("/admin");
  return <AdminLoginForm />;
}
