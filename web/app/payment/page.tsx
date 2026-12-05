"use client"

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  TrainFront,
  UserRound,
  Wallet
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { toast } from "sonner"

import { Card, CardContent } from "@/components/ui/card"

interface Booking {
  _id: string
  bookingReference: string
  passengerName: string
  passengerEmail: string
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
  bookingStatus: string
  paymentStatus: string
  expiresAt: string
}

function PaymentContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const bookingId = searchParams.get("bookingId")

  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [phone, setPhone] = useState("")
  const [timeLeft, setTimeLeft] = useState("")
const [isPaying, setIsPaying] = useState(false)  

  useEffect(() => {
    if (!bookingId) {
      setLoading(false)
      return
    }

    const controller = new AbortController()

    async function loadBooking() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}`,
          {
            credentials: "include",
            signal: controller.signal,
          }
        )

        const result = await response.json()

        if (!response.ok || !result.success) {
          if (response.status === 401) {
            toast.error("Please sign in to view your booking.")
            router.push("/sign-in")
            return
          }

          throw new Error(result.message || "Failed to load booking.")
        }

        setBooking(result.data)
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

    loadBooking()

    return () => controller.abort()
  }, [bookingId, router])

  useEffect(() => {
    if (!booking?.expiresAt) return

    const updateCountdown = () => {
      const remaining = new Date(booking.expiresAt).getTime() - Date.now()

      if (remaining <= 0) {
        setTimeLeft("Expired")
        return
      }

      const minutes = Math.floor(remaining / 60000)
      const seconds = Math.floor((remaining % 60000) / 1000)

      setTimeLeft(
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
      )
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [booking?.expiresAt])

  const formatMoney = (amountMinor: number) =>
    `৳${(amountMinor / 100).toLocaleString("en-BD", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const isExpired = booking
    ? new Date(booking.expiresAt).getTime() <= Date.now()
    : false

  const canPay =
    booking?.bookingStatus === "PENDING_PAYMENT" &&
    booking.paymentStatus === "PENDING" &&
    !isExpired

  const normalizedPhone = phone.replace(/\D/g, "")
  const validPhone = /^01[3-9]\d{8}$/.test(normalizedPhone)

//   const handlePayNow = () => {
//     if (!validPhone) {
//       toast.error("Enter a valid 11-digit Bangladesh mobile number.")
//       return
//     }

//     toast.info("SSLCOMMERZ payment integration will be connected soon.")
//   }

const handlePayNow = async () => {
  if (!validPhone) {
    toast.error("Enter a valid 11-digit Bangladesh mobile number.")
    return
  }

  if (!booking) return

  try {
    setIsPaying(true)

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/payments/init`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          bookingId: booking._id,
          phone: normalizedPhone,
        }),
      }
    )

    const result = await response.json()

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to initiate payment.")
    }

    const gatewayUrl = result.data?.gatewayUrl

    if (!gatewayUrl) {
      throw new Error("SSLCOMMERZ payment URL was not returned.")
    }

    // Redirect to SSLCOMMERZ
    window.location.href = gatewayUrl
  } catch (error) {
    toast.error(
      error instanceof Error ? error.message : "Payment initialization failed."
    )
    setIsPaying(false)
  }
}


  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
          <p className="text-sm text-muted-foreground">
            Loading payment details...
          </p>
        </div>
      </div>
    )
  }

  if (!booking) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
          <CreditCard className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold">Booking not found</h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          We couldn't load your booking information. Please check your booking
          or try again.
        </p>
        <button
          onClick={() => router.push("/trains")}
          className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Explore trains
        </button>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/trains")}
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-emerald-600"
          >
            <ArrowLeft size={17} />
            Back to trains
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <LockKeyhole size={13} />
                Secure checkout
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Complete your payment
              </h1>

              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                Review your journey and confirm your booking.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-xl border border-border bg-background px-4 py-3 sm:self-auto">
              <Clock3 className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-xs text-muted-foreground">
                  Reservation expires in
                </p>
                <p className="font-mono text-lg font-bold tabular-nums">
                  {timeLeft || "--:--"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Layout */}
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Journey Card */}
            <Card className="overflow-hidden border-border shadow-sm">
              <div className="flex items-center justify-between border-b border-border bg-background px-5 py-4 sm:px-6">
                <div className="flex items-center gap-2">
                  <TrainFront className="h-5 w-5 text-emerald-600" />
                  <h2 className="font-bold">Journey details</h2>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  {booking.trainNumber}
                </span>
              </div>

              <CardContent className="p-5 sm:p-6">
                <h3 className="text-lg font-bold">{booking.trainName}</h3>

                <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div>
                    <p className="text-2xl font-bold tracking-tight sm:text-3xl">
                      {booking.departureTime.slice(0, 5)}
                    </p>
                    <p className="mt-1 font-semibold">{booking.origin}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Departure
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <span className="text-[10px] font-medium text-muted-foreground">
                      JOURNEY
                    </span>
                    <div className="relative flex w-16 items-center sm:w-24">
                      <div className="h-px w-full border-t-2 border-dashed border-emerald-400" />
                      <TrainFront className="absolute left-1/2 h-5 w-5 -translate-x-1/2 bg-background text-emerald-600" />
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold tracking-tight sm:text-3xl">
                      {booking.arrivalTime.slice(0, 5)}
                    </p>
                    <p className="mt-1 font-semibold">{booking.destination}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Arrival
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap gap-3 border-t border-border pt-5">
                  <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-sm">
                    <CalendarDays size={16} className="text-emerald-600" />
                    {booking.journeyDate}
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-sm">
                    <MapPin size={16} className="text-emerald-600" />
                    Asia/Dhaka
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Passenger Details */}
            <Card className="border-border shadow-sm">
              <CardContent className="p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400">
                    <UserRound size={20} />
                  </div>
                  <div>
                    <h2 className="font-bold">Passenger information</h2>
                    <p className="text-xs text-muted-foreground">
                      Booking holder details
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">
                      Passenger name
                    </p>
                    <p className="font-semibold">{booking.passengerName}</p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">
                      Email address
                    </p>
                    <p className="flex items-center gap-2 text-sm font-medium break-all">
                      <Mail
                        size={15}
                        className="shrink-0 text-muted-foreground"
                      />
                      {booking.passengerEmail}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">
                      Ticket class
                    </p>
                    <p className="font-semibold">{booking.className}</p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">
                      Number of passengers
                    </p>
                    <p className="font-semibold">{booking.seatCount}</p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">
                    Booking reference
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold tracking-wide break-all">
                    {booking.bookingReference}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Phone Number */}
            <Card className="border-border shadow-sm">
              <CardContent className="p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    <Phone size={20} />
                  </div>
                  <div>
                    <h2 className="font-bold">Payment contact number</h2>
                    <p className="text-xs text-muted-foreground">
                      Enter your Bangladesh mobile number
                    </p>
                  </div>
                </div>

                <label
                  htmlFor="payment-phone"
                  className="mb-2 block text-sm font-medium"
                >
                  Mobile number
                </label>

                <div className="flex h-12 overflow-hidden rounded-xl border border-input bg-background transition focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/20">
                  <div className="flex items-center gap-2 border-r border-border bg-muted/50 px-3 text-sm font-medium">
                    <span>🇧🇩</span>
                    +88
                  </div>

                  <input
                    id="payment-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={11}
                    placeholder="01XXXXXXXXX"
                    value={phone}
                    onChange={(event) =>
                      setPhone(
                        event.target.value.replace(/\D/g, "").slice(0, 11)
                      )
                    }
                    disabled={!canPay}
                    className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
                  />
                </div>

                <p className="mt-2 text-xs text-muted-foreground">
                  Example: 01712345678
                </p>

                {phone.length > 0 && !validPhone && (
                  <p className="mt-2 text-xs text-red-500">
                    Please enter a valid 11-digit Bangladesh mobile number.
                  </p>
                )}

                {validPhone && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-emerald-600">
                    <CheckCircle2 size={13} />
                    Valid mobile number
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Payment Summary */}
          <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
            <Card className="overflow-hidden border-emerald-600/20 shadow-sm">
              <div className="bg-emerald-600 px-5 py-5 text-white">
                <div className="flex items-center gap-2 text-emerald-100">
                  <Wallet size={18} />
                  <span className="text-sm font-medium">Payment summary</span>
                </div>

                <p className="mt-3 text-sm text-emerald-100">
                  Total amount to pay
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight">
                  {formatMoney(booking.fare.totalAmountMinor)}
                </p>
                <p className="mt-1 text-xs text-emerald-100">
                  BDT · Bangladeshi Taka
                </p>
              </div>

              <CardContent className="space-y-5 p-5">
                <div className="space-y-3">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Price per ticket
                    </span>
                    <span className="font-medium">
                      {formatMoney(booking.fare.unitAmountMinor)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      Number of tickets
                    </span>
                    <span className="font-medium">× {booking.seatCount}</span>
                  </div>

                  <div className="flex justify-between gap-3 border-t border-dashed border-border pt-4">
                    <span className="font-semibold">Total</span>
                    <span className="text-lg font-bold text-emerald-600">
                      {formatMoney(booking.fare.totalAmountMinor)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl bg-muted/50 p-4 text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Booking</span>
                    <span className="font-semibold">
                      {booking.bookingStatus.replaceAll("_", " ")}
                    </span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Payment</span>
                    <span className="font-semibold">
                      {booking.paymentStatus}
                    </span>
                  </div>
                </div>

                {canPay ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/20 dark:text-amber-300">
                    <div className="flex items-center gap-2 font-semibold">
                      <Clock3 size={16} />
                      Complete payment in time
                    </div>
                    <p className="mt-2 text-xs leading-relaxed opacity-90">
                      Your seats are temporarily reserved. Complete payment
                      before the reservation expires.
                    </p>
                    <p className="mt-2 text-xs font-semibold">
                      Deadline:{" "}
                      {new Date(booking.expiresAt).toLocaleString("en-BD", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-950/20 dark:text-amber-300">
                    {isExpired
                      ? "Your booking has expired. Please create a new booking."
                      : `Payment is unavailable for this booking (${booking.bookingStatus}).`}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!canPay || !validPhone}
                  onClick={handlePayNow}
                  className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  Pay Now
                </button>

                <button
                  onClick={handlePayNow}
                  disabled={!canPay || !validPhone || isPaying}
                >
                  {isPaying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Redirecting...
                    </>
                  ) : (
                    <>
                      <CreditCard size={19} />
                      Pay Now
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
                  <ShieldCheck size={15} className="text-emerald-600" />
                  Secure payment powered by SSLCOMMERZ
                </div>
              </CardContent>
            </Card>

            {/* Trust Information */}
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  <LockKeyhole size={17} />
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    Safe and secure checkout
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Your payment will be processed through a secure payment
                    gateway. Your card details will not be stored by Railbondhu.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-10 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Railbondhu. Travel with confidence.
        </p>
      </div>
    </main>
  )
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  )
}
