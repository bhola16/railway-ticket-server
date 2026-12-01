import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    redirect("/sign-in")
  }

  const role = session.user.role

  switch (role) {
    case "admin":
      redirect("/dashboard/admin")

    case "operator":
      redirect("/dashboard/operator")

    default:
      redirect("/dashboard/passenger")
  }
}
