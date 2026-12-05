
"use client"

import { useState } from "react"
import {
  Search,
  TrainFront,
  MapPin,
  CalendarDays,
  Clock,
  ArrowRight,
  Users,
} from "lucide-react"

interface ScheduleClass {
  name: string
  fare: {
    amountMinor: number
    currency: "BDT"
  }
  capacity: number
  bookedCount: number
  availableSeats: number
  isAvailable: boolean
}

interface Schedule {
  _id: string
  trainId: string
  trainName: string
  trainNumber: string
  origin: string
  destination: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
  timezone: string
  classes: ScheduleClass[]
}

const getToday = () => {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())

  return date
}

const formatFare = (amountMinor: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amountMinor / 100)

const formatTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number)
  const period = hours >= 12 ? "PM" : "AM"
  const formattedHours = hours % 12 || 12

  return `${formattedHours}:${String(minutes).padStart(2, "0")} ${period}`
}

export default function TrainSearchPage() {
  const [origin, setOrigin] = useState("")
  const [destination, setDestination] = useState("")
  const [journeyDate, setJourneyDate] = useState(getToday())

  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState("")

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!origin.trim() || !destination.trim() || !journeyDate) {
      setError("Please fill in all search fields.")
      return
    }

    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setError("Origin and destination cannot be the same.")
      return
    }

    setLoading(true)
    setError("")
    setSearched(true)
    setSchedules([])

    try {
      const params = new URLSearchParams({
        origin: origin.trim(),
        destination: destination.trim(),
        journeyDate,
      })

      const apiUrl = process.env.NEXT_PUBLIC_API_URL

      if (!apiUrl) {
        throw new Error("API URL is not configured.")
      }

      const response = await fetch(
        `${apiUrl}/availability/search?${params.toString()}`,
        { cache: "no-store" },
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to search trains.")
      }

      setSchedules(result.data || [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      )
    } finally {
      setLoading(false)
    }
  }

  const swapStations = () => {
    setOrigin(destination)
    setDestination(origin)
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <section className="border-b bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              <TrainFront className="size-4" />
              Railbondhu
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Find Your Train
            </h1>

            <p className="mt-3 text-muted-foreground">
              Search trains and find available seats for your journey.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mx-auto grid max-w-5xl gap-4 rounded-2xl border bg-card p-5 shadow-sm md:grid-cols-[1fr_auto_1fr_1fr_auto] md:items-end"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium">From</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Departure station"
                  required
                  className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={swapStations}
              title="Swap stations"
              className="hidden size-10 items-center justify-center rounded-full border text-muted-foreground transition hover:bg-muted md:flex"
            >
              <ArrowRight className="size-4" />
            </button>

            <div className="space-y-2">
              <label className="text-sm font-medium">To</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Arrival station"
                  required
                  className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Journey date</label>
              <div className="relative">
                <CalendarDays className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="date"
                  value={journeyDate}
                  min={getToday()}
                  onChange={(e) => setJourneyDate(e.target.value)}
                  required
                  className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search className="size-4" />
              {loading ? "Searching..." : "Search"}
            </button>
          </form>

          {error && (
            <p className="mx-auto mt-4 max-w-5xl text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <div className="py-16 text-center">
            <div className="mx-auto size-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
            <p className="mt-4 text-sm text-muted-foreground">
              Finding available trains...
            </p>
          </div>
        ) : schedules.length > 0 ? (
          <>
            <div className="mb-6">
              <h2 className="text-xl font-bold">
                Available Trains
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {schedules.length} train{ schedules.length !== 1 ? "s" : ""} found
                {" "}for {origin} to {destination}
              </p>
            </div>

            <div className="space-y-5">
              {schedules.map((schedule) => (
                <article
                  key={schedule._id}
                  className="overflow-hidden rounded-xl border bg-card shadow-sm"
                >
                  <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <TrainFront className="size-6" />
                      </div>

                      <div>
                        <h3 className="font-semibold">
                          {schedule.trainName}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Train No. {schedule.trainNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-1 items-center justify-between gap-3 md:max-w-md">
                      <div>
                        <p className="text-lg font-bold">
                          {formatTime(schedule.departureTime)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {schedule.origin}
                        </p>
                      </div>

                      <div className="flex flex-1 flex-col items-center">
                        <Clock className="size-4 text-muted-foreground" />
                        <div className="mt-2 w-full border-t border-dashed" />
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-bold">
                          {formatTime(schedule.arrivalTime)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {schedule.destination}
                        </p>
                      </div>
                    </div>

                    <div className="text-sm text-muted-foreground md:text-right">
                      <p>Journey date</p>
                      <p className="mt-1 font-medium text-foreground">
                        {schedule.journeyDate}
                      </p>
                    </div>
                  </div>

                  <div className="border-t bg-muted/20 p-5">
                    <h4 className="mb-4 text-sm font-semibold">
                      Available Seat Classes
                    </h4>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {schedule.classes.map((seatClass) => (
                        <div
                          key={seatClass.name}
                          className="rounded-lg border bg-card p-4"
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-semibold">
                              {seatClass.name}
                            </p>

                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                seatClass.isAvailable
                                  ? "bg-green-500/10 text-green-700 dark:text-green-400"
                                  : "bg-destructive/10 text-destructive"
                              }`}
                            >
                              {seatClass.isAvailable
                                ? "Available"
                                : "Sold out"}
                            </span>
                          </div>

                          <p className="mt-3 text-xl font-bold">
                            {formatFare(seatClass.fare.amountMinor)}
                          </p>

                          <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="size-4" />
                            {seatClass.availableSeats} seats available
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : searched && !error ? (
          <div className="rounded-xl border bg-card px-5 py-16 text-center">
            <TrainFront className="mx-auto size-12 text-muted-foreground/50" />
            <h2 className="mt-4 text-lg font-semibold">
              No trains found
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              No available schedules match your search. Try another date
              or route.
            </p>
          </div>
        ) : (
          <div className="py-16 text-center">
            <TrainFront className="mx-auto size-12 text-muted-foreground/40" />
            <h2 className="mt-4 text-lg font-semibold">
              Where would you like to go?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter your departure, destination, and journey date to find trains.
            </p>
          </div>
        )}
      </section>
    </main>
  )
}
