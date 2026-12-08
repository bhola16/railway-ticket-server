"use client"

import { useCallback, useEffect, useState } from "react"
import { CalendarDays } from "lucide-react"
import { toast } from "sonner"

import ScheduleStats from "@/components/dashboard/admin/schedules/schedule-stats"
import SchedulesTable from "@/components/dashboard/admin/schedules/schedule-table"
import ScheduleDialogs from "@/components/dashboard/admin/schedules/schedule-dialogs"

import {
  deleteAdminSchedule,
  getAdminScheduleAvailability,
  getAdminScheduleBookings,
  getAdminSchedules,
  type AdminSchedule,
  type AdminScheduleAvailability,
  type AdminScheduleBooking,
} from "@/lib/admin/schedule/schedule-api"

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<AdminSchedule[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [search, setSearch] = useState("")
  const [journeyDate, setJourneyDate] = useState("")
  const [origin, setOrigin] = useState("")
  const [destination, setDestination] = useState("")

  // Selected schedule
  const [selectedSchedule, setSelectedSchedule] =
    useState<AdminSchedule | null>(null)

  // Availability
  const [availabilityOpen, setAvailabilityOpen] = useState(false)
  const [availability, setAvailability] =
    useState<AdminScheduleAvailability | null>(null)
  const [loadingAvailability, setLoadingAvailability] = useState(false)

  // Bookings
  const [bookingsOpen, setBookingsOpen] = useState(false)
  const [bookings, setBookings] = useState<AdminScheduleBooking[]>([])
  const [totalBookings, setTotalBookings] = useState(0)
  const [loadingBookings, setLoadingBookings] = useState(false)

  // Delete
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Fetch schedules
  const fetchData = useCallback(
    async (filters?: {
      search?: string
      journeyDate?: string
      origin?: string
      destination?: string
    }) => {
      try {
        setLoading(true)
        const data = await getAdminSchedules(filters)
        setSchedules(data)
      } catch (error) {
        console.error("Failed to fetch schedules:", error)
        toast.error(
          error instanceof Error ? error.message : "Failed to load schedules."
        )
      } finally {
        setLoading(false)
      }
    },
    []
  )

  // Initial load and automatic filtering
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData({ search, journeyDate, origin, destination })
    }, 400)

    return () => clearTimeout(timer)
  }, [search, journeyDate, origin, destination, fetchData])

  // Clear filters
  const clearFilters = () => {
    setSearch("")
    setJourneyDate("")
    setOrigin("")
    setDestination("")
  }

  // Statistics
  const totalCapacity = schedules.reduce(
    (total, schedule) =>
      total + schedule.classes.reduce((sum, item) => sum + item.capacity, 0),
    0
  )

  const totalBookedSeats = schedules.reduce(
    (total, schedule) =>
      total + schedule.classes.reduce((sum, item) => sum + item.bookedCount, 0),
    0
  )

  const totalAvailableSeats = Math.max(totalCapacity - totalBookedSeats, 0)

  // View availability
  const handleViewAvailability = async (schedule: AdminSchedule) => {
    setSelectedSchedule(schedule)
    setAvailability(null)
    setAvailabilityOpen(true)
    setLoadingAvailability(true)

    try {
      const data = await getAdminScheduleAvailability(schedule._id)
      setAvailability(data)
    } catch (error) {
      console.error("Failed to fetch availability:", error)
      toast.error("Failed to load schedule availability.")
    } finally {
      setLoadingAvailability(false)
    }
  }

  // View bookings
  const handleViewBookings = async (schedule: AdminSchedule) => {
    setSelectedSchedule(schedule)
    setBookings([])
    setTotalBookings(0)
    setBookingsOpen(true)
    setLoadingBookings(true)

    try {
      const data = await getAdminScheduleBookings(schedule._id)
      setBookings(data.bookings)
      setTotalBookings(data.totalBookings)
    } catch (error) {
      console.error("Failed to fetch bookings:", error)
      toast.error("Failed to load schedule bookings.")
    } finally {
      setLoadingBookings(false)
    }
  }

  // Open delete confirmation
  const handleDeleteSchedule = (schedule: AdminSchedule) => {
    setSelectedSchedule(schedule)
    setDeleteOpen(true)
  }

  // Confirm deletion
  const confirmDeleteSchedule = async () => {
    if (!selectedSchedule) return

    try {
      setDeleting(true)

      await deleteAdminSchedule(selectedSchedule._id)

      toast.success("Schedule deleted successfully.")
      setDeleteOpen(false)
      setSelectedSchedule(null)

      await fetchData({ search, journeyDate, origin, destination })
    } catch (error) {
      console.error("Failed to delete schedule:", error)
      toast.error(
        error instanceof Error ? error.message : "Failed to delete schedule."
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <CalendarDays className="size-6 text-primary" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Schedule Management
            </h1>
            <p className="text-sm text-muted-foreground">
              Monitor schedules, seat availability, and passenger bookings.
            </p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <ScheduleStats
        loading={loading}
        totalSchedules={schedules.length}
        totalCapacity={totalCapacity}
        totalBookedSeats={totalBookedSeats}
        totalAvailableSeats={totalAvailableSeats}
      />

      {/* Schedules Table */}
      <SchedulesTable
        schedules={schedules}
        loading={loading}
        search={search}
        journeyDate={journeyDate}
        origin={origin}
        destination={destination}
        onSearchChange={setSearch}
        onJourneyDateChange={setJourneyDate}
        onOriginChange={setOrigin}
        onDestinationChange={setDestination}
        onClearFilters={clearFilters}
        onViewAvailability={handleViewAvailability}
        onViewBookings={handleViewBookings}
        onDelete={handleDeleteSchedule}
      />

      {/* Dialogs */}
      <ScheduleDialogs
        availabilityOpen={availabilityOpen}
        bookingsOpen={bookingsOpen}
        deleteOpen={deleteOpen}
        selectedSchedule={selectedSchedule}
        availability={availability}
        bookings={bookings}
        totalBookings={totalBookings}
        loadingAvailability={loadingAvailability}
        loadingBookings={loadingBookings}
        deleting={deleting}
        onAvailabilityOpenChange={setAvailabilityOpen}
        onBookingsOpenChange={setBookingsOpen}
        onDeleteOpenChange={setDeleteOpen}
        onConfirmDelete={confirmDeleteSchedule}
      />
    </div>
  )
}
