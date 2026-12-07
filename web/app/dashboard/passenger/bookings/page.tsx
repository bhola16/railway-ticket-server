"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  CalendarDays,
  Clock3,
  MapPin,
  Ticket,
  TrainFront,
  Search,
  ArrowRight,
  RefreshCw,
} from "lucide-react"
import { toast } from "sonner"

interface Booking {
  _id: string
  bookingReference: string
  trainName: string
  trainNumber: string
  origin: string
  destination: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
  className: string
  seatCount: number
  fare: {
    unitAmountMinor: number
    totalAmountMinor: number
    currency: "BDT"
  }
  bookingStatus: string
  paymentStatus: string
  createdAt: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function formatMoney(amountMinor: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amountMinor / 100)
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    CONFIRMED:
      "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    PAID: "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    PENDING_PAYMENT:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400",
    PENDING:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400",
    FAILED: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    CANCELLED: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    EXPIRED: "bg-gray-100 text-gray-600 dark:bg-gray-500/10 dark:text-gray-400",
    REVIEW_REQUIRED:
      "bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] ||
        "bg-gray-100 text-gray-600 dark:bg-gray-500/10 dark:text-gray-400"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  )
}

export default function PassengerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("ALL")

  const fetchBookings = async () => {
    try {
      setLoading(true)

      const response = await fetch(`${API_URL}/bookings/my`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load bookings")
      }

      const data = result.data
      const bookingList = Array.isArray(data) ? data : data?.bookings || []

      setBookings(bookingList)
    } catch (error) {
      console.error("Booking fetch error:", error)
      toast.error(
        error instanceof Error ? error.message : "Could not load bookings"
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const filteredBookings = useMemo(() => {
    return bookings
      .filter((booking) => {
        const searchText = search.toLowerCase()

        const matchesSearch =
          booking.bookingReference?.toLowerCase().includes(searchText) ||
          booking.trainName?.toLowerCase().includes(searchText) ||
          booking.trainNumber?.toLowerCase().includes(searchText) ||
          booking.origin?.toLowerCase().includes(searchText) ||
          booking.destination?.toLowerCase().includes(searchText)

        const matchesFilter =
          filter === "ALL" ||
          (filter === "CONFIRMED" && booking.bookingStatus === "CONFIRMED") ||
          (filter === "PENDING" &&
            booking.bookingStatus === "PENDING_PAYMENT") ||
          (filter === "COMPLETED" &&
            ["EXPIRED", "CANCELLED"].includes(booking.bookingStatus))

        return matchesSearch && matchesFilter
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  }, [bookings, search, filter])

  const totalSpent = bookings
    .filter((booking) => booking.paymentStatus === "PAID")
    .reduce(
      (total, booking) => total + Number(booking.fare.totalAmountMinor || 0),
      0
    )

 
return (
  <div className="w-full min-w-0 space-y-5 sm:space-y-6">
    {/* Header */}
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View and manage your train booking history.
        </p>
      </div>

      <button
        onClick={fetchBookings}
        disabled={loading}
        className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:opacity-50 sm:w-auto"
      >
        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        Refresh
      </button>
    </div>

    {/* Summary */}
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      <div className="rounded-xl border bg-card p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="shrink-0 rounded-lg bg-primary/10 p-2.5 text-primary">
            <Ticket className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Total bookings</p>
            <p className="text-xl font-bold sm:text-2xl">{bookings.length}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="shrink-0 rounded-lg bg-green-500/10 p-2.5 text-green-600">
            <TrainFront className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Confirmed</p>
            <p className="text-xl font-bold sm:text-2xl">
              {bookings.filter((b) => b.bookingStatus === "CONFIRMED").length}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4 sm:col-span-2 sm:p-5 lg:col-span-1">
        <div className="flex items-center gap-3">
          <div className="shrink-0 rounded-lg bg-blue-500/10 p-2.5 text-blue-600">
            <Ticket className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Total spent</p>
            <p className="text-xl font-bold sm:text-2xl">
              {formatMoney(totalSpent)}
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* Search and filters */}
    <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
      <div className="relative min-w-0 flex-1">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by train, route or booking reference..."
          className="h-11 w-full min-w-0 rounded-lg border bg-background pr-4 pl-10 text-sm transition outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="h-11 w-full shrink-0 rounded-lg border bg-background px-3 text-sm transition outline-none focus:ring-2 focus:ring-primary/30 sm:w-52"
      >
        <option value="ALL">All bookings</option>
        <option value="CONFIRMED">Confirmed</option>
        <option value="PENDING">Pending payment</option>
        <option value="COMPLETED">Expired / Cancelled</option>
      </select>
    </div>

    {/* Booking list */}
    {loading ? (
      <div className="rounded-xl border bg-card p-10 text-center sm:p-12">
        <RefreshCw className="mx-auto h-7 w-7 animate-spin text-primary" />
        <p className="mt-3 text-sm text-muted-foreground">
          Loading your bookings...
        </p>
      </div>
    ) : filteredBookings.length === 0 ? (
      <div className="rounded-xl border bg-card px-4 py-12 text-center sm:px-5 sm:py-14">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-muted">
          <Ticket className="h-7 w-7 text-muted-foreground" />
        </div>

        <h2 className="mt-4 text-lg font-semibold">
          {bookings.length === 0 ? "No bookings yet" : "No matching bookings"}
        </h2>

        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          {bookings.length === 0
            ? "Your train bookings will appear here."
            : "Try changing your search or filter."}
        </p>

        {bookings.length === 0 && (
          <Link
            href="/trains"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Find trains <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    ) : (
      <div className="space-y-3 sm:space-y-4">
        {filteredBookings.map((booking) => (
          <div
            key={booking._id}
            className="min-w-0 overflow-hidden rounded-xl border bg-card"
          >
            {/* Booking header */}
            <div className="flex min-w-0 flex-col gap-3 border-b bg-muted/30 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  Booking reference
                </p>
                <p className="mt-1 font-bold tracking-wide break-all">
                  {booking.bookingReference}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={booking.bookingStatus} />
                <StatusBadge status={booking.paymentStatus} />
              </div>
            </div>

            {/* Journey details */}
            <div className="space-y-4 p-4 sm:space-y-5 sm:p-5">
              {/* Train and class details */}
              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="shrink-0 rounded-lg bg-primary/10 p-3 text-primary">
                    <TrainFront className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">
                      {booking.trainName}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Train No. {booking.trainNumber}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:min-w-48 sm:gap-6 sm:text-right">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Class</p>
                    <p className="mt-1 text-sm font-medium break-words sm:text-base">
                      {booking.className}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Passengers</p>
                    <p className="mt-1 text-sm font-medium sm:text-base">
                      {booking.seatCount}
                    </p>
                  </div>
                </div>
              </div>

              {/* Route */}
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-lg bg-muted/40 p-3 sm:gap-4 sm:p-4">
                <div className="min-w-0">
                  <p className="text-base font-bold sm:text-lg">
                    {booking.departureTime}
                  </p>
                  <p className="mt-1 text-sm font-medium break-words sm:text-base">
                    {booking.origin}
                  </p>
                  <p className="text-xs text-muted-foreground">Departure</p>
                </div>

                <div className="flex shrink-0 flex-col items-center text-muted-foreground">
                  <div className="h-px w-5 bg-border sm:w-10" />
                  <TrainFront className="my-1 h-4 w-4" />
                  <div className="h-px w-5 bg-border sm:w-10" />
                </div>

                <div className="min-w-0 text-right">
                  <p className="text-base font-bold sm:text-lg">
                    {booking.arrivalTime}
                  </p>
                  <p className="mt-1 text-sm font-medium break-words sm:text-base">
                    {booking.destination}
                  </p>
                  <p className="text-xs text-muted-foreground">Arrival</p>
                </div>
              </div>

              {/* Date and fare */}
              <div className="flex min-w-0 flex-col gap-4 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-5">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    <span>{formatDate(booking.journeyDate)}</span>
                  </span>

                  <span className="inline-flex items-center gap-2">
                    <Clock3 className="h-4 w-4 shrink-0" />
                    <span>
                      Booked {formatDate(booking.createdAt.slice(0, 10))}
                    </span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 sm:block sm:shrink-0 sm:text-right">
                  <p className="text-xs text-muted-foreground">Total fare</p>
                  <p className="text-lg font-bold text-primary sm:text-xl">
                    {formatMoney(booking.fare.totalAmountMinor)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)

}
