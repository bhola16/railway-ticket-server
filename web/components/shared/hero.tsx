"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
  ArrowRight,
  ShieldCheck,
  CreditCard,
  TicketCheck,
  CheckCircle2,
  TrainFront,
  Minus,
  Plus,
} from "lucide-react"
import { toast } from "sonner"

import { getAllTrains } from "@/lib/train/train-api"

const benefits = [
  {
    icon: ShieldCheck,
    title: "Never overbooked",
    description:
      "Your seat is reserved securely. No two passengers can book the same seat.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    description: "Make payments conveniently through trusted payment methods.",
  },
  {
    icon: TicketCheck,
    title: "Paperless tickets",
    description:
      "Access your booking and ticket information anytime from your account.",
  },
]

const classes = [
  { value: "any", label: "Any class" },
  { value: "shovon", label: "Shovon" },
  { value: "shovon-chair", label: "Shovon Chair" },
  { value: "snigdha", label: "Snigdha" },
  { value: "ac", label: "AC" },
]

interface TrainStation {
  origin: string
  destination: string
}

export function HeroSection() {
  const [trains, setTrains] = useState<TrainStation[]>([])
  const [passengers, setPassengers] = useState(1)
  const [stationsLoading, setStationsLoading] = useState(true)

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date())

  const stations = useMemo(() => {
    const uniqueStations = new Set<string>()

    trains.forEach((train) => {
      if (train.origin) uniqueStations.add(train.origin)
      if (train.destination) uniqueStations.add(train.destination)
    })

    return Array.from(uniqueStations).sort((a, b) => a.localeCompare(b))
  }, [trains])

  useEffect(() => {
    const loadTrains = async () => {
      try {
        const result = await getAllTrains()
        setTrains(result.data || [])
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load train stations."
        )
      } finally {
        setStationsLoading(false)
      }
    }

    loadTrains()
  }, [])

  return (
    <main>
      <section className="relative flex min-h-[680px] items-center justify-center overflow-hidden px-4 py-20 sm:px-6 lg:min-h-[740px]">
        <Image
          src="/images/Hero.png"
          alt="Scenic railway journey through green landscapes"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Your journey starts here
            </div>

            <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
              Book your Bangladesh
              <span className="block text-emerald-400">
                train tickets easily.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-gray-200 sm:text-lg">
              Discover routes, compare train schedules, and book your seats
              online. A simpler, smarter way to travel by train.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-sm text-gray-200">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
                Easy booking
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
                Secure payments
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
                Instant confirmation
              </span>
            </div>
          </div>

          {/* Booking Form */}
          <div className="mx-auto max-w-5xl rounded-2xl border border-white/20 bg-background p-4 shadow-2xl sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex items-center gap-3 text-sm font-semibold text-foreground">
                <span className="rounded-lg bg-emerald-600 p-2 text-white">
                  <TrainFront size={20} />
                </span>
                Book your journey
              </div>

              <span className="text-xs text-muted-foreground">
                Find your train and reserve your seat
              </span>
            </div>

            <form action="/trains" method="GET">
              <input type="hidden" name="passengers" value={passengers} />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_0.8fr_0.9fr_auto] lg:items-end">
                {/* Origin */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-muted-foreground">
                    From
                  </label>

                  <select
                    name="origin"
                    required
                    defaultValue=""
                    disabled={stationsLoading || stations.length === 0}
                    className="h-12 w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-emerald-600 disabled:opacity-60"
                  >
                    <option value="" disabled>
                      {stationsLoading
                        ? "Loading stations..."
                        : "Select origin"}
                    </option>

                    {stations.map((station) => (
                      <option key={station} value={station}>
                        {station}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Destination */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-muted-foreground">
                    To
                  </label>

                  <select
                    name="destination"
                    required
                    defaultValue=""
                    disabled={stationsLoading || stations.length === 0}
                    className="h-12 w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-emerald-600 disabled:opacity-60"
                  >
                    <option value="" disabled>
                      {stationsLoading
                        ? "Loading stations..."
                        : "Select destination"}
                    </option>

                    {stations.map((station) => (
                      <option key={station} value={station}>
                        {station}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Journey Date */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-muted-foreground">
                    Journey date
                  </label>

                  <input
                    type="date"
                    name="date"
                    required
                    min={today}
                    onClick={(event) => event.currentTarget.showPicker()}
                    className="h-12 w-full cursor-pointer rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-emerald-600"
                  />
                </div>

                {/* Passenger Counter */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-muted-foreground">
                    Passengers
                  </label>

                  <div className="flex h-12 items-center justify-between rounded-lg border border-border bg-background px-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPassengers((count) => Math.max(1, count - 1))
                      }
                      disabled={passengers <= 1}
                      aria-label="Decrease passengers"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-foreground transition hover:bg-muted disabled:opacity-40"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-8 text-center text-sm font-semibold text-foreground">
                      {passengers}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setPassengers((count) => Math.min(100, count + 1))
                      }
                      disabled={passengers >= 100}
                      aria-label="Increase passengers"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-foreground transition hover:bg-muted disabled:opacity-40"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                {/* Class */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-muted-foreground">
                    Class
                  </label>

                  <select
                    name="class"
                    defaultValue="any"
                    className="h-12 w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-emerald-600"
                  >
                    {classes.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search */}
                <button
                  type="submit"
                  disabled={stationsLoading || stations.length === 0}
                  className="flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Search trains
                  <ArrowRight size={17} />
                </button>
              </div>
            </form>
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/routes"
              className="inline-flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-emerald-400"
            >
              Explore popular routes
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="bg-emerald-950 px-4 py-16 text-white sm:px-6 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="max-w-xl text-3xl leading-tight font-bold sm:text-4xl">
              Built so the seat you pay for is the seat you get.
            </h2>

            <p className="text-sm text-emerald-100/70">
              Three promises behind every booking.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon

              return (
                <div
                  key={benefit.title}
                  className={
                    index !== 2
                      ? "md:border-r md:border-emerald-700 md:pr-8"
                      : ""
                  }
                >
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-white text-emerald-800">
                    <Icon size={26} />
                  </div>

                  <h3 className="mb-3 text-lg font-semibold">
                    {benefit.title}
                  </h3>

                  <p className="max-w-sm text-sm leading-6 text-emerald-100/70">
                    {benefit.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}
