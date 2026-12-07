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
  BarChart3,
  CalendarDays,
  CreditCard,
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
          : "/dashboard/admin",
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
            title: "Users & Role",
            href: "/dashboard/admin/users",
            icon: Users,
          },
          {
            title: "Trains",
            href: "/dashboard/admin/trains",
            icon: Train,
          },
          {
            title: "Schedules",
            href: "/dashboard/admin/schedules",
            icon: CalendarDays,
          },
          {
            title: "Bookings",
            href: "/dashboard/admin/bookings",
            icon: Ticket,
          },
          {
            title: "Payments",
            href: "/dashboard/admin/payments",
            icon: CreditCard,
          },
          {
            title: "Reports & Analytics",
            href: "/dashboard/admin/analytics",
            icon: BarChart3,
          },
          {
            title: "My Profile",
            href: "/profile",
            icon: UserRound,
          },
        ]

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "14rem",
          "--sidebar-width-icon": "3.5rem",
        } as React.CSSProperties
      }
    >
      <Sidebar className="z-40">
        <SidebarHeader className="mt-20 flex flex-row items-center justify-between border-b p-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <TrainFront size={21} />
            </div>

            <span className="text-lg font-extrabold">
              Rail<span className="text-emerald-600">bondhu</span>
            </span>
          </Link>

          <SidebarTrigger />
        </SidebarHeader>

        <SidebarContent className="gap-0 px-2 py-2">
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>

            <h2 className="px-2 py-2 text-sm font-semibold capitalize">
              {role} Dashboard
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
              {isPassenger
                ? "My Account"
                : isOperator
                  ? "Operations"
                  : "Administration"}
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
        </SidebarContent>

        <SidebarFooter className="border-t p-4">
          <p className="truncate text-sm font-semibold">{session.user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{roleLabel}</p>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="relative z-0 min-w-0">
        <SidebarTrigger />
        <main className="min-h-[calc(100vh-1rem)] min-w-0 bg-background p-2 sm:p-4">
          {children}
        </main>

        <Footer />
      </SidebarInset>
    </SidebarProvider>
  )
}
