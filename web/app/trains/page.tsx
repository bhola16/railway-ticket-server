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
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react"
import { toast } from "sonner"

import {
  getAllTrains,
  getAllUpcomingSchedules,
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
  const dateInputRef = useRef<HTMLInputElement>(null)

  const [trains, setTrains] = useState<Train[]>([])
  const [schedules, setSchedules] = useState<Schedule[]>([])

  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  // Initialize filters from URL parameters.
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

  // Load all trains and upcoming schedules automatically.
  useEffect(() => {
    const loadData = async () => {
      try {
        const [trainResult, scheduleResult] = await Promise.all([
          getAllTrains(),
          getAllUpcomingSchedules(),
        ])

        setTrains(trainResult.data || [])
        setSchedules(scheduleResult.data || [])
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load train schedules."
        )
      } finally {
        setLoading(false)
      }
    }

    void loadData()
  }, [])

  // Get unique stations from permanent train records.
  const stations = useMemo(() => {
    const uniqueStations = new Set<string>()

    trains.forEach((train) => {
      if (train.origin) uniqueStations.add(train.origin)
      if (train.destination) uniqueStations.add(train.destination)
    })

    return Array.from(uniqueStations).sort((a, b) => a.localeCompare(b))
  }, [trains])

  // Apply selected filters.
  const handleSearch = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault()

    if (
      origin &&
      destination &&
      origin.toLowerCase() === destination.toLowerCase()
    ) {
      toast.error("Origin and destination cannot be the same.")
      return
    }

    if (date && date < today) {
      toast.error("Journey date cannot be in the past.")
      return
    }

    const params = new URLSearchParams()

    if (origin) params.set("origin", origin)
    if (destination) params.set("destination", destination)
    if (date) params.set("date", date)

    params.set("passengers", String(passengers))
    params.set("class", selectedClass)

    router.replace(`/trains?${params.toString()}`)
  }

  // Filter schedules by route, date, train, passengers and class.
  const filteredSchedules = useMemo(() => {
    const query = search.trim().toLowerCase()

    return schedules.filter((schedule) => {
      const matchesSearch =
        !query ||
        schedule.trainName.toLowerCase().includes(query) ||
        schedule.trainNumber.toLowerCase().includes(query)

      const matchesOrigin =
        !origin || schedule.origin.toLowerCase() === origin.toLowerCase()

      const matchesDestination =
        !destination ||
        schedule.destination.toLowerCase() === destination.toLowerCase()

      const matchesDate = !date || schedule.journeyDate === date

      const matchingClasses = schedule.classes.filter((item) => {
        const enoughSeats =
          item.isAvailable && item.availableSeats >= passengers

        const correctClass =
          selectedClass === "any" ||
          normalizeClass(item.name) === normalizeClass(selectedClass)

        return enoughSeats && correctClass
      })

      return (
        matchesSearch &&
        matchesOrigin &&
        matchesDestination &&
        matchesDate &&
        matchingClasses.length > 0
      )
    })
  }, [schedules, search, origin, destination, date, passengers, selectedClass])

  // Clear all filters.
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
      {/* Page heading */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Find Your Train</h1>

        <p className="text-muted-foreground">
          Explore upcoming journeys and find the right train for your trip.
        </p>
      </div>

      {/* Filter section */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* Origin */}
              <div>
                <label className="mb-2 block text-sm font-medium">From</label>

                <select
                  value={origin}
                  onChange={(event) => setOrigin(event.target.value)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="">All origins</option>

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
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="">All destinations</option>

                  {stations.map((station) => (
                    <option key={station} value={station}>
                      {station}
                    </option>
                  ))}
                </select>
              </div>

              {/* Journey date */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Journey date
                </label>

                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    ref={dateInputRef}
                    type="date"
                    value={date}
                    min={today}
                    onChange={(event) => setDate(event.target.value)}
                    onClick={() => {
                      if (
                        typeof dateInputRef.current?.showPicker === "function"
                      ) {
                        dateInputRef.current.showPicker()
                      }
                    }}
                    className="h-11 w-full cursor-pointer rounded-lg border border-input bg-background pr-3 pl-9 text-sm"
                  />
                </div>
              </div>

              {/* Passenger count */}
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

            {/* Filter buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:w-auto"
              >
                <Search size={17} />
                Apply filters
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

      {/* Available journeys heading and train search */}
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

      {/* Schedule list */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredSchedules.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <TrainFront className="h-12 w-12 text-muted-foreground" />

            <h2 className="font-semibold">No available schedules found</h2>

            <p className="text-sm text-muted-foreground">
              No journeys match your current filters. Try another route, date,
              passenger count or class.
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 text-sm font-semibold text-emerald-600 hover:underline"
              >
                Clear filters
              </button>
            )}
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
