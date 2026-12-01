"use client"

import {
  ArrowRight,
  ChevronRight,
  Clock3,
  IdCard,
  Plane,
  TrainFront,
} from "lucide-react"
import Image from "next/image"
import { useState } from "react"

const tabs = [
  { name: "All", count: 6 },
  { name: "Chattogram", count: 2 },
  { name: "Cox's Bazar", count: 2 },
  { name: "Sylhet", count: 1 },
  { name: "Rajshahi", count: 1 },
]

const trains = [
  {
    time: "06:15",
    name: "Parjotak Express",
    destination: "Cox's Bazar",
    seats: "212 seats",
    status: "available",
  },
  {
    time: "06:40",
    name: "Parabat Express",
    destination: "Sylhet",
    seats: "88 seats",
    status: "available",
  },
  {
    time: "07:00",
    name: "Sonar Bangla Express",
    destination: "Chattogram",
    seats: "9 left",
    status: "limited",
  },
  {
    time: "14:45",
    name: "Silk City Express",
    destination: "Rajshahi",
    seats: "140 seats",
    status: "available",
  },
  {
    time: "16:30",
    name: "Subarna Express",
    destination: "Chattogram",
    seats: "Sold out",
    status: "sold",
  },
  {
    time: "22:30",
    name: "Cox's Bazar Express",
    destination: "Cox's Bazar",
    seats: "42 seats",
    status: "available",
  },
]

const tips = [
  {
    title: "Arrive 30 minutes early",
    description: "Leave time for traffic and the entrance check.",
    icon: Clock3,
  },
  {
    title: "Bring ID for every passenger",
    description:
      "Names on the ticket are matched to an NID, passport or birth certificate.",
    icon: IdCard,
  },
  {
    title: "Find your coach",
    description:
      "Your ticket shows the coach letter (KA, KHA, GA) and seat. Coach plates are on each carriage.",
    icon: TrainFront,
  },
  {
    title: "Boarding at the Airport?",
    description:
      "Many trains also stop at Dhaka Airport (Biman Bandar). Your ticket names your boarding station.",
    icon: Plane,
  },
]

export default function KamalapurPage() {
  const [activeTab, setActiveTab] = useState("All")
  const [showAll, setShowAll] = useState(false)

  const filteredTrains =
    activeTab === "All"
      ? trains
      : trains.filter((train) => train.destination === activeTab)

  const visibleTrains = showAll ? filteredTrains : filteredTrains.slice(0, 6)

  return (
    <main className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <section className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 md:px-8 lg:px-12 lg:py-12 xl:px-14">
        {/* Header */}
        <header className="mb-8 grid grid-cols-1 gap-4 sm:mb-10 md:grid-cols-[1.2fr_0.8fr] md:items-start">
          <h1 className="text-3xl font-medium tracking-[-1.5px] sm:text-4xl md:text-[2.65rem] lg:text-5xl xl:text-[3.25rem]">
            Kamalapur, right now.
          </h1>

          <p className="max-w-[420px] text-sm leading-7 text-muted-foreground sm:text-base md:ml-auto lg:text-base xl:text-[17px]">
            Most intercity trains from Dhaka leave from Kamalapur Railway
            Station. See what is departing today, then pick your seat.
          </p>
        </header>

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 xl:gap-14">
          {/* Left: Station Image */}
          <div className="min-w-0">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-muted sm:aspect-[16/10] lg:aspect-[4/5] xl:aspect-[5/6]">
              <Image
                src="/images/Photo_Kamalapur.png"
                alt="Kamalapur Railway Station, Dhaka"
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 85vw, 45vw"
                className="object-cover object-center"
              />
            </div>

            <div className="mt-4 space-y-1.5">
              <h2 className="text-sm font-medium sm:text-base lg:text-base">
                Kamalapur Railway Station, Dhaka
              </h2>

              <p className="text-xs text-muted-foreground sm:text-sm">
                কমলাপুর রেলওয়ে স্টেশন
              </p>

              <p className="pt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Opened in 1969, designed by Daniel Dunham and Robert Boughley.
              </p>
            </div>
          </div>

          {/* Right: Train Departures */}
          <div id="timetable" className="min-w-0">
            {/* Timetable Header */}
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3 sm:mb-6">
              <div>
                <h2 className="text-base font-medium sm:text-lg">
                  Departures from Kamalapur
                </h2>

                <p className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  Wed, 18 Nov · updated 2 min ago
                </p>
              </div>

              <button
                onClick={() => setShowAll(!showAll)}
                className="flex shrink-0 items-center gap-1.5 pt-1 text-xs font-medium text-emerald-700 transition hover:text-emerald-600 sm:text-sm dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                {showAll ? "Show less" : "Full timetable"}
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Destination Tabs */}
            <div className="scrollbar-hide flex gap-5 overflow-x-auto border-b border-border sm:gap-6">
              {tabs.map((tab) => (
                <button
                  key={tab.name}
                  onClick={() => setActiveTab(tab.name)}
                  className={`relative shrink-0 pb-3 text-xs transition sm:text-sm ${
                    activeTab === tab.name
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.name}
                  <span className="ml-1.5">{tab.count}</span>

                  {activeTab === tab.name && (
                    <span className="absolute bottom-0 left-0 h-[2px] w-full bg-emerald-700 dark:bg-emerald-400" />
                  )}
                </button>
              ))}
            </div>

            {/* Train List */}
            <div>
              {visibleTrains.map((train) => (
                <div
                  key={train.name}
                  className={`group flex items-center gap-2 border-b border-border/70 px-1 py-4 transition hover:bg-muted/60 sm:gap-4 sm:py-5 ${
                    train.status === "sold" ? "opacity-55" : ""
                  }`}
                >
                  {/* Departure Time */}
                  <span className="w-[48px] shrink-0 text-sm font-medium tabular-nums sm:w-[55px] sm:text-base">
                    {train.time}
                  </span>

                  {/* Train Information */}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-medium sm:text-base">
                      {train.name}
                    </h3>

                    <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                      to {train.destination}
                    </p>
                  </div>

                  {/* Seat Availability */}
                  <div className="flex w-[88px] shrink-0 items-center gap-1.5 sm:w-[125px]">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        train.status === "available"
                          ? "bg-emerald-600 dark:bg-emerald-400"
                          : train.status === "limited"
                            ? "bg-amber-600 dark:bg-amber-400"
                            : "bg-gray-400 dark:bg-gray-500"
                      }`}
                    />

                    <span
                      className={`text-xs sm:text-sm ${
                        train.status === "limited"
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-muted-foreground"
                      }`}
                    >
                      {train.seats}
                    </span>
                  </div>

                  <ChevronRight
                    size={17}
                    className="shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-foreground"
                  />
                </div>
              ))}

              {filteredTrains.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No trains available.
                </p>
              )}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground/70 sm:text-sm">
              Sample schedule for layout. Times and seats come from the live
              trips API.
            </p>
          </div>
        </div>

        {/* Before You Board */}
        <section className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:mt-16 lg:grid-cols-5 lg:gap-6 xl:gap-8">
          {/* Section Heading */}
          <div className="border-t border-border pt-4">
            <h2 className="text-base font-medium sm:text-lg">
              Before you board
            </h2>
          </div>

          {/* Tips */}
          {tips.map((tip) => {
            const Icon = tip.icon

            return (
              <div key={tip.title} className="border-t border-border pt-4">
                <div className="mb-3 flex items-center gap-2 lg:hidden">
                  <Icon size={18} className="shrink-0 text-muted-foreground" />
                  <h3 className="text-sm font-medium sm:text-base">
                    {tip.title}
                  </h3>
                </div>

                <h3 className="hidden text-sm font-medium lg:block xl:text-base">
                  {tip.title}
                </h3>

                <p className="max-w-[280px] text-xs leading-6 text-muted-foreground sm:text-sm lg:mt-2 xl:text-sm">
                  {tip.description}
                </p>
              </div>
            )
          })}
        </section>
      </section>
    </main>
  )
}
