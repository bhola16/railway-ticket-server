import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { headers } from "next/headers"
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { TrainFront } from "lucide-react"
import Link from "next/link"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    redirect("/sign-in")
  }

  const role = session.user.role

  const roleLabels = {
    admin: "Administrator",
    operator: "Train Operator",
    passenger: "Passenger",
  }

  const roleLabel = roleLabels[role as keyof typeof roleLabels] ?? "Passenger"

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <TrainFront size={21} />
            </div>
            <span className="text-xl font-extrabold">
              Rail<span className="text-emerald-600">bondhu</span>
            </span>
          </Link>
        </SidebarHeader>

        <SidebarContent className="px-3">
          {/* Role-specific navigation will go here */}
        </SidebarContent>

        <SidebarFooter className="border-t p-4">
          <p className="truncate text-sm font-semibold">{session.user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{roleLabel}</p>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-16 items-center gap-3 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-5" />
          <h1 className="font-semibold">Dashboard</h1>
        </header>

        <main className="min-h-[calc(100vh-4rem)] bg-background p-4 sm:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
