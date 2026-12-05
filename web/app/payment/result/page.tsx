"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock3,
  ArrowRight,
  Home,
  Ticket,
  RefreshCw,
  ShieldCheck,
} from "lucide-react"

type ResultStatus =
  | "succeeded"
  | "failed"
  | "cancelled"
  | "verification_failed"
  | "review_required"

type VerificationState = "checking" | "verified" | "failed"

const API_URL = process.env.NEXT_PUBLIC_API_URL

const resultConfig = {
  succeeded: {
    icon: CheckCircle2,
    title: "Payment Successful!",
    description:
      "Your payment has been verified successfully. Your train ticket is confirmed.",
    color: "text-green-600 dark:text-green-400",
    bg: "bg-green-100 dark:bg-green-950/40",
  },
  failed: {
    icon: XCircle,
    title: "Payment Failed",
    description: "Your payment could not be completed. Please try again.",
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-100 dark:bg-red-950/40",
  },
  cancelled: {
    icon: AlertTriangle,
    title: "Payment Cancelled",
    description:
      "You cancelled the payment process. Your booking has not been confirmed.",
    color: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-100 dark:bg-orange-950/40",
  },
  verification_failed: {
    icon: ShieldCheck,
    title: "Verification Failed",
    description:
      "We could not verify your payment or booking. Please contact support before attempting another payment.",
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-100 dark:bg-red-950/40",
  },
  review_required: {
    icon: Clock3,
    title: "Payment Under Review",
    description:
      "Your payment requires additional verification. Please wait while we review your transaction.",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-100 dark:bg-amber-950/40",
  },
}

function PaymentResultContent() {
  const searchParams = useSearchParams()

  const rawStatus = searchParams.get("status") || "verification_failed"
  const bookingId = searchParams.get("bookingId")

  const status = (
    rawStatus in resultConfig ? rawStatus : "verification_failed"
  ) as ResultStatus

  const [verification, setVerification] = useState<VerificationState>(
    status === "succeeded" ? "checking" : "failed"
  )

  // Verify successful payments using the authenticated backend.
  useEffect(() => {
    if (status !== "succeeded") return

    let cancelled = false

    const verifyBooking = async () => {
      try {
        if (!bookingId || !API_URL) {
          throw new Error("Booking information is missing.")
        }

        const response = await fetch(
          `${API_URL}/bookings/${encodeURIComponent(bookingId)}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        )

        if (!response.ok) {
          throw new Error("Booking verification failed.")
        }

        const result = await response.json()

        if (!result.success) {
          throw new Error(result.message || "Booking verification failed.")
        }

        const booking = result.data?.booking ?? result.data

        const isPaymentSuccessful =
          booking?.bookingStatus === "CONFIRMED" &&
          booking?.paymentStatus === "PAID"

        if (!isPaymentSuccessful) {
          throw new Error("Payment has not been confirmed.")
        }

        if (!cancelled) {
          setVerification("verified")
        }
      } catch (error) {
        console.error("Booking verification error:", error)

        if (!cancelled) {
          setVerification("failed")
        }
      }
    }

    verifyBooking()

    return () => {
      cancelled = true
    }
  }, [status, bookingId])

  // Do not show success before backend verification finishes.
  if (status === "succeeded" && verification === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <div className="text-center">
          <RefreshCw className="mx-auto h-9 w-9 animate-spin text-blue-600" />
          <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
            Verifying your booking...
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Please wait while we confirm your payment.
          </p>
        </div>
      </main>
    )
  }

  const finalStatus: ResultStatus =
    status === "succeeded" && verification !== "verified"
      ? "verification_failed"
      : status

  const result = resultConfig[finalStatus]
  const Icon = result.icon

  const isSuccess = finalStatus === "succeeded"
  const isReview = finalStatus === "review_required"

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto flex min-h-[75vh] max-w-2xl items-center justify-center">
        <div className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
          {/* Result Header */}
          <div className="px-6 pt-10 pb-8 text-center sm:px-10">
            <div
              className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full ${result.bg}`}
            >
              <Icon className={`h-12 w-12 ${result.color}`} />
            </div>

            <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
              {result.title}
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500 sm:text-base dark:text-slate-400">
              {result.description}
            </p>
          </div>

          {/* Booking Information */}
          {bookingId && (
            <div className="mx-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:mx-10 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950">
                  <Ticket className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Booking ID
                  </p>
                  <p className="text-sm font-semibold break-all">{bookingId}</p>
                </div>
              </div>

              {isSuccess && (
                <div className="mt-4 flex items-center gap-2 border-t border-slate-200 pt-4 text-sm font-medium text-green-600 dark:border-slate-800 dark:text-green-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Booking confirmed
                </div>
              )}
            </div>
          )}

          {/* Important Message */}
          <div className="px-6 py-6 sm:px-10">
            {isSuccess ? (
              <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300">
                Your ticket is confirmed. You can view your booking from your
                passenger dashboard.
              </div>
            ) : isReview ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                Avoid making another payment for this booking until the review
                is complete.
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                If money was deducted from your account, please contact our
                support team with your booking ID.
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard/passenger"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                My Bookings
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <Home className="h-4 w-4" />
                Back to Home
              </Link>
            </div>

            {!isSuccess && !isReview && (
              <p className="mt-5 text-center text-xs text-slate-400">
                Need help? Please contact Railbondhu support.
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-slate-200 px-6 py-4 text-center dark:border-slate-800">
            <p className="text-xs text-slate-400">
              Thank you for choosing Railbondhu.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
          <RefreshCw className="h-7 w-7 animate-spin text-blue-600" />
        </div>
      }
    >
      <PaymentResultContent />
    </Suspense>
  )
}
