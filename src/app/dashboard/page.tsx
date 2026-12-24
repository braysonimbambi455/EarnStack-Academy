import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const email = cookieStore.get("es_auth")?.value;
  if (!email) {
    redirect("/login");
  }
  return <DashboardClient email={email} />;
}