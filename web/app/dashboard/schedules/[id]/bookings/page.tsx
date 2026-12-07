"use client"

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Loader2,
  TrainFront,
  Users,
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import {
  getScheduleBookingSummary,
  getScheduleBookings,
  type ScheduleBooking,
  type ScheduleWithBookingSummary,
} from "@/lib/schedule/schedule-api"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const formatCurrency = (amountMinor: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amountMinor / 100)

const formatDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number)

  if (year && month && day) {
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
      "en-BD",
      {
        timeZone: "UTC",
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    )
  }

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

const getBookingStatusVariant = (
  status: string
): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case "CONFIRMED":
      return "default"
    case "PENDING_PAYMENT":
      return "secondary"
    case "EXPIRED":
    case "CANCELLED":
      return "destructive"
    default:
      return "outline"
  }
}

const getPaymentStatusVariant = (
  status: string
): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case "PAID":
    case "SUCCEEDED":
      return "default"
    case "PENDING":
      return "secondary"
    case "FAILED":
    case "CANCELLED":
      return "destructive"
    default:
      return "outline"
  }
}

export default function ScheduleBookingsPage() {
  const params = useParams<{ id: string }>()
  const scheduleId = params.id

  
  const router = useRouter()
  const [schedule, setSchedule] = useState<ScheduleWithBookingSummary | null>(
    null
  )
  const [bookings, setBookings] = useState<ScheduleBooking[]>([])
  const [loading, setLoading] = useState(true)

  const loadBookings = useCallback(async () => {
    if (!scheduleId) return

    try {
      setLoading(true)

      const [summaryResponse, bookingsResponse] = await Promise.all([
        getScheduleBookingSummary(),
        getScheduleBookings(scheduleId),
      ])

      const currentSchedule = summaryResponse.data.find(
        (item) => item._id === scheduleId
      )

      if (!currentSchedule) {
        throw new Error("Schedule not found.")
      }

      setSchedule(currentSchedule)
      setBookings(bookingsResponse.data || [])
    } catch (error) {
      setSchedule(null)
      setBookings([])

      toast.error(
        error instanceof Error ? error.message : "Failed to load bookings."
      )
    } finally {
      setLoading(false)
    }
  }, [scheduleId])

  useEffect(() => {
    loadBookings()
  }, [loadBookings])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!schedule) {
    return (
      <div className="space-y-4">
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/operator/schedules")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Schedules
        </Button>
        <p className="text-muted-foreground">
          Schedule not found or you do not have permission to view it.
        </p>
      </div>
    )
  }

  const summary = schedule.bookingSummary

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          onClick={() => router.push("/dashboard/operator/schedules")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Schedules
        </Button>

        <h1 className="text-2xl font-bold tracking-tight">Schedule Bookings</h1>
        <p className="text-sm text-muted-foreground">
          Review passenger bookings for this schedule.
        </p>
      </div>

      {/* Schedule Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrainFront className="h-5 w-5" />
            {schedule.trainName} ({schedule.trainNumber})
          </CardTitle>
        </CardHeader>

        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-sm text-muted-foreground">Route</p>
            <p className="font-medium">
              {schedule.origin} → {schedule.destination}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Journey Date</p>
            <p className="flex items-center gap-2 font-medium">
              <CalendarDays className="h-4 w-4" />
              {formatDate(schedule.journeyDate)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Departure</p>
            <p className="flex items-center gap-2 font-medium">
              <Clock className="h-4 w-4" />
              {schedule.departureTime}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Arrival</p>
            <p className="flex items-center gap-2 font-medium">
              <Clock className="h-4 w-4" />
              {schedule.arrivalTime}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Booking Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <SummaryCard title="Total Bookings" value={summary.totalBookings} />
        <SummaryCard title="Confirmed" value={summary.confirmed} />
        <SummaryCard title="Pending" value={summary.pending} />
        <SummaryCard title="Expired" value={summary.expired} />
        <SummaryCard title="Cancelled" value={summary.cancelled} />
      </div>

      {/* Bookings Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Passenger Bookings ({bookings.length})
          </CardTitle>
        </CardHeader>

        <CardContent>
          {bookings.length === 0 ? (
            <div className="py-10 text-center">
              <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <p className="font-medium">No bookings yet</p>
              <p className="text-sm text-muted-foreground">
                Passenger bookings will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Passenger</TableHead>
                    <TableHead>Booking Reference</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Seats</TableHead>
                    <TableHead>Total Fare</TableHead>
                    <TableHead>Booking Status</TableHead>
                    <TableHead>Payment Status</TableHead>
                    <TableHead>Booked At</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow key={booking._id}>
                      <TableCell>
                        <div className="font-medium">
                          {booking.passengerName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {booking.passengerEmail}
                        </div>
                      </TableCell>

                      <TableCell className="font-mono text-xs">
                        {booking.bookingReference}
                      </TableCell>

                      <TableCell>{booking.className}</TableCell>
                      <TableCell>{booking.seatCount}</TableCell>

                      <TableCell className="font-medium">
                        {formatCurrency(booking.fare.totalAmountMinor)}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={getBookingStatusVariant(
                            booking.bookingStatus
                          )}
                        >
                          {booking.bookingStatus.replaceAll("_", " ")}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={getPaymentStatusVariant(
                            booking.paymentStatus
                          )}
                        >
                          {booking.paymentStatus.replaceAll("_", " ")}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                        {new Date(booking.createdAt).toLocaleString("en-BD")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}



function SummaryCard({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-2 text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  )
}
