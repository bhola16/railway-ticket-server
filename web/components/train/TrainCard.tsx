"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  TrainFront,
  Ticket,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"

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

interface TrainsCardProps {
  train: Train
}

const classLabels: Record<string, string> = {
  any: "Any class",
  shovon: "Shovon",
  shovonchair: "Shovon Chair",
  snigdha: "Snigdha",
  ac: "AC",
}

function normalizeClass(value: string) {
  return value.toLowerCase().replace(/[\s_-]/g, "")
}

function getClassLabel(value: string) {
  const normalized = normalizeClass(value)

  return (
    classLabels[normalized] ||
    value
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (character) => character.toUpperCase())
  )
}

function getJourneyDate(dateTime: string) {
  return dateTime.includes("T") ? dateTime.split("T")[0] : ""
}

function getJourneyTime(dateTime: string) {
  return dateTime.includes("T") ? dateTime.split("T")[1] : dateTime
}

export default function TrainsCard({ train }: TrainsCardProps) {
  const router = useRouter()

  const availableSeats = Math.max(0, train.capacity - train.confirmedCount)

  const trainClasses = train.classes ?? []

  const handleBooking = () => {
    const params = new URLSearchParams({
      trainId: train._id,
    })

    router.push(`/booking?${params.toString()}`)
  }

  return (
    <Card className="group overflow-hidden rounded-2xl border border-border/70 bg-card p-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-xl">
      {/* Image Section */}
      <div className="relative h-56 overflow-hidden bg-muted">
        <Image
          src={
            train.image ||
            `https://placehold.co/800x500?text=${encodeURIComponent(train.name)}`
          }
          alt={train.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/20" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <Badge className="border-0 bg-white/95 text-gray-900 shadow-md backdrop-blur">
            <TrainFront className="mr-1 h-3.5 w-3.5 text-emerald-600" />
            Train #{train.trainNumber}
          </Badge>

          <Badge
            className={`border-0 shadow-md ${
              availableSeats > 0
                ? "bg-emerald-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {availableSeats > 0 ? `${availableSeats} seats left` : "Sold out"}
          </Badge>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="mb-1 text-xs font-medium tracking-[0.2em] text-emerald-300 uppercase">
            Bangladesh Railway
          </p>

          <h2 className="text-2xl font-bold tracking-tight drop-shadow-md">
            {train.name}
          </h2>

          <div className="mt-2 flex items-center gap-2 text-sm text-white/85">
            <MapPin className="h-4 w-4 text-emerald-300" />
            <span>{train.origin}</span>
            <ArrowRight className="h-3.5 w-3.5" />
            <span>{train.destination}</span>
          </div>
        </div>
      </div>

      {/* Journey Details */}
      <div className="space-y-5 p-5">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div>
            <p className="text-2xl font-bold tracking-tight">
              {getJourneyTime(train.departureTime)}
            </p>
            <p className="mt-1 text-sm font-semibold">{train.origin}</p>
            <p className="text-xs text-muted-foreground">Departure</p>
          </div>

          <div className="flex flex-col items-center gap-1.5 px-1">
            <span className="text-[10px] font-medium text-muted-foreground">
              JOURNEY
            </span>
            <div className="relative flex w-16 items-center">
              <div className="h-px w-full border-t border-dashed border-emerald-500" />
              <TrainFront className="absolute left-1/2 h-5 w-5 -translate-x-1/2 bg-card text-emerald-600" />
            </div>
            <span className="text-[10px] text-muted-foreground">Express</span>
          </div>

          <div className="text-right">
            <p className="text-2xl font-bold tracking-tight">
              {getJourneyTime(train.arrivalTime)}
            </p>
            <p className="mt-1 text-sm font-semibold">{train.destination}</p>
            <p className="text-xs text-muted-foreground">Arrival</p>
          </div>
        </div>

        {/* Date */}
        <div className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2.5">
          <CalendarDays className="h-4 w-4 text-emerald-600" />
          <span className="text-sm font-medium">
            {getJourneyDate(train.departureTime) || "Date not specified"}
          </span>
          <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <Clock3 className="h-3.5 w-3.5" />
            Asia/Dhaka
          </span>
        </div>

        {/* Classes */}
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Available classes
          </p>

          {trainClasses.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {trainClasses.map((className) => (
                <Badge
                  key={className}
                  variant="outline"
                  className="rounded-full border-emerald-600/20 px-3 py-1 font-medium transition-colors group-hover:border-emerald-600/50"
                >
                  {getClassLabel(className)}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Class information unavailable
            </p>
          )}
        </div>

        {/* Fare Footer */}
        <div className="flex items-center justify-between border-t border-dashed pt-4">
          <div>
            <p className="text-xs text-muted-foreground">Starting fare</p>
            <p className="text-2xl font-bold text-emerald-600">
              ৳{(train.fare.amountMinor / 100).toFixed(2)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-muted-foreground">Seat availability</p>
            <p className="text-sm font-semibold">
              {availableSeats} / {train.capacity}
            </p>
          </div>
        </div>

        {/* Booking Button */}
        <button
          type="button"
          onClick={handleBooking}
          disabled={availableSeats <= 0}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Ticket className="h-4 w-4" />
          {availableSeats > 0 ? "Book Ticket" : "Sold Out"}
        </button>
      </div>
    </Card>
  )
}
