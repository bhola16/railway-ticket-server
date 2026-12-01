"use client"

import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  ShieldCheck,
  CreditCard,
  TicketCheck,
  CheckCircle2,
  TrainFront,
} from "lucide-react"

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

const stations = [
  "Dhaka",
  "Chattogram",
  "Khulna",
  "Rajshahi",
  "Sylhet",
  "Rangpur",
]

export function HeroSection() {
  return (
    <main>
      {/* Hero Section */}
      <section className="relative flex min-h-[680px] items-center justify-center overflow-hidden px-4 py-20 sm:px-6 lg:min-h-[740px]">
        {/* Background Image */}
        <Image
          src="/images/Hero.png"
          alt="Scenic railway journey through green landscapes"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Background Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />

        {/* Hero Content */}
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          {/* Heading */}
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
                    className="h-12 w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-emerald-600"
                  >
                    <option value="" disabled>
                      Select origin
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
                    className="h-12 w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-emerald-600"
                  >
                    <option value="" disabled>
                      Select destination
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
                    className="h-12 w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-emerald-600"
                  />
                </div>

                {/* Passengers */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-muted-foreground">
                    Passengers
                  </label>

                  <select
                    name="passengers"
                    defaultValue="1"
                    className="h-12 w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-emerald-600"
                  >
                    {[1, 2, 3, 4].map((number) => (
                      <option key={number} value={number}>
                        {number} {number === 1 ? "Person" : "People"}
                      </option>
                    ))}
                  </select>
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
                    <option value="any">Any class</option>
                    <option value="shovon">Shovon</option>
                    <option value="shovon-chair">Shovon Chair</option>
                    <option value="snigdha">Snigdha</option>
                    <option value="ac">AC</option>
                  </select>
                </div>

                {/* Search Button */}
                <button
                  type="submit"
                  className="flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition-all hover:bg-emerald-700 hover:shadow-lg"
                >
                  Search trains
                  <ArrowRight size={17} />
                </button>
              </div>
            </form>
          </div>

          {/* Popular Routes Link */}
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
