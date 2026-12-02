import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { auth } from "@/lib/auth"
import { LayoutDashboard, Ticket, Train, TrainFront, Users } from "lucide-react"
import { headers } from "next/headers"
import Link from "next/link"
import { redirect } from "next/navigation"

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

  const workspaceLinks = [
    {
      title: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
  ]

  const operationLinks = [
    {
      title: "Bookings",
      href: "/dashboard/bookings",
      icon: Ticket,
    },
    {
      title: "Trains",
      href: "/dashboard/trains",
      icon: Train,
    },
  ]

  return (
    <SidebarProvider>
      <Sidebar>
        {/* Project */}
        <SidebarHeader className="border-b p-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <TrainFront size={21} />
            </div>

            <span className="text-xl font-extrabold">
              Rail<span className="text-emerald-600">bondhu</span>
            </span>
          </Link>
        </SidebarHeader>

        <SidebarContent className="gap-0 px-2 py-4">
          {/* Workspace */}
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {workspaceLinks.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton>
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Operations */}
          <SidebarGroup>
            <SidebarGroupLabel>Operations</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {operationLinks.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild tooltip={item.title}>
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Administration - Admin only */}
          {role === "admin" && (
            <SidebarGroup>
              <SidebarGroupLabel>Administration</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Users & Roles">
                      <Link href="/dashboard/users">
                        <Users />
                        <span>Users & Roles</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </SidebarContent>

        {/* User Information */}
        <SidebarFooter className="border-t p-4">
          <p className="truncate text-sm font-semibold">{session.user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{roleLabel}</p>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-16 items-center gap-3 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-5" />
          <h1 className="font-semibold">Railbondhu Dashboard</h1>
        </header>

        <main className="min-h-[calc(100vh-4rem)] bg-background p-4 sm:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
