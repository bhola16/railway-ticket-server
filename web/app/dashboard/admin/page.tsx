"use client"

import { useEffect, useState } from "react"
import {
  Activity,
  CalendarDays,
  CreditCard,
  Ticket,
  Train,
  Users,
} from "lucide-react"
import { toast } from "sonner"

import { getAdminOverview, type AdminOverview } from "@/lib/admin/admin-api"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const formatCurrency = (amountMinor: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amountMinor / 100)

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })

const statCards = [
  {
    title: "Total Users",
    key: "totalUsers",
    icon: Users,
    description: "Registered passengers and operators",
  },
  {
    title: "Total Trains",
    key: "totalTrains",
    icon: Train,
    description: "Registered trains",
  },
  {
    title: "Total Bookings",
    key: "totalBookings",
    icon: Ticket,
    description: "All booking records",
  },
  {
    title: "Total Schedules",
    key: "totalSchedules",
    icon: CalendarDays,
    description: "Available train schedules",
  },
] as const

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const data = await getAdminOverview()
        setOverview(data)
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard data."
        )
      } finally {
        setLoading(false)
      }
    }

    fetchOverview()
  }, [])

  const bookingStatuses = [
    {
      title: "Confirmed",
      value: overview?.bookingStatuses.confirmed ?? 0,
      color: "bg-emerald-500",
    },
    {
      title: "Pending",
      value: overview?.bookingStatuses.pending ?? 0,
      color: "bg-amber-500",
    },
    {
      title: "Expired",
      value: overview?.bookingStatuses.expired ?? 0,
      color: "bg-red-500",
    },
    {
      title: "Cancelled",
      value: overview?.bookingStatuses.cancelled ?? 0,
      color: "bg-gray-500",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your Railbondhu platform.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {item.title}
              </CardTitle>
              <item.icon className="size-5 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? "..." : (overview?.[item.key] ?? 0)}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue and user summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <CreditCard className="size-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading
                ? "..."
                : formatCurrency(overview?.totalRevenueMinor ?? 0)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              From successful payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">
              User Breakdown
            </CardTitle>
            <Users className="size-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="flex gap-8">
            <div>
              <p className="text-2xl font-bold">
                {loading ? "..." : (overview?.totalPassengers ?? 0)}
              </p>
              <p className="text-xs text-muted-foreground">Passengers</p>
            </div>
            <div>
              <p className="text-2xl font-bold">
                {loading ? "..." : (overview?.totalOperators ?? 0)}
              </p>
              <p className="text-xs text-muted-foreground">Operators</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Booking statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5" />
            Booking Statistics
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {bookingStatuses.map((status) => (
              <div
                key={status.title}
                className="flex items-center gap-3 rounded-lg border p-4"
              >
                <div className={`size-3 rounded-full ${status.color}`} />
                <div>
                  <p className="text-sm text-muted-foreground">
                    {status.title}
                  </p>
                  <p className="text-xl font-bold">
                    {loading ? "..." : status.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent bookings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket className="size-5" />
            Recent Bookings
          </CardTitle>
        </CardHeader>

        <CardContent>
          {loading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading bookings...
            </p>
          ) : !overview?.recentBookings.length ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No bookings found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-3">Reference</th>
                    <th className="p-3">Passenger</th>
                    <th className="p-3">Train</th>
                    <th className="p-3">Route</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {overview.recentBookings.map((booking) => (
                    <tr key={booking._id} className="border-b last:border-0">
                      <td className="p-3 font-medium">
                        {booking.bookingReference.slice(0, 8)}
                      </td>
                      <td className="p-3">
                        <p className="font-medium">{booking.passengerName}</p>
                        <p className="text-xs text-muted-foreground">
                          {booking.passengerEmail}
                        </p>
                      </td>
                      <td className="p-3">
                        {booking.trainName}
                        <p className="text-xs text-muted-foreground">
                          {booking.trainNumber}
                        </p>
                      </td>
                      <td className="p-3">
                        {booking.origin} → {booking.destination}
                        <p className="text-xs text-muted-foreground">
                          {formatDate(booking.journeyDate)}
                        </p>
                      </td>
                      <td className="p-3 font-medium">
                        {formatCurrency(booking.fare.totalAmountMinor)}
                      </td>
                      <td className="p-3">
                        <span className="rounded-full bg-muted px-2 py-1 text-xs">
                          {booking.bookingStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
