"use client"

import {
  ChevronDown,
  Eye,
  Loader2,
  MoreHorizontal,
  Search,
  Ticket,
  Trash2,
  X,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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

import type { AdminSchedule } from "@/lib/admin/schedule/schedule-api"

interface SchedulesTableProps {
  schedules: AdminSchedule[]
  loading: boolean
  search: string
  journeyDate: string
  origin: string
  destination: string
  onSearchChange: (value: string) => void
  onJourneyDateChange: (value: string) => void
  onOriginChange: (value: string) => void
  onDestinationChange: (value: string) => void
  onClearFilters: () => void
  onViewAvailability: (schedule: AdminSchedule) => void
  onViewBookings: (schedule: AdminSchedule) => void
  onDelete: (schedule: AdminSchedule) => void
}

function formatDate(date: string) {
  if (!date) return "—"

  return new Date(date).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export default function SchedulesTable({
  schedules,
  loading,
  search,
  journeyDate,
  origin,
  destination,
  onSearchChange,
  onJourneyDateChange,
  onOriginChange,
  onDestinationChange,
  onClearFilters,
  onViewAvailability,
  onViewBookings,
  onDelete,
}: SchedulesTableProps) {
  return (
    <Card className="px-3">
      <CardHeader>
        <div className="flex flex-col gap-4">
          <div>
            <CardTitle>All Schedules</CardTitle>
            <CardDescription>
              View schedules, monitor seat availability, and manage bookings.
            </CardDescription>
          </div>

          {/* Filters */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Train name or number..."
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                className="pl-9"
              />
            </div>

            <Input
              type="date"
              value={journeyDate}
              onChange={(event) => onJourneyDateChange(event.target.value)}
              onClick={(event) => event.currentTarget.showPicker()}
            />

            <Input
              placeholder="Origin station"
              value={origin}
              onChange={(event) => onOriginChange(event.target.value)}
            />

            <Input
              placeholder="Destination station"
              value={destination}
              onChange={(event) => onDestinationChange(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant="secondary">
              {schedules.length} schedules found
            </Badge>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClearFilters}
              disabled={loading}
            >
              <X className="size-4" />
              Clear
            </Button>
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
                <TableHead>Journey</TableHead>
                <TableHead>Departure / Arrival</TableHead>
                <TableHead>Seats</TableHead>
                <TableHead>Operator</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center">
                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      Loading schedules...
                    </div>
                  </TableCell>
                </TableRow>
              ) : schedules.length > 0 ? (
                schedules.map((schedule) => {
                  const capacity = schedule.classes.reduce(
                    (total, item) => total + item.capacity,
                    0
                  )

                  const booked = schedule.classes.reduce(
                    (total, item) => total + item.bookedCount,
                    0
                  )

                  const available = Math.max(capacity - booked, 0)

                  return (
                    <TableRow key={schedule._id}>
                      <TableCell>
                        <p className="font-medium">{schedule.trainName}</p>
                        <p className="text-xs text-muted-foreground">
                          Train #{schedule.trainNumber}
                        </p>
                      </TableCell>

                      <TableCell>
                        <p className="font-medium whitespace-nowrap">
                          {schedule.origin} → {schedule.destination}
                        </p>
                      </TableCell>

                      <TableCell>
                        <p className="font-medium whitespace-nowrap">
                          {formatDate(schedule.journeyDate)}
                        </p>
                      </TableCell>

                      <TableCell>
                        <p className="whitespace-nowrap">
                          {schedule.departureTime}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {schedule.arrivalTime}
                        </p>
                      </TableCell>

                      <TableCell>
                        <p className="font-medium whitespace-nowrap">
                          {available} available
                        </p>
                        <p className="text-xs whitespace-nowrap text-muted-foreground">
                          {booked} / {capacity} booked
                        </p>
                      </TableCell>

                      <TableCell>
                        {schedule.operatorEmail ? (
                          <>
                            <Badge
                              variant="secondary"
                              className="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                            >
                              Assigned
                            </Badge>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {schedule.operatorEmail}
                            </p>
                          </>
                        ) : (
                          <Badge variant="secondary">Unassigned</Badge>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label="Schedule actions"
                              />
                            }
                          >
                            <MoreHorizontal className="size-4" />
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => onViewAvailability(schedule)}
                            >
                              <Eye className="mr-2 size-4" />
                              View Availability
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => onViewBookings(schedule)}
                            >
                              <Ticket className="mr-2 size-4" />
                              View Bookings
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => onDelete(schedule)}
                            >
                              <Trash2 className="mr-2 size-4" />
                              Delete Schedule
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-32 text-center text-muted-foreground"
                  >
                    No schedules found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
