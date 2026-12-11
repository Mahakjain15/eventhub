import { redirect } from "next/navigation";
import { getOrg } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";
export default async function Page() { if (await getOrg()) redirect("/dashboard"); return <AuthForm mode="signup" />; }
