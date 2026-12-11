import { destroyAdminSession } from "@/lib/adminAuth";
import { ok } from "@/lib/api";

export async function POST() {
  await destroyAdminSession();
  return ok();
}
