import { Footer } from "@/components/shared/footer"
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
import {
  CalendarDays,
  LayoutDashboard,
  Ticket,
  Train,
  TrainFront,
  UserRound,
  Users,
} from "lucide-react"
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

  const isPassenger = role === "passenger"
  const isOperator = role === "operator"
  const isAdmin = role === "admin"

  const workspaceLinks = [
    {
      title: "Overview",
      href: isPassenger
        ? "/dashboard/passenger"
        : isOperator
          ? "/dashboard/operator"
          : "/dashboard",
      icon: LayoutDashboard,
    },
  ]

  const operationLinks = isPassenger
    ? [
        {
          title: "My Bookings",
          href: "/dashboard/passenger/bookings",
          icon: Ticket,
        },
        {
          title: "My Profile",
          href: "/profile",
          icon: UserRound,
        },
      ]
    : isOperator
      ? [
          {
            title: "My Trains",
            href: "/dashboard/trains",
            icon: Train,
          },
          {
            title: "Bookings",
            href: "/dashboard/bookings",
            icon: Ticket,
          },
          {
            title: "Schedules",
            href: "/dashboard/schedules",
            icon: CalendarDays,
          },
          {
            title: "My Profile",
            href: "/profile",
            icon: UserRound,
          },
        ]
      : [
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
          {
            title: "Schedules",
            href: "/dashboard/schedules",
            icon: CalendarDays,
          },
          {
            title: "My Profile",
            href: "/profile",
            icon: UserRound,
          },
        ]

  return (
    <SidebarProvider>
      <Sidebar>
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
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <h2 className="px-2 py-2 text-sm font-semibold capitalize">
              {session.user.role} Dashboard
            </h2>

            <SidebarGroupContent>
              <SidebarMenu>
                {workspaceLinks.map((item) => (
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

          <SidebarGroup>
            <SidebarGroupLabel>
              {isPassenger ? "My Account" : "Operations"}
            </SidebarGroupLabel>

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

          {isAdmin && (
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

        <SidebarFooter className="border-t p-4">
          <p className="truncate text-sm font-semibold">{session.user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{roleLabel}</p>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0">
        <header className="flex h-16 items-center gap-3 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-5" />
          <h1 className="font-semibold">Railbondhu Dashboard</h1>
        </header>

        <main className="min-h-[calc(100vh-4rem)] min-w-0 bg-background p-4 sm:p-6">
          {children}
        </main>

        <Footer />
      </SidebarInset>
    </SidebarProvider>
  )
}
