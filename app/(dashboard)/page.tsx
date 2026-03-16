import { redirect } from "next/navigation";
import { fetchAuthQuery } from "@/lib/auth-server";
import { api } from "@/convex/_generated/api";
import { headers } from "next/headers";

export default async function DashboardPage() {
  let profile: Awaited<ReturnType<typeof fetchAuthQuery<typeof api.users.getMyProfile>>> = null;

  try {
    profile = await fetchAuthQuery(api.users.getMyProfile, {}, { headers: await headers() });
  } catch {
    redirect("/auth/login");
  }

  if (!profile) {
    // Authenticated but no profile yet — go through onboarding
    redirect("/auth/onboarding");
  }

  const { accountType } = profile;

  if (accountType === "admin") {
    redirect("/admin/dashboard");
  }

  if (accountType === "driver") {
    redirect("/driver/dashboard");
  }

  // Default: regular user
  redirect("/user/dashboard");
}
