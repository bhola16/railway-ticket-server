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

import {
  getAllTrains,
  searchSchedules,
  type Schedule,
  type Train,
} from "@/lib/train/train-api"

import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import TrainCard from "@/components/train/TrainCard"

const classes = [
  { value: "any", label: "Any class" },
  { value: "Shovon", label: "Shovon" },
  { value: "Shovon Chair", label: "Shovon Chair" },
  { value: "Snigdha", label: "Snigdha" },
  { value: "AC", label: "AC" },
]

function normalizeClass(value: string) {
  return value.toLowerCase().replace(/[\s_-]/g, "")
}

function TrainsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [trains, setTrains] = useState<Train[]>([])
  const [schedules, setSchedules] = useState<Schedule[]>([])

  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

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

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date())

  // Load permanent train records for station names and images.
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

  // Unique stations from permanent train records.
  const stations = useMemo(() => {
    const uniqueStations = new Set<string>()

    trains.forEach((train) => {
      if (train.origin) uniqueStations.add(train.origin)
      if (train.destination) uniqueStations.add(train.destination)
    })

    return Array.from(uniqueStations).sort((a, b) => a.localeCompare(b))
  }, [trains])

  // Search actual schedules.
  const handleSearch = async (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault()

    if (!origin || !destination || !date) {
      toast.error("Please select origin, destination and journey date.")
      return
    }

    if (origin.toLowerCase() === destination.toLowerCase()) {
      toast.error("Origin and destination cannot be the same.")
      return
    }

    if (date < today) {
      toast.error("Journey date cannot be in the past.")
      return
    }

    setSearching(true)
    setHasSearched(true)
    setSchedules([])

    try {
      const result = await searchSchedules({
        origin,
        destination,
        journeyDate: date,
      })

      setSchedules(result.data || [])

      const params = new URLSearchParams({
        origin,
        destination,
        date,
        passengers: String(passengers),
        class: selectedClass,
      })

      router.replace(`/trains?${params.toString()}`)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to search schedules."
      )
    } finally {
      setSearching(false)
    }
  }

  // Restore a previous search from the URL.
  useEffect(() => {
    const urlOrigin = searchParams.get("origin")
    const urlDestination = searchParams.get("destination")
    const urlDate = searchParams.get("date")

    if (!urlOrigin || !urlDestination || !urlDate) return

    setOrigin(urlOrigin)
    setDestination(urlDestination)
    setDate(urlDate)
    setPassengers(
      Math.max(1, Math.min(100, Number(searchParams.get("passengers")) || 1))
    )
    setSelectedClass(searchParams.get("class") || "any")

    const restoreSearch = async () => {
      setSearching(true)
      setHasSearched(true)

      try {
        const result = await searchSchedules({
          origin: urlOrigin,
          destination: urlDestination,
          journeyDate: urlDate,
        })

        setSchedules(result.data || [])
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to restore search."
        )
      } finally {
        setSearching(false)
      }
    }

    void restoreSearch()
    // Run when the URL changes.
  }, [searchParams])

  // Filter returned schedules by train, passenger count and class.
  const filteredSchedules = useMemo(() => {
    const query = search.trim().toLowerCase()

    return schedules.filter((schedule) => {
      const matchesSearch =
        !query ||
        schedule.trainName.toLowerCase().includes(query) ||
        schedule.trainNumber.toLowerCase().includes(query)

      const matchingClasses = schedule.classes.filter((item) => {
        const enoughSeats =
          item.isAvailable && item.availableSeats >= passengers

        const correctClass =
          selectedClass === "any" ||
          normalizeClass(item.name) === normalizeClass(selectedClass)

        return enoughSeats && correctClass
      })

      return matchesSearch && matchingClasses.length > 0
    })
  }, [schedules, search, passengers, selectedClass])

  const clearFilters = () => {
    setOrigin("")
    setDestination("")
    setDate("")
    setPassengers(1)
    setSelectedClass("any")
    setSearch("")
    setSchedules([])
    setHasSearched(false)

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
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Find Your Train</h1>
        <p className="text-muted-foreground">
          Search available journeys by route, date, passengers and class.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-2 block text-sm font-medium">From</label>
                <select
                  value={origin}
                  onChange={(event) => setOrigin(event.target.value)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="">Select origin</option>
                  {stations.map((station) => (
                    <option key={station} value={station}>
                      {station}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">To</label>
                <select
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="">Select destination</option>
                  {stations.map((station) => (
                    <option key={station} value={station}>
                      {station}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Journey date
                </label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="date"
                    value={date}
                    min={today}
                    onChange={(event) => setDate(event.target.value)}
                    className="h-11 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm"
                  />
                </div>
              </div>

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

              <div>
                <label className="mb-2 block text-sm font-medium">Class</label>
                <select
                  value={selectedClass}
                  onChange={(event) => setSelectedClass(event.target.value)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {classes.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={searching}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
              >
                {searching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search size={17} />
                )}
                Search schedules
              </button>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border px-5 text-sm font-medium hover:bg-muted disabled:opacity-40"
              >
                <X size={16} />
                Clear filters
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold">Available journeys</h2>
          <p className="text-sm text-muted-foreground">
            {filteredSchedules.length} schedule(s) found
          </p>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by train name or number..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {loading || searching ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : !hasSearched ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <TrainFront className="h-12 w-12 text-muted-foreground" />
            <h2 className="font-semibold">Search for a journey</h2>
            <p className="text-sm text-muted-foreground">
              Select your route and journey date to see available trains.
            </p>
          </CardContent>
        </Card>
      ) : filteredSchedules.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <TrainFront className="h-12 w-12 text-muted-foreground" />
            <h2 className="font-semibold">No available schedules found</h2>
            <p className="text-sm text-muted-foreground">
              Try another route, date, passenger count or class.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 text-sm font-semibold text-emerald-600 hover:underline"
            >
              Clear filters
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSchedules.map((schedule) => {
            const train = trains.find((item) => item._id === schedule.trainId)

            return (
              <TrainCard
                key={schedule._id}
                schedule={schedule}
                trainImage={train?.image}
                passengers={passengers}
                selectedClass={selectedClass}
              />
            )
          })}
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
