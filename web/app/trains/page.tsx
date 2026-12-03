"use client"

import {
  CalendarDays,
  Loader2,
  Minus,
  Plus,
  Search,
  TrainFront,
  X,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { getAllTrains } from "@/lib/train/train-api"

import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import TrainsCard from "@/components/train/TrainCard"

const classes = [
  { value: "any", label: "Any class" },
  { value: "shovon", label: "Shovon" },
  { value: "shovon-chair", label: "Shovon Chair" },
  { value: "snigdha", label: "Snigdha" },
  { value: "ac", label: "AC" },
]

interface Train {
  _id: string
  name: string
  trainNumber: string
  image: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: {
    amountMinor: number
    currency: "BDT"
  }
  capacity: number
  confirmedCount: number
  classes?: string[]
}

function getJourneyDate(dateTime: string) {
  return dateTime.includes("T") ? dateTime.split("T")[0] : ""
}

function normalizeClass(value: string) {
  return value.toLowerCase().replace(/[\s_-]/g, "")
}

function TrainsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [trains, setTrains] = useState<Train[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  const [origin, setOrigin] = useState(searchParams.get("origin") || "")
  const [destination, setDestination] = useState(
    searchParams.get("destination") || ""
  )
  const [date, setDate] = useState(searchParams.get("date") || "")

  const [passengers, setPassengers] = useState(() =>
    Math.max(1, Math.min(100, Number(searchParams.get("passengers")) || 1))
  )

  const [selectedClass, setSelectedClass] = useState(
    searchParams.get("class") || "any"
  )

  // Get unique stations from backend train data
  const stations = useMemo(() => {
    const uniqueStations = new Set<string>()

    trains.forEach((train) => {
      if (train.origin) uniqueStations.add(train.origin)
      if (train.destination) uniqueStations.add(train.destination)
    })

    return Array.from(uniqueStations).sort((a, b) => a.localeCompare(b))
  }, [trains])

  // Load trains
  useEffect(() => {
    const loadTrains = async () => {
      try {
        const result = await getAllTrains()
        setTrains(result.data || [])
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load trains."
        )
      } finally {
        setLoading(false)
      }
    }

    loadTrains()
  }, [])

  // Keep form values synchronized with URL navigation
  useEffect(() => {
    setOrigin(searchParams.get("origin") || "")
    setDestination(searchParams.get("destination") || "")
    setDate(searchParams.get("date") || "")

    setPassengers(
      Math.max(1, Math.min(100, Number(searchParams.get("passengers")) || 1))
    )

    setSelectedClass(searchParams.get("class") || "any")
  }, [searchParams])

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date())

  // Filter trains
  const filteredTrains = useMemo(() => {
    const query = search.trim().toLowerCase()

    return trains.filter((train) => {
      const matchesSearch =
        !query ||
        train.name.toLowerCase().includes(query) ||
        train.trainNumber.toLowerCase().includes(query) ||
        train.origin.toLowerCase().includes(query) ||
        train.destination.toLowerCase().includes(query)

      const matchesOrigin =
        !origin || train.origin.toLowerCase() === origin.toLowerCase()

      const matchesDestination =
        !destination ||
        train.destination.toLowerCase() === destination.toLowerCase()

      const matchesDate = !date || getJourneyDate(train.departureTime) === date

      const availableSeats = train.capacity - train.confirmedCount
      const matchesPassengers = availableSeats >= passengers

      const matchesClass =
        selectedClass === "any" ||
        train.classes?.some(
          (item) => normalizeClass(item) === normalizeClass(selectedClass)
        ) === true

      return (
        matchesSearch &&
        matchesOrigin &&
        matchesDestination &&
        matchesDate &&
        matchesPassengers &&
        matchesClass
      )
    })
  }, [trains, search, origin, destination, date, passengers, selectedClass])

  // Apply search filters to URL
  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (origin && destination && origin === destination) {
      toast.error("Origin and destination cannot be the same.")
      return
    }

    const params = new URLSearchParams()

    if (origin) params.set("origin", origin)
    if (destination) params.set("destination", destination)
    if (date) params.set("date", date)

    params.set("passengers", String(passengers))
    params.set("class", selectedClass)

    router.push(`/trains?${params.toString()}`)
  }

  // Clear all filters
  const clearFilters = () => {
    setOrigin("")
    setDestination("")
    setDate("")
    setPassengers(1)
    setSelectedClass("any")
    setSearch("")

    router.replace("/trains")
  }

  const hasActiveFilters =
    Boolean(origin) ||
    Boolean(destination) ||
    Boolean(date) ||
    passengers !== 1 ||
    selectedClass !== "any" ||
    Boolean(search)

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-8 px-4 py-10 md:px-6">
      {/* Page Heading */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Find Your Train</h1>

        <p className="text-muted-foreground">
          Search trains by route, journey date, passengers, and class.
        </p>
      </div>

      {/* Booking Search Form */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* Origin */}
              <div>
                <label className="mb-2 block text-sm font-medium">From</label>

                <select
                  name="origin"
                  value={origin}
                  onChange={(event) => setOrigin(event.target.value)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                >
                  <option value="">Select origin</option>

                  {stations.map((station) => (
                    <option key={station} value={station}>
                      {station}
                    </option>
                  ))}
                </select>
              </div>

              {/* Destination */}
              <div>
                <label className="mb-2 block text-sm font-medium">To</label>

                <select
                  name="destination"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                >
                  <option value="">Select destination</option>

                  {stations.map((station) => (
                    <option key={station} value={station}>
                      {station}
                    </option>
                  ))}
                </select>
              </div>

              {/* Journey Date */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Journey date
                </label>

                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    type="date"
                    name="date"
                    value={date}
                    min={today}
                    onChange={(event) => setDate(event.target.value)}
                    onClick={(event) => event.currentTarget.showPicker()}
                    className="h-11 w-full cursor-pointer rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Passengers */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Passengers
                </label>

                <div className="flex h-11 items-center justify-between rounded-lg border border-input px-2">
                  <button
                    type="button"
                    disabled={passengers <= 1}
                    onClick={() =>
                      setPassengers((count) => Math.max(1, count - 1))
                    }
                    aria-label="Decrease passengers"
                    className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted disabled:opacity-40"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="text-sm font-semibold">{passengers}</span>

                  <button
                    type="button"
                    disabled={passengers >= 100}
                    onClick={() =>
                      setPassengers((count) => Math.min(100, count + 1))
                    }
                    aria-label="Increase passengers"
                    className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Class */}
              <div>
                <label className="mb-2 block text-sm font-medium">Class</label>

                <select
                  name="class"
                  value={selectedClass}
                  onChange={(event) => setSelectedClass(event.target.value)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                >
                  {classes.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Form Actions */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:w-auto"
              >
                <Search size={17} />
                Search trains
              </button>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border px-5 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X size={16} />
                Clear filters
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Search Results Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold">Available trains</h2>

          <p className="text-sm text-muted-foreground">
            {filteredTrains.length} train(s) found
          </p>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search by train or route..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredTrains.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <TrainFront className="h-12 w-12 text-muted-foreground" />

            <h2 className="font-semibold">No trains found</h2>

            <p className="text-sm text-muted-foreground">
              Try changing your route, date, passenger count, or class.
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 text-sm font-semibold text-emerald-600 hover:underline"
              >
                Clear all filters
              </button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTrains.map((train) => (
            <TrainsCard key={train._id} train={train} />
          ))}
        </div>
      )}
    </main>
  )
}

export default function PublicTrainsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <TrainsContent />
    </Suspense>
  )
}
