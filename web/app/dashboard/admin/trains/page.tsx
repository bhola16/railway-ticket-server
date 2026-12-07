"use client"

import {
  ChevronDown,
  Eye,
  Loader2,
  Search,
  TrainFront,
  Trash2,
  UserCheck,
  UserRound,
  Users,
  X,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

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
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import {
  assignTrainToOperator,
  deleteTrain,
  getAllTrains,
  getTrainAvailability,
} from "@/lib/admin/train/train-api"
import { getAllUsers } from "@/lib/admin/user/user-api"

type UserRole = "passenger" | "operator" | "admin"

interface Train {
  _id: string
  name: string
  trainNumber: string
  image?: string
  origin: string
  destination: string
  capacity: number
  operatorEmail?: string
  createdBy?: string
}

interface Operator {
  _id: string
  name: string
  email: string
  role: UserRole
}

interface ScheduleClass {
  name: string
  capacity: number
  bookedCount: number
  availableSeats: number
}

interface TrainSchedule {
  _id: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
  classes: ScheduleClass[]
}

interface TrainAvailability {
  train: Train
  schedules: TrainSchedule[]
}

export default function TrainsPage() {
  const [trains, setTrains] = useState<Train[]>([])
  const [operators, setOperators] = useState<Operator[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null)
  const [selectedOperatorId, setSelectedOperatorId] = useState("")
  const [assigning, setAssigning] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Train | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [availability, setAvailability] = useState<TrainAvailability | null>(
    null
  )
  const [availabilityLoading, setAvailabilityLoading] = useState(false)

  const fetchData = async () => {
    try {
      setLoading(true)

      const [trainResult, userResult] = await Promise.all([
        getAllTrains(),
        getAllUsers(),
      ])

      if (trainResult?.data) {
        setTrains(trainResult.data)
      }

      if (userResult?.data) {
        setOperators(
          userResult.data.filter((user: Operator) => user.role === "operator")
        )
      }
    } catch {
      toast.error("Failed to load train information.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredTrains = useMemo(() => {
    const query = search.toLowerCase()

    return trains.filter(
      (train) =>
        train.name.toLowerCase().includes(query) ||
        train.trainNumber.toLowerCase().includes(query) ||
        train.origin.toLowerCase().includes(query) ||
        train.destination.toLowerCase().includes(query) ||
        (train.operatorEmail ?? "").toLowerCase().includes(query)
    )
  }, [trains, search])

  const assignedCount = trains.filter((train) =>
    Boolean(train.operatorEmail)
  ).length

  const totalCapacity = trains.reduce(
    (total, train) => total + (train.capacity || 0),
    0
  )

  const handleAssignOperator = async () => {
    if (!selectedTrain || !selectedOperatorId) {
      toast.error("Please select an operator.")
      return
    }

    try {
      setAssigning(true)

      const result = await assignTrainToOperator(
        selectedTrain._id,
        selectedOperatorId
      )

      if (!result) return

      toast.success("Operator assigned successfully.")
      setSelectedTrain(null)
      setSelectedOperatorId("")
      await fetchData()
    } catch {
      toast.error("Failed to assign operator.")
    } finally {
      setAssigning(false)
    }
  }

  const handleDeleteTrain = async () => {
    if (!deleteTarget) return

    try {
      setDeleting(true)

      const result = await deleteTrain(deleteTarget._id)

      if (!result) return

      toast.success("Train deleted successfully.")
      setDeleteTarget(null)
      await fetchData()
    } catch {
      toast.error("Failed to delete train.")
    } finally {
      setDeleting(false)
    }
  }

  const handleViewAvailability = async (train: Train) => {
    try {
      setAvailabilityLoading(true)
      setAvailability(null)

      const result = await getTrainAvailability(train._id)

      if (!result?.data) return

      setAvailability(result.data)
    } catch {
      toast.error("Failed to load train availability.")
    } finally {
      setAvailabilityLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Train Management</h1>
        <p className="text-sm text-muted-foreground">
          Manage trains, assign operators, and monitor seat availability.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-muted p-3">
              <TrainFront className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Trains</p>
              <p className="text-2xl font-bold">{trains.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <UserCheck className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Assigned Trains</p>
              <p className="text-2xl font-bold">{assignedCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-emerald-100 p-3 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <Users className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Operators</p>
              <p className="text-2xl font-bold">{operators.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-purple-100 p-3 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              <UserRound className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Capacity</p>
              <p className="text-2xl font-bold">
                {totalCapacity.toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trains Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>All Trains</CardTitle>
              <CardDescription>
                View trains and manage their operators.
              </CardDescription>
            </div>

            <div className="flex flex-col items-end gap-2">
              <Badge variant="secondary">
                {filteredTrains.length} trains found
              </Badge>

              <div className="relative w-full">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  placeholder="Search trains or routes..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="pr-9 pl-9"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Train</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Operator</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        Loading trains...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredTrains.length > 0 ? (
                  filteredTrains.map((train) => (
                    <TableRow key={train._id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{train.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Train #{train.trainNumber}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <p className="font-medium">
                          {train.origin} → {train.destination}
                        </p>
                      </TableCell>

                      <TableCell>
                        {train.capacity?.toLocaleString() ?? "—"}
                      </TableCell>

                      <TableCell>
                        {train.operatorEmail ? (
                          <Badge
                            variant="secondary"
                            className="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                          >
                            Assigned
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Unassigned</Badge>
                        )}
                        {train.operatorEmail && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {train.operatorEmail}
                          </p>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground">
                            Actions
                            <ChevronDown className="size-4 text-muted-foreground" />
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleViewAvailability(train)}
                            >
                              <Eye className="mr-2 size-4" />
                              View Availability
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedTrain(train)
                                setSelectedOperatorId("")
                              }}
                            >
                              <UserCheck className="mr-2 size-4" />
                              Assign Operator
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => setDeleteTarget(train)}
                            >
                              <Trash2 className="mr-2 size-4" />
                              Delete Train
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-32 text-center text-muted-foreground"
                    >
                      {search
                        ? "No trains match your search."
                        : "No trains found."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Assign Operator Dialog */}
      <Dialog
        open={Boolean(selectedTrain)}
        onOpenChange={(open: boolean) => {
          if (!open && !assigning) {
            setSelectedTrain(null)
            setSelectedOperatorId("")
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Operator</DialogTitle>
            <DialogDescription>
              Select an operator for {selectedTrain?.name}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Operator</label>
              <select
                value={selectedOperatorId}
                onChange={(event) => setSelectedOperatorId(event.target.value)}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              >
                <option value="">Choose an operator</option>
                {operators.map((operator) => (
                  <option key={operator._id} value={operator._id}>
                    {operator.name} ({operator.email})
                  </option>
                ))}
              </select>

              {operators.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No operators are available. Promote a user to operator first.
                </p>
              )}
            </div>

            <button
              onClick={handleAssignOperator}
              disabled={!selectedOperatorId || assigning}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
            >
              {assigning && <Loader2 className="size-4 animate-spin" />}
              Assign Operator
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Availability Dialog */}
      <Dialog
        open={availabilityLoading || Boolean(availability)}
        onOpenChange={(open) => {
          if (!open && !availabilityLoading) setAvailability(null)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Train Availability</DialogTitle>
            <DialogDescription>
              Schedule and seat availability information.
            </DialogDescription>
          </DialogHeader>

          {availabilityLoading ? (
            <div className="flex h-32 items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="size-5 animate-spin" />
              Loading availability...
            </div>
          ) : availability ? (
            <div className="space-y-4">
              <div className="rounded-lg border p-4">
                <h3 className="font-semibold">{availability.train.name}</h3>
                <p className="text-sm text-muted-foreground">
                  #{availability.train.trainNumber} ·{" "}
                  {availability.train.origin} → {availability.train.destination}
                </p>
              </div>

              {availability.schedules?.length > 0 ? (
                availability.schedules.map((schedule, index) => (
                  <div
                    key={
                      schedule._id ??
                      `${availability.train._id}-${schedule.journeyDate}-${index}`
                    }
                    className="space-y-3 rounded-lg border p-4"
                  >
                    <div>
                      <p className="font-medium">{schedule.journeyDate}</p>
                      <p className="text-xs text-muted-foreground">
                        {schedule.departureTime} – {schedule.arrivalTime}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      {schedule.classes.map((item) => (
                        <div
                          key={item.name}
                          className="rounded-md bg-muted/50 p-3"
                        >
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="mt-2 text-xs text-muted-foreground">
                            Capacity: {item.capacity}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Booked: {item.bookedCount}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-emerald-600">
                            Available: {item.availableSeats}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No schedules found for this train.
                </p>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this train?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.name}</strong>? This action cannot be
              undone. Trains with existing schedules cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteTrain}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Delete Train
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
