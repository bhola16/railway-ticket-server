"use client"

import type { ElementType } from "react"

import {
  AlertCircle,
  Armchair,
  CalendarDays,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Ticket,
  TrainFront,
  Trash2,
  Users,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import type {
  AdminSchedule,
  AdminScheduleAvailability,
  AdminScheduleBooking,
} from "@/lib/admin/schedule/schedule-api"

interface ScheduleDialogsProps {
  availabilityOpen: boolean
  bookingsOpen: boolean
  deleteOpen: boolean
  selectedSchedule: AdminSchedule | null
  availability: AdminScheduleAvailability | null
  bookings: AdminScheduleBooking[]
  totalBookings: number
  loadingAvailability: boolean
  loadingBookings: boolean
  deleting: boolean
  onAvailabilityOpenChange: (open: boolean) => void
  onBookingsOpenChange: (open: boolean) => void
  onDeleteOpenChange: (open: boolean) => void
  onConfirmDelete: () => void
}

const formatCurrency = (amountMinor: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(amountMinor / 100)

const formatDate = (date: string) => {
  if (!date) return "—"

  return new Date(date).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

const formatStatus = (status: string) =>
  status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())

function getStatusClass(status: string) {
  const value = status.toUpperCase()

  if (["CONFIRMED", "SUCCEEDED", "PAID", "SUCCESS"].includes(value)) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
  }

  if (["PENDING", "PENDING_PAYMENT", "PROCESSING"].includes(value)) {
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
  }

  if (["FAILED", "CANCELLED", "EXPIRED", "REFUNDED"].includes(value)) {
    return "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
  }

  return "border-border bg-muted text-muted-foreground"
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: ElementType
  label: string
  value: string | number
  description: string
}) {
  return (
    <div className="min-w-0 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>

        <div className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
          <Icon className="size-4" />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight break-words tabular-nums">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  )
}

function TrainInformation({
  trainName,
  trainNumber,
  origin,
  destination,
  journeyDate,
  departureTime,
  arrivalTime,
}: {
  trainName: string
  trainNumber: string
  origin: string
  destination: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
}) {
  return (
    <div className="rounded-xl border bg-muted/20 p-4 sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <TrainFront className="size-5" />
        </div>

        <div className="min-w-0">
          <h3 className="truncate font-semibold">{trainName}</h3>
          <p className="text-sm text-muted-foreground">
            Train No. {trainNumber}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 border-t pt-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex min-w-0 items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />

          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Route</p>
            <p className="text-sm font-medium break-words">
              {origin} → {destination}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" />

          <div>
            <p className="text-xs text-muted-foreground">Journey Date</p>
            <p className="text-sm font-medium">{formatDate(journeyDate)}</p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Clock className="mt-0.5 size-4 shrink-0 text-primary" />

          <div>
            <p className="text-xs text-muted-foreground">Journey Time</p>
            <p className="text-sm font-medium whitespace-nowrap">
              {departureTime} – {arrivalTime}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ScheduleDialogs({
  availabilityOpen,
  bookingsOpen,
  deleteOpen,
  selectedSchedule,
  availability,
  bookings,
  totalBookings,
  loadingAvailability,
  loadingBookings,
  deleting,
  onAvailabilityOpenChange,
  onBookingsOpenChange,
  onDeleteOpenChange,
  onConfirmDelete,
}: ScheduleDialogsProps) {
  const totalSeats = bookings.reduce(
    (total, booking) => total + booking.seatCount,
    0
  )

  const totalBookingAmount = bookings.reduce(
    (total, booking) => total + (booking.fare?.totalAmountMinor ?? 0),
    0
  )

  const totalOccupancy =
    availability && availability.totalCapacity > 0
      ? Math.min(
          (availability.totalBookedSeats / availability.totalCapacity) * 100,
          100
        )
      : 0

  return (
    <>
      {/* Availability Dialog */}
      <Dialog open={availabilityOpen} onOpenChange={onAvailabilityOpenChange}>
        <DialogContent className="flex h-[calc(100dvh-1rem)] max-h-[900px] w-[calc(100vw-1rem)] flex-col gap-0 overflow-hidden p-0 sm:h-[calc(100dvh-3rem)] sm:w-[calc(100vw-3rem)] sm:max-w-5xl">
          <DialogHeader className="shrink-0 border-b px-4 py-4 pr-12 sm:px-6">
            <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <TrainFront className="size-5 shrink-0 text-primary" />
              Schedule Availability
            </DialogTitle>

            <DialogDescription>
              Monitor seat capacity, occupancy, and class-wise availability.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            {loadingAvailability ? (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                <Loader2 className="size-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Loading availability information...
                </p>
              </div>
            ) : availability ? (
              <div className="space-y-6">
                <TrainInformation
                  trainName={availability.trainName}
                  trainNumber={availability.trainNumber}
                  origin={availability.origin}
                  destination={availability.destination}
                  journeyDate={availability.journeyDate}
                  departureTime={availability.departureTime}
                  arrivalTime={availability.arrivalTime}
                />

                <section className="space-y-3">
                  <h3 className="text-sm font-semibold">Seat Summary</h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <SummaryCard
                      icon={Armchair}
                      label="Total Capacity"
                      value={availability.totalCapacity.toLocaleString()}
                      description="Total seats"
                    />

                    <SummaryCard
                      icon={Ticket}
                      label="Booked Seats"
                      value={availability.totalBookedSeats.toLocaleString()}
                      description="Already reserved"
                    />

                    <SummaryCard
                      icon={Users}
                      label="Available Seats"
                      value={availability.totalAvailableSeats.toLocaleString()}
                      description="Remaining seats"
                    />
                  </div>
                </section>

                <section className="rounded-xl border bg-card p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">
                        Overall Seat Occupancy
                      </h3>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Percentage of total seats already booked
                      </p>
                    </div>

                    <span className="text-xl font-bold tabular-nums">
                      {Math.round(totalOccupancy)}%
                    </span>
                  </div>

                  <div
                    className="mt-4 h-3 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-label="Overall seat occupancy"
                    aria-valuenow={Math.round(totalOccupancy)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${totalOccupancy}%` }}
                    />
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="text-sm font-semibold">
                    Class-wise Availability
                  </h3>

                  {availability.classes.length === 0 ? (
                    <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                      No class information available.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {availability.classes.map((item) => {
                        const occupancy =
                          item.capacity > 0
                            ? Math.min(
                                (item.bookedCount / item.capacity) * 100,
                                100
                              )
                            : 0

                        const soldOut = item.availableSeats <= 0

                        return (
                          <div
                            key={item.name}
                            className="min-w-0 rounded-xl border bg-card p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h4 className="font-semibold">{item.name}</h4>

                                <p className="mt-1 text-sm text-muted-foreground">
                                  {formatCurrency(item.fare?.amountMinor ?? 0)}{" "}
                                  <span className="text-xs">/ seat</span>
                                </p>
                              </div>

                              <Badge
                                variant="outline"
                                className={
                                  soldOut
                                    ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                                    : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                                }
                              >
                                {soldOut
                                  ? "Sold Out"
                                  : `${item.availableSeats} Available`}
                              </Badge>
                            </div>

                            <div className="mt-4 grid grid-cols-3 divide-x rounded-lg bg-muted/40 py-3 text-center">
                              <div className="px-1">
                                <p className="text-lg font-semibold">
                                  {item.capacity}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  Capacity
                                </p>
                              </div>

                              <div className="px-1">
                                <p className="text-lg font-semibold text-amber-600 dark:text-amber-400">
                                  {item.bookedCount}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  Booked
                                </p>
                              </div>

                              <div className="px-1">
                                <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                                  {item.availableSeats}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  Available
                                </p>
                              </div>
                            </div>

                            <div className="mt-4">
                              <div className="mb-2 flex justify-between text-xs">
                                <span className="text-muted-foreground">
                                  Seat occupancy
                                </span>

                                <span className="font-medium">
                                  {Math.round(occupancy)}%
                                </span>
                              </div>

                              <div className="h-2 overflow-hidden rounded-full bg-muted">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    soldOut ? "bg-destructive" : "bg-primary"
                                  }`}
                                  style={{ width: `${occupancy}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>
              </div>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
                <AlertCircle className="size-10 text-muted-foreground/50" />

                <div>
                  <p className="font-medium">Availability not found</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Unable to retrieve seat availability for this schedule.
                  </p>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Bookings Dialog */}
      <Dialog open={bookingsOpen} onOpenChange={onBookingsOpenChange}>
        <DialogContent className="flex h-[calc(100dvh-1rem)] max-h-[900px] w-[calc(100vw-1rem)] flex-col gap-0 overflow-hidden p-0 sm:h-[calc(100dvh-3rem)] sm:w-[calc(100vw-3rem)] sm:max-w-7xl">
          <DialogHeader className="shrink-0 border-b px-4 py-4 pr-12 sm:px-6">
            <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Ticket className="size-5 shrink-0 text-primary" />
              Schedule Bookings
            </DialogTitle>

            <DialogDescription>
              Passenger reservations and payment information for this schedule.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            {loadingBookings ? (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                <Loader2 className="size-8 animate-spin text-primary" />

                <p className="text-sm text-muted-foreground">
                  Loading booking records...
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {selectedSchedule && (
                  <TrainInformation
                    trainName={selectedSchedule.trainName}
                    trainNumber={selectedSchedule.trainNumber}
                    origin={selectedSchedule.origin}
                    destination={selectedSchedule.destination}
                    journeyDate={selectedSchedule.journeyDate}
                    departureTime={selectedSchedule.departureTime}
                    arrivalTime={selectedSchedule.arrivalTime}
                  />
                )}

                <section className="space-y-3">
                  <h3 className="text-sm font-semibold">Booking Summary</h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <SummaryCard
                      icon={Ticket}
                      label="Total Bookings"
                      value={totalBookings.toLocaleString()}
                      description="Booking records"
                    />

                    <SummaryCard
                      icon={Users}
                      label="Total Seats"
                      value={totalSeats.toLocaleString()}
                      description="Seats across fetched bookings"
                    />

                    <SummaryCard
                      icon={CreditCard}
                      label="Booking Amount"
                      value={formatCurrency(totalBookingAmount)}
                      description="Sum of fetched booking amounts"
                    />
                  </div>
                </section>

                <section className="space-y-3">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-sm font-semibold">
                        Passenger Records
                      </h3>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Booking details and payment statuses.
                      </p>
                    </div>

                    <Badge variant="secondary" className="w-fit">
                      {bookings.length} Records
                    </Badge>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-12 text-center">
                      <div className="rounded-full bg-muted p-4">
                        <Ticket className="size-7 text-muted-foreground" />
                      </div>

                      <p className="mt-4 font-semibold">No bookings yet</p>

                      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                        No passenger bookings have been recorded for this
                        schedule.
                      </p>
                    </div>
                  ) : (
                    <div className="w-full max-w-full overflow-x-auto rounded-xl border">
                      <Table className="min-w-[1100px]">
                        <TableHeader className="bg-muted/50">
                          <TableRow>
                            <TableHead className="whitespace-nowrap">
                              Booking Reference
                            </TableHead>

                            <TableHead>Passenger</TableHead>

                            <TableHead>Class</TableHead>

                            <TableHead>Seats</TableHead>

                            <TableHead>Amount</TableHead>

                            <TableHead>Booked On</TableHead>

                            <TableHead>Booking Status</TableHead>

                            <TableHead>Payment Status</TableHead>
                          </TableRow>
                        </TableHeader>

                        <TableBody>
                          {bookings.map((booking) => (
                            <TableRow key={booking._id}>
                              <TableCell className="font-semibold whitespace-nowrap">
                                {booking.bookingReference}
                              </TableCell>

                              <TableCell className="min-w-48">
                                <p className="font-medium">
                                  {booking.passengerName}
                                </p>

                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {booking.passengerEmail}
                                </p>
                              </TableCell>

                              <TableCell className="whitespace-nowrap">
                                {booking.className}
                              </TableCell>

                              <TableCell>
                                <div className="flex items-center gap-1.5">
                                  <Armchair className="size-4 shrink-0 text-muted-foreground" />
                                  {booking.seatCount}
                                </div>
                              </TableCell>

                              <TableCell className="font-medium whitespace-nowrap">
                                {formatCurrency(
                                  booking.fare?.totalAmountMinor ?? 0
                                )}
                              </TableCell>

                              <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                                {formatDate(booking.createdAt)}
                              </TableCell>

                              <TableCell className="whitespace-nowrap">
                                <Badge
                                  variant="outline"
                                  className={getStatusClass(
                                    booking.bookingStatus
                                  )}
                                >
                                  {formatStatus(booking.bookingStatus)}
                                </Badge>
                              </TableCell>

                              <TableCell className="whitespace-nowrap">
                                <Badge
                                  variant="outline"
                                  className={getStatusClass(
                                    booking.paymentStatus
                                  )}
                                >
                                  {formatStatus(booking.paymentStatus)}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}

                  {bookings.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Showing {bookings.length} of {totalBookings} bookings.
                    </p>
                  )}
                </section>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={onDeleteOpenChange}>
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md">
          <AlertDialogHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Trash2 className="size-5" />
            </div>

            <AlertDialogTitle>Delete Schedule?</AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to delete the schedule for{" "}
              <strong className="text-foreground">
                {selectedSchedule?.trainName}
              </strong>{" "}
              ({selectedSchedule?.trainNumber})? This action cannot be undone.
              Schedules with existing bookings cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>

            <AlertDialogAction
              onClick={onConfirmDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 size-4" />
              )}
              Delete Schedule
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
