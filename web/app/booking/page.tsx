"use client"

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  Minus,
  Plus,
  TrainFront,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { Card, CardContent } from "@/components/ui/card"

interface ScheduleClass {
  name: string
  fare: {
    amountMinor: number
    currency: "BDT"
  }
  capacity: number
  bookedCount: number
  availableSeats?: number
  isAvailable?: boolean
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

interface Booking {
  _id: string
  passengerName: string
  passengerEmail: string
  scheduleId: string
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
    unitAmountMinor: number
    totalAmountMinor: number
    currency: "BDT"
  }
  bookingStatus: "PENDING_PAYMENT" | "CONFIRMED" | "CANCELLED" | "EXPIRED"
  paymentStatus: "PENDING" | "PAID" | "FAILED"
  expiresAt: string
}

function BookingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const trainId = searchParams.get("trainId") || ""
  const trainNumber = searchParams.get("trainNumber") || ""
  const origin = searchParams.get("origin") || ""
  const destination = searchParams.get("destination") || ""
  const journeyDate = searchParams.get("journeyDate") || ""

  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [selectedClass, setSelectedClass] = useState("")
  const [passengers, setPassengers] = useState(1)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [booking, setBooking] = useState<Booking | null>(null)

  useEffect(() => {
    if (!origin || !destination || !journeyDate || !trainId) {
      setLoading(false)
      return
    }

    const controller = new AbortController()

    async function loadSchedule() {
      try {
        const params = new URLSearchParams({
          origin,
          destination,
          journeyDate,
        })

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/availability/search?${params}`,
          { signal: controller.signal }
        )

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load journey.")
        }

        const matchedSchedule = (result.data as Schedule[]).find(
          (item) =>
            String(item.trainId) === trainId ||
            (trainNumber && item.trainNumber === trainNumber)
        )

        if (!matchedSchedule) {
          throw new Error("No available schedule found for this journey.")
        }

        setSchedule(matchedSchedule)

        const firstAvailableClass = matchedSchedule.classes.find(
          (item) =>
            item.isAvailable !== false &&
            (item.availableSeats ?? item.capacity - item.bookedCount) > 0
        )

        if (firstAvailableClass) {
          setSelectedClass(firstAvailableClass.name)
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return

        toast.error(
          error instanceof Error ? error.message : "Something went wrong."
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadSchedule()

    return () => controller.abort()
  }, [trainId, trainNumber, origin, destination, journeyDate])

  const selectedClassData = schedule?.classes.find(
    (item) => item.name === selectedClass
  )

  const availableSeats = selectedClassData
    ? (selectedClassData.availableSeats ??
      selectedClassData.capacity - selectedClassData.bookedCount)
    : 0

  const totalFare = useMemo(
    () => (selectedClassData?.fare.amountMinor ?? 0) * passengers,
    [selectedClassData, passengers]
  )

  const formatTime = (time: string) => time.slice(0, 5)

  const formatMoney = (amountMinor: number) =>
    `৳${(amountMinor / 100).toFixed(2)}`

  const handleCreateBooking = async () => {
    if (!schedule || !selectedClassData) {
      toast.error("Please select a ticket class.")
      return
    }

    if (passengers > availableSeats) {
      toast.error("Not enough seats available. Please refresh and try again.")
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            scheduleId: schedule._id,
            className: selectedClass,
            seatCount: passengers,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        if (response.status === 401) {
          toast.error("Please sign in before booking your ticket.")
          router.push("/sign-in")
          return
        }

        throw new Error(result.message || "Failed to create booking.")
      }

      const createdBooking = result.data as Booking

      // toast.success("Your booking has been created successfully.")

      router.push(`/payment?bookingId=${createdBooking._id}`)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (!schedule) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <TrainFront className="mb-4 h-12 w-12 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Journey not available</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We couldn't find an available schedule for this train and journey.
        </p>
        <button
          onClick={() => router.push("/trains")}
          className="mt-6 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Back to trains
        </button>
      </main>
    )
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-6 px-4 py-10 md:px-6">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft size={17} />
        Back to trains
      </button>

      <div>
        <h1 className="text-3xl font-bold">
          {booking ? "Booking Summary" : "Book Your Ticket"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {booking
            ? "Your booking has been created. Complete payment to confirm your ticket."
            : "Select your ticket class and passenger quantity."}
        </p>
      </div>

      {/* Journey Information */}
      <Card>
        <CardContent className="space-y-6 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              <TrainFront size={23} />
            </div>
            <div>
              <h2 className="text-lg font-bold">{schedule.trainName}</h2>
              <p className="text-sm text-muted-foreground">
                Train #{schedule.trainNumber}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div>
              <p className="text-2xl font-bold">
                {formatTime(schedule.departureTime)}
              </p>
              <p className="mt-1 font-semibold">{schedule.origin}</p>
              <p className="text-xs text-muted-foreground">Departure</p>
            </div>

            <div className="flex flex-col items-center gap-1 text-muted-foreground">
              <TrainFront className="h-5 w-5 text-emerald-600" />
              <div className="h-px w-16 border-t border-dashed border-emerald-500" />
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold">
                {formatTime(schedule.arrivalTime)}
              </p>
              <p className="mt-1 font-semibold">{schedule.destination}</p>
              <p className="text-xs text-muted-foreground">Arrival</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <CalendarDays size={16} />
              {schedule.journeyDate}
            </span>
            <span className="flex items-center gap-2">
              <Clock3 size={16} />
              Asia/Dhaka
            </span>
          </div>
        </CardContent>
      </Card>

      {booking ? (
        /* Booking Confirmation */
        <Card className="border-emerald-600/30">
          <CardContent className="space-y-5 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
              <div>
                <h2 className="text-lg font-bold">Booking created</h2>
                <p className="text-sm text-muted-foreground">
                  Your seats are temporarily reserved.
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-xl bg-muted/50 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Booking ID</span>
                <span className="font-semibold break-all">{booking._id}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Passenger</span>
                <span className="font-medium">{booking.passengerName}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Ticket class</span>
                <span className="font-medium">{booking.className}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Passengers</span>
                <span className="font-medium">{booking.seatCount}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Booking status</span>
                <span className="font-semibold text-amber-600">
                  {booking.bookingStatus.replaceAll("_", " ")}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment status</span>
                <span className="font-semibold">{booking.paymentStatus}</span>
              </div>

              <div className="flex justify-between border-t border-border pt-3">
                <span className="font-semibold">Total fare</span>
                <span className="text-lg font-bold text-emerald-600">
                  {formatMoney(booking.fare.totalAmountMinor)}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-amber-500/30 bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-950/20 dark:text-amber-300">
              Complete your payment within 15 minutes. Otherwise, your booking
              will expire and the reserved seats will be released.
              {booking.expiresAt && (
                <p className="mt-2 font-semibold">
                  Payment deadline:{" "}
                  {new Date(booking.expiresAt).toLocaleString("en-BD", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                toast.info("Payment integration will be available soon.")
              }
              className="h-12 w-full rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Proceed to Payment
            </button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Class Selection */}
          <Card>
            <CardContent className="space-y-4 p-5 sm:p-6">
              <div>
                <h2 className="text-lg font-bold">Choose your class</h2>
                <p className="text-sm text-muted-foreground">
                  Select an available ticket class.
                </p>
              </div>

              {schedule.classes.map((item) => {
                const seats =
                  item.availableSeats ?? item.capacity - item.bookedCount

                const available = item.isAvailable !== false && seats > 0
                const selected = selectedClass === item.name

                return (
                  <button
                    key={item.name}
                    type="button"
                    disabled={!available}
                    onClick={() => {
                      setSelectedClass(item.name)
                      setPassengers(1)
                    }}
                    className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30"
                        : "border-border hover:border-emerald-500/50"
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    <div className="flex items-center gap-3">
                      {selected ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <div className="h-5 w-5 rounded-full border border-border" />
                      )}

                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {available ? `${seats} seats available` : "Sold out"}
                        </p>
                      </div>
                    </div>

                    <p className="font-bold text-emerald-600">
                      {formatMoney(item.fare.amountMinor)}
                    </p>
                  </button>
                )
              })}
            </CardContent>
          </Card>

          {/* Passenger Quantity */}
          <Card>
            <CardContent className="flex items-center justify-between gap-4 p-5 sm:p-6">
              <div>
                <h2 className="font-bold">Passengers</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Maximum 100 passengers per booking.
                </p>
              </div>

              <div className="flex h-11 items-center gap-4 rounded-lg border border-border px-3">
                <button
                  type="button"
                  disabled={passengers <= 1}
                  onClick={() =>
                    setPassengers((value) => Math.max(1, value - 1))
                  }
                  aria-label="Decrease passengers"
                  className="text-muted-foreground hover:text-foreground disabled:opacity-40"
                >
                  <Minus size={17} />
                </button>

                <span className="min-w-5 text-center font-semibold">
                  {passengers}
                </span>

                <button
                  type="button"
                  disabled={passengers >= Math.min(100, availableSeats)}
                  onClick={() =>
                    setPassengers((value) =>
                      Math.min(100, availableSeats, value + 1)
                    )
                  }
                  aria-label="Increase passengers"
                  className="text-muted-foreground hover:text-foreground disabled:opacity-40"
                >
                  <Plus size={17} />
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Fare Summary */}
          <Card className="border-emerald-600/30">
            <CardContent className="space-y-4 p-5 sm:p-6">
              <h2 className="text-lg font-bold">Fare Summary</h2>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Ticket class</span>
                <span className="font-medium">
                  {selectedClass || "Not selected"}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Passengers</span>
                <span className="font-medium">{passengers}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Price per ticket</span>
                <span className="font-medium">
                  {formatMoney(selectedClassData?.fare.amountMinor ?? 0)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-dashed pt-4">
                <span className="font-semibold">Total fare</span>
                <span className="text-2xl font-bold text-emerald-600">
                  {formatMoney(totalFare)}
                </span>
              </div>

              <p className="text-xs text-muted-foreground">
                Your seats will be reserved for 15 minutes after booking.
              </p>

              <button
                type="button"
                disabled={
                  !selectedClassData ||
                  availableSeats < passengers ||
                  submitting
                }
                onClick={handleCreateBooking}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating booking...
                  </>
                ) : (
                  "Book Ticket"
                )}
              </button>
            </CardContent>
          </Card>
        </>
      )}
    </main>
  )
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  )
}
