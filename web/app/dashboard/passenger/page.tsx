"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Search,
  Ticket,
  TrainFront,
  Wallet,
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
  seatCount: number
  fare: {
    totalAmountMinor: number
    currency: string
  }
  bookingStatus: string
  paymentStatus: string
  createdAt: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL

function formatDate(date: string) {
  if (!date) return "Date unavailable"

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
  const normalized = status.toUpperCase()

  const styles: Record<string, string> = {
    CONFIRMED:
      "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
    PAID: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
    PENDING:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400",
    PENDING_PAYMENT:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400",
    FAILED: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
    CANCELLED:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    EXPIRED:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[normalized] ||
        "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
      }`}
    >
      {normalized.replaceAll("_", " ")}
    </span>
  )
}

export default function PassengerDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await fetch(`${API_URL}/bookings/my`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        })

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load bookings.")
        }

        const bookingData = Array.isArray(result.data)
          ? result.data
          : result.data?.bookings || []

        setBookings(bookingData)
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load your bookings."
        )
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()
  }, [])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const upcomingBookings = useMemo(() => {
    return bookings
      .filter((booking) => {
        const journeyDate = new Date(`${booking.journeyDate}T00:00:00`)

        return (
          journeyDate >= today &&
          booking.bookingStatus === "CONFIRMED" &&
          booking.paymentStatus === "PAID"
        )
      })
      .sort(
        (a, b) =>
          new Date(a.journeyDate).getTime() - new Date(b.journeyDate).getTime()
      )
  }, [bookings])

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5)
  }, [bookings])

  const confirmedCount = bookings.filter(
    (booking) => booking.bookingStatus === "CONFIRMED"
  ).length

  const pendingCount = bookings.filter(
    (booking) =>
      booking.bookingStatus === "PENDING_PAYMENT" ||
      booking.paymentStatus === "PENDING"
  ).length

  const totalSpent = bookings
    .filter((booking) => booking.paymentStatus === "PAID")
    .reduce(
      (total, booking) => total + Number(booking.fare.totalAmountMinor || 0),
      0
    )

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Passenger Overview
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Welcome to Railbondhu. Manage your bookings and upcoming journeys.
          </p>
        </div>

        <Link
          href="/trains"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Search size={17} />
          Find a Train
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Total Bookings</p>
            <Ticket className="text-emerald-600" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {loading ? "—" : bookings.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            All your booking records
          </p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Confirmed</p>
            <CheckCircle2 className="text-green-600" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {loading ? "—" : confirmedCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Successfully confirmed bookings
          </p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Upcoming Journeys</p>
            <TrainFront className="text-blue-600" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {loading ? "—" : upcomingBookings.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Confirmed future journeys
          </p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Total Spent</p>
            <Wallet className="text-purple-600" size={22} />
          </div>
          <p className="mt-3 text-2xl font-bold">
            {loading ? "—" : formatMoney(totalSpent)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Payments successfully completed
          </p>
        </div>
      </div>

      {/* Pending payment notice */}
      {!loading && pendingCount > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-yellow-300 bg-yellow-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-yellow-900 dark:bg-yellow-950/30">
          <div className="flex items-center gap-3">
            <Clock3 className="shrink-0 text-yellow-600" size={22} />
            <div>
              <p className="font-semibold text-yellow-800 dark:text-yellow-400">
                Pending payments
              </p>
              <p className="text-sm text-yellow-700 dark:text-yellow-500">
                You have {pendingCount} booking(s) awaiting payment.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/passenger/bookings"
            className="text-sm font-semibold text-yellow-800 hover:underline dark:text-yellow-400"
          >
            View bookings
          </Link>
        </div>
      )}

      {/* Upcoming Journeys */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Upcoming Journeys</h2>
            <p className="text-sm text-muted-foreground">
              Your next confirmed train journeys
            </p>
          </div>

          <Link
            href="/dashboard/passenger/bookings"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:underline"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
            Loading your journeys...
          </div>
        ) : upcomingBookings.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-card px-6 py-10 text-center">
            <TrainFront
              className="mx-auto mb-3 text-muted-foreground"
              size={34}
            />
            <h3 className="font-semibold">No upcoming journeys</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Book your next train journey with Railbondhu.
            </p>
            <Link
              href="/trains"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Search size={16} /> Search Trains
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {upcomingBookings.slice(0, 4).map((booking) => (
              <div key={booking._id} className="rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{booking.trainName}</p>
                    <p className="text-xs text-muted-foreground">
                      Train {booking.trainNumber}
                    </p>
                  </div>
                  <StatusBadge status={booking.bookingStatus} />
                </div>

                <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div>
                    <p className="text-lg font-bold">{booking.departureTime}</p>
                    <p className="text-sm text-muted-foreground">
                      {booking.origin}
                    </p>
                  </div>

                  <div className="flex flex-col items-center">
                    <TrainFront size={18} className="text-emerald-600" />
                    <div className="mt-1 w-12 border-t border-dashed" />
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold">{booking.arrivalTime}</p>
                    <p className="text-sm text-muted-foreground">
                      {booking.destination}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <CalendarDays size={16} />
                    {formatDate(booking.journeyDate)}
                  </span>
                  <span className="font-semibold">
                    {booking.seatCount} seat(s)
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Bookings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Recent Bookings</h2>
            <p className="text-sm text-muted-foreground">
              Your latest booking activity
            </p>
          </div>

          <Link
            href="/dashboard/passenger/bookings"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:underline"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border bg-card">
          {loading ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              Loading bookings...
            </p>
          ) : recentBookings.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              You have not made any bookings yet.
            </p>
          ) : (
            <div className="divide-y">
              {recentBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {booking.origin} → {booking.destination}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {booking.bookingReference} ·{" "}
                      {formatDate(booking.journeyDate)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge status={booking.paymentStatus} />
                    <span className="text-sm font-semibold">
                      {formatMoney(Number(booking.fare.totalAmountMinor || 0))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
