"use client"

import { getOperatorBookings, OperatorBooking } from "@/lib/booking/booking-api"
import {
  CalendarDays,
  RefreshCw,
  Search,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

const API_URL = process.env.NEXT_PUBLIC_API_URL

interface Booking {
  _id: string
  bookingReference: string
  passengerName: string
  passengerEmail: string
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
    totalAmountMinor: number
    currency: "BDT"
  }
  bookingStatus: string
  paymentStatus: string
  createdAt: string
}

const formatMoney = (amountMinor: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amountMinor / 100)

const formatDate = (date: string) =>
  new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    CONFIRMED: "bg-green-500/10 text-green-600",
    PAID: "bg-green-500/10 text-green-600",
    PENDING_PAYMENT: "bg-yellow-500/10 text-yellow-600",
    PENDING: "bg-yellow-500/10 text-yellow-600",
    EXPIRED: "bg-muted text-muted-foreground",
    CANCELLED: "bg-red-500/10 text-red-600",
    FAILED: "bg-red-500/10 text-red-600",
    REVIEW_REQUIRED: "bg-orange-500/10 text-orange-600",
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] || "bg-muted text-muted-foreground"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  )
}

const BookingsPage = () => {
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("ALL")
  const [bookings, setBookings] = useState<OperatorBooking[]>([])

  const fetchBookings = async () => {
    try {
      setLoading(true)

      const data = await getOperatorBookings()
      setBookings(data)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load bookings."
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const searchText = search.toLowerCase()

      const matchesSearch = [
        booking.bookingReference,
        booking.passengerName,
        booking.passengerEmail,
        booking.trainName,
        booking.trainNumber,
        booking.origin,
        booking.destination,
      ].some((value) => value?.toLowerCase().includes(searchText))

      const matchesFilter =
        filter === "ALL" ||
        booking.bookingStatus === filter ||
        booking.paymentStatus === filter

      return matchesSearch && matchesFilter
    })
  }, [bookings, search, filter])

  const totalRevenue = bookings
    .filter(
      (booking) =>
        booking.bookingStatus === "CONFIRMED" &&
        booking.paymentStatus === "PAID"
    )
    .reduce((total, booking) => total + booking.fare.totalAmountMinor, 0)

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Train Bookings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View passenger bookings for your scheduled trains.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:opacity-50 sm:w-auto"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total bookings</p>
              <p className="text-xl font-bold">{bookings.length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-500/10 p-2.5 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total passengers</p>
              <p className="text-xl font-bold">
                {bookings.reduce((sum, booking) => sum + booking.seatCount, 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 sm:col-span-2 sm:p-5 lg:col-span-1">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-500/10 p-2.5 text-green-600">
              <TrainFront className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Paid revenue</p>
              <p className="text-xl font-bold">{formatMoney(totalRevenue)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search passenger, train or booking reference..."
            className="h-11 w-full rounded-lg border bg-background pr-4 pl-10 text-sm outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30 sm:w-52"
        >
          <option value="ALL">All bookings</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PENDING_PAYMENT">Pending payment</option>
          <option value="EXPIRED">Expired</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="REVIEW_REQUIRED">Review required</option>
        </select>
      </div>

      {/* Booking list */}
      {loading ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <RefreshCw className="mx-auto h-7 w-7 animate-spin text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">
            Loading bookings...
          </p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-xl border bg-card px-5 py-14 text-center">
          <Ticket className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">
            {bookings.length === 0 ? "No bookings yet" : "No matching bookings"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {bookings.length === 0
              ? "Passenger bookings for your trains will appear here."
              : "Try changing your search or filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => (
            <div
              key={booking._id}
              className="overflow-hidden rounded-xl border bg-card"
            >
              <div className="flex flex-col gap-3 border-b bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Booking reference
                  </p>
                  <p className="mt-1 font-bold break-all">
                    {booking.bookingReference}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={booking.bookingStatus} />
                  <StatusBadge status={booking.paymentStatus} />
                </div>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                {/* Passenger */}
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold">{booking.passengerName}</p>
                    <p className="text-sm break-all text-muted-foreground">
                      {booking.passengerEmail}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {booking.seatCount} passenger(s)
                  </p>
                </div>

                {/* Train */}
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-3 text-primary">
                    <TrainFront className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{booking.trainName}</p>
                    <p className="text-sm text-muted-foreground">
                      Train No. {booking.trainNumber} · {booking.className}
                    </p>
                  </div>
                </div>

                {/* Route */}
                <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-lg bg-muted/40 p-3 sm:gap-4 sm:p-4">
                  <div className="min-w-0">
                    <p className="font-bold">{booking.departureTime}</p>
                    <p className="text-sm font-medium break-words">
                      {booking.origin}
                    </p>
                    <p className="text-xs text-muted-foreground">Departure</p>
                  </div>

                  <TrainFront className="h-4 w-4 text-muted-foreground" />

                  <div className="min-w-0 text-right">
                    <p className="font-bold">{booking.arrivalTime}</p>
                    <p className="text-sm font-medium break-words">
                      {booking.destination}
                    </p>
                    <p className="text-xs text-muted-foreground">Arrival</p>
                  </div>
                </div>

                {/* Date and fare */}
                <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    {formatDate(booking.journeyDate)}
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:block sm:text-right">
                    <p className="text-xs text-muted-foreground">Total fare</p>
                    <p className="text-lg font-bold text-primary">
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

export default BookingsPage
