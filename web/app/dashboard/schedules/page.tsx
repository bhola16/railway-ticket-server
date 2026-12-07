
"use client"

import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  Hourglass,
  Loader2,
  Pencil,
  Plus,
  Ticket,
  TrainFront,
  Trash2,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import {
  createSchedule,
  deleteSchedule,
  getScheduleBookingSummary,
  updateSchedule,
  type ScheduleClassInput,
  type ScheduleInput,
  type ScheduleWithBookingSummary,
} from "@/lib/schedule/schedule-api"
import { getAllTrains } from "@/lib/train/train-api"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

interface Train {
  _id: string
  name: string
  trainNumber: string
  origin: string
  destination: string
  capacity: number
  operatorEmail: string
}

interface ClassForm {
  name: string
  fare: string
  capacity: string
}

const emptyClass: ClassForm = {
  name: "",
  fare: "",
  capacity: "",
}

function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date())
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  return date.toLocaleDateString("en-BD", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

function formatTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number)

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return value

  const period = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12

  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`
}

function formatCurrency(amountMinor: number) {
  return `৳${(amountMinor / 100).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function OperatorSchedulesPage() {
  const router = useRouter()

  const { data: session, isPending: sessionLoading } =
    authClient.useSession()

  const operatorEmail = session?.user?.email?.toLowerCase()

  const [trains, setTrains] = useState<Train[]>([])
  const [schedules, setSchedules] = useState<ScheduleWithBookingSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] =
    useState<ScheduleWithBookingSummary | null>(null)
  const [deletingSchedule, setDeletingSchedule] =
    useState<ScheduleWithBookingSummary | null>(null)

  const [formData, setFormData] = useState({
    trainId: "",
    journeyDate: getToday(),
    departureTime: "",
    arrivalTime: "",
  })

  const [classes, setClasses] = useState<ClassForm[]>([{ ...emptyClass }])

  const loadData = useCallback(async () => {
    if (!operatorEmail) {
      setTrains([])
      setSchedules([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)

      const [trainResult, scheduleResult] = await Promise.all([
        getAllTrains(),
        getScheduleBookingSummary(),
      ])

      const operatorTrains: Train[] = (trainResult.data || []).filter(
        (train: Train) =>
          train.operatorEmail?.toLowerCase() === operatorEmail
      )

      setTrains(operatorTrains)
      setSchedules(scheduleResult.data || [])
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load schedules."
      )
    } finally {
      setLoading(false)
    }
  }, [operatorEmail])

  useEffect(() => {
    if (!sessionLoading) {
      loadData()
    }
  }, [sessionLoading, loadData])

  const selectedTrain = trains.find(
    (train) => train._id === formData.trainId
  )

  const totalCapacity = classes.reduce(
    (total, item) => total + (Number(item.capacity) || 0),
    0
  )

  const totalBookings = schedules.reduce(
    (total, schedule) => total + schedule.bookingSummary.totalBookings,
    0
  )

  const totalConfirmed = schedules.reduce(
    (total, schedule) => total + schedule.bookingSummary.confirmed,
    0
  )

  const totalPending = schedules.reduce(
    (total, schedule) => total + schedule.bookingSummary.pending,
    0
  )

  const openDialog = () => {
    setEditingSchedule(null)

    setFormData({
      trainId: trains[0]?._id || "",
      journeyDate: getToday(),
      departureTime: "",
      arrivalTime: "",
    })

    setClasses([{ ...emptyClass }])
    setDialogOpen(true)
  }

  const openEditDialog = (schedule: ScheduleWithBookingSummary) => {
    setEditingSchedule(schedule)

    setFormData({
      trainId: schedule.trainId,
      journeyDate: schedule.journeyDate,
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
    })

    setClasses(
      schedule.classes.map((item) => ({
        name: item.name,
        fare: (item.fare.amountMinor / 100).toString(),
        capacity: item.capacity.toString(),
      }))
    )

    setDialogOpen(true)
  }

  const updateClass = (
    index: number,
    field: keyof ClassForm,
    value: string
  ) => {
    setClasses((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    )
  }

  const addClass = () => {
    setClasses((previous) => [...previous, { ...emptyClass }])
  }

  const removeClass = (index: number) => {
    if (classes.length === 1) {
      toast.error("At least one seat class is required.")
      return
    }

    setClasses((previous) => previous.filter((_, i) => i !== index))
  }

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!selectedTrain) {
      toast.error("Please select a train.")
      return
    }

    if (formData.journeyDate < getToday()) {
      toast.error("Journey date cannot be in the past.")
      return
    }

    if (!formData.departureTime || !formData.arrivalTime) {
      toast.error("Please enter departure and arrival times.")
      return
    }

    if (
      classes.some(
        (item) =>
          !item.name.trim() ||
          item.fare === "" ||
          item.capacity === "" ||
          !Number.isFinite(Number(item.fare)) ||
          Number(item.fare) < 0 ||
          !Number.isInteger(Number(item.capacity)) ||
          Number(item.capacity) <= 0
      )
    ) {
      toast.error("Please enter valid information for every class.")
      return
    }

    const classNames = classes.map((item) => item.name.trim().toLowerCase())

    if (new Set(classNames).size !== classNames.length) {
      toast.error("Seat class names must be unique.")
      return
    }

    if (totalCapacity > selectedTrain.capacity) {
      toast.error(
        `Total class capacity cannot exceed ${selectedTrain.capacity} seats.`
      )
      return
    }

    if (editingSchedule) {
      for (const oldClass of editingSchedule.classes) {
        const updatedClass = classes.find(
          (item) =>
            item.name.trim().toLowerCase() ===
            oldClass.name.trim().toLowerCase()
        )

        if (
          updatedClass &&
          Number(updatedClass.capacity) < oldClass.bookedCount
        ) {
          toast.error(
            `${oldClass.name} already has ${oldClass.bookedCount} booked seats.`
          )
          return
        }
      }
    }

    const scheduleData: ScheduleInput = {
      ...formData,
      classes: classes.map(
        (item): ScheduleClassInput => ({
          name: item.name.trim(),
          fare: {
            amountMinor: Math.round(Number(item.fare) * 100),
            currency: "BDT",
          },
          capacity: Number(item.capacity),
        })
      ),
    }

    try {
      setSaving(true)

      if (editingSchedule) {
        await updateSchedule(editingSchedule._id, {
          journeyDate: scheduleData.journeyDate,
          departureTime: scheduleData.departureTime,
          arrivalTime: scheduleData.arrivalTime,
          classes: scheduleData.classes,
        })
        toast.success("Schedule updated successfully.")
      } else {
        await createSchedule(scheduleData)
        toast.success("Schedule created successfully.")
      }

      setDialogOpen(false)
      setEditingSchedule(null)

      await loadData()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : editingSchedule
            ? "Failed to update schedule."
            : "Failed to create schedule."
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSchedule = async () => {
    if (!deletingSchedule) return

    try {
      setSaving(true)
      await deleteSchedule(deletingSchedule._id)

      toast.success("Schedule deleted successfully.")
      setDeletingSchedule(null)

      await loadData()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete schedule."
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading || sessionLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Schedule Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your train schedules and passenger bookings.
          </p>
        </div>

        <Button onClick={openDialog} disabled={trains.length === 0}>
          <Plus className="mr-2 h-4 w-4" />
          Create Schedule
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <CalendarDays className="h-6 w-6 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Total Schedules</p>
              <p className="text-2xl font-bold">{schedules.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <TrainFront className="h-6 w-6 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">My Trains</p>
              <p className="text-2xl font-bold">{trains.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <Ticket className="h-6 w-6 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Total Bookings</p>
              <p className="text-2xl font-bold">{totalBookings}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            <div>
              <p className="text-sm text-muted-foreground">Confirmed</p>
              <p className="text-2xl font-bold">{totalConfirmed}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <Hourglass className="h-6 w-6 text-amber-600" />
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold">{totalPending}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Schedules</CardTitle>
          <p className="text-sm text-muted-foreground">
            Booking statistics and journey details for each schedule.
          </p>
        </CardHeader>

        <CardContent>
          {schedules.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <CalendarDays className="mb-3 h-10 w-10 text-muted-foreground" />
              <h3 className="font-semibold">No schedules yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Create a schedule to publish a journey for a specific date.
              </p>
              {trains.length > 0 && (
                <Button onClick={openDialog} className="mt-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Create your first schedule
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {schedules.map((schedule) => (
                <div key={schedule._id} className="rounded-xl border p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{schedule.trainName}</h3>
                        <Badge variant="secondary">#{schedule.trainNumber}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {schedule.origin} → {schedule.destination}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {formatDate(schedule.journeyDate)}
                    </Badge>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      Departure: <strong>{formatTime(schedule.departureTime)}</strong>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      Arrival: <strong>{formatTime(schedule.arrivalTime)}</strong>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-muted/50 p-3 sm:grid-cols-5">
                    <div>
                      <p className="text-xs text-muted-foreground">Total Bookings</p>
                      <p className="mt-1 text-lg font-bold">
                        {schedule.bookingSummary.totalBookings}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Confirmed</p>
                      <p className="mt-1 font-semibold text-emerald-600">
                        {schedule.bookingSummary.confirmed}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Pending</p>
                      <p className="mt-1 font-semibold text-amber-600">
                        {schedule.bookingSummary.pending}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Expired</p>
                      <p className="mt-1 font-semibold">
                        {schedule.bookingSummary.expired}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Cancelled</p>
                      <p className="mt-1 font-semibold text-destructive">
                        {schedule.bookingSummary.cancelled}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 border-t pt-3">
                    <p className="mb-2 text-sm font-medium">Seat Classes</p>
                    <div className="flex flex-wrap gap-2">
                      {schedule.classes.map((item) => (
                        <Badge key={item.name} variant="secondary" className="px-3 py-1">
                          {item.name}: {formatCurrency(item.fare.amountMinor)} ·{" "}
                          {item.capacity - item.bookedCount} seats left
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-end gap-2 border-t pt-3">
                    <Button
                      variant="outline"
                      onClick={() =>
                        router.push(
                          `/dashboard/operator/schedules/${schedule._id}/bookings`
                        )
                      }
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Bookings
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(schedule)}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeletingSchedule(schedule)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!saving) {
            setDialogOpen(open)
            if (!open) setEditingSchedule(null)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingSchedule ? "Edit Train Schedule" : "Create Train Schedule"}
            </DialogTitle>
            <DialogDescription>
              Set a journey date, departure time, arrival time, and seat classes.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="space-y-3">
              <h3 className="border-b pb-2 text-sm font-semibold">
                Journey Information
              </h3>

              <div className="space-y-2">
                <label className="text-sm font-medium">Select Train</label>
                <select
                  required
                  disabled={!!editingSchedule}
                  value={formData.trainId}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      trainId: event.target.value,
                    }))
                  }
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <option value="">Choose a train</option>
                  {trains.map((train) => (
                    <option key={train._id} value={train._id}>
                      {train.name} ({train.trainNumber}) — {train.origin} to {train.destination}
                    </option>
                  ))}
                </select>

                {selectedTrain && (
                  <p className="text-xs text-muted-foreground">
                    Maximum train capacity: {selectedTrain.capacity} seats
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Journey Date</label>
                  <Input
                    required
                    type="date"
                    min={getToday()}
                    disabled={
                      !!editingSchedule &&
                      editingSchedule.bookingSummary.totalBookings > 0
                    }
                    value={formData.journeyDate}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        journeyDate: event.target.value,
                      }))
                    }
                  />
                  {editingSchedule &&
                    editingSchedule.bookingSummary.totalBookings > 0 && (
                      <p className="text-xs text-amber-600">
                        Journey date cannot be changed because this schedule has bookings.
                      </p>
                    )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Departure Time</label>
                  <Input
                    required
                    type="time"
                    value={formData.departureTime}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        departureTime: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Arrival Time</label>
                  <Input
                    required
                    type="time"
                    value={formData.arrivalTime}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        arrivalTime: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                All journey times use Asia/Dhaka time. Arrival may be on the following day for overnight journeys.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <div>
                  <h3 className="text-sm font-semibold">Seat Classes</h3>
                  <p className="text-xs text-muted-foreground">
                    Configure fares and seat capacity for each class.
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addClass}>
                  <Plus className="mr-1 h-4 w-4" />
                  Add Class
                </Button>
              </div>

              {classes.map((item, index) => (
                <div
                  key={index}
                  className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[1.2fr_1fr_1fr_auto]"
                >
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Class Name</label>
                    <Input
                      required
                      placeholder="e.g. Shovon"
                      value={item.name}
                      onChange={(event) => updateClass(index, "name", event.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium">Fare (BDT)</label>
                    <Input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="500"
                      value={item.fare}
                      onChange={(event) => updateClass(index, "fare", event.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium">Seats</label>
                    <Input
                      required
                      type="number"
                      min="1"
                      step="1"
                      placeholder="30"
                      value={item.capacity}
                      onChange={(event) => updateClass(index, "capacity", event.target.value)}
                    />
                  </div>

                  <div className="flex items-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={classes.length === 1}
                      onClick={() => removeClass(index)}
                      aria-label="Remove class"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between rounded-lg bg-muted p-3 text-sm">
                <span className="text-muted-foreground">Total allocated seats</span>
                <strong>
                  {totalCapacity}
                  {selectedTrain ? ` / ${selectedTrain.capacity}` : ""}
                </strong>
              </div>

              {selectedTrain && totalCapacity > selectedTrain.capacity && (
                <p className="text-sm text-destructive">
                  Total seats exceed the train capacity.
                </p>
              )}
            </section>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  saving ||
                  !selectedTrain ||
                  totalCapacity > (selectedTrain?.capacity ?? 0)
                }
              >
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingSchedule ? "Update Schedule" : "Create Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deletingSchedule}
        onOpenChange={(open) => {
          if (!open && !saving) setDeletingSchedule(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Schedule?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the schedule for{" "}
              <strong>{deletingSchedule?.trainName}</strong> on{" "}
              {deletingSchedule?.journeyDate}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              disabled={saving}
              onClick={() => setDeletingSchedule(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={saving}
              onClick={handleDeleteSchedule}
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
