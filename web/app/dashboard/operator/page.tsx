"use client"

import {
  ArrowRight,
  CalendarDays,
  Clock,
  Loader2,
  Plus,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { getAllTrains } from "@/lib/train/train-api"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"

interface Train {
  _id: string
  name: string
  trainNumber: string
  image: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  timezone: "Asia/Dhaka"
  capacity: number
  confirmedCount: number
  operatorEmail: string
}

function formatDateTime(value: string) {
  if (!value) return "Not available"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString("en-BD", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}

function OperatorDashboard() {
  const { data: session, isPending: sessionLoading } = authClient.useSession()

  const operatorEmail = session?.user?.email?.toLowerCase()

  const [trains, setTrains] = useState<Train[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  
  useEffect(() => {
    if (sessionLoading) return

    if (!operatorEmail) {
      queueMicrotask(() => {
        setTrains([])
        setLoading(false)
      })
      return
    }

    const loadDashboard = async () => {
      try {
        setLoading(true)

        const result = await getAllTrains()
        const allTrains: Train[] = result.data || []

        const operatorTrains = allTrains.filter(
          (train) => train.operatorEmail?.toLowerCase() === operatorEmail
        )

        setTrains(operatorTrains)
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard data."
        )
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [operatorEmail, sessionLoading])

  const upcomingTrains = useMemo(() => {
    const now = new Date()

    return trains
      .filter((train) => {
        const departure = new Date(train.departureTime)
        return !Number.isNaN(departure.getTime()) && departure >= now
      })
      .sort(
        (a, b) =>
          new Date(a.departureTime).getTime() -
          new Date(b.departureTime).getTime()
      )
  }, [trains])

  const totalPassengers = trains.reduce(
    (total, train) => total + (train.confirmedCount || 0),
    0
  )

  const statistics = [
    {
      title: "Assigned Trains",
      value: trains.length,
      description: "Trains managed by you",
      icon: TrainFront,
    },
    {
      title: "Upcoming Trips",
      value: upcomingTrains.length,
      description: "Scheduled future departures",
      icon: CalendarDays,
    },
    {
      title: "Confirmed Passengers",
      value: totalPassengers,
      description: "Across your trains",
      icon: Users,
    },
    {
      title: "Pending Tasks",
      value: "—",
      description: "Booking workflow not available yet",
      icon: Ticket,
    },
  ]

  if (loading || sessionLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Operator Dashboard
          </h1>
          <p className="mt-1 text-muted-foreground">
            Welcome back, {session?.user?.name || "Operator"}! Manage your
            trains and monitor your operations.
          </p>
        </div>

        <Button
          className="w-fit bg-emerald-600 hover:bg-emerald-700"
          onClick={() => router.push("/dashboard/trains")}
        >
          <Plus className="mr-2 h-4 w-4" />
          Manage Trains
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => (
          <Card key={item.title}>
            <CardContent className="flex items-start justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">{item.title}</p>

                <p className="mt-2 text-3xl font-bold">{item.value}</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {item.description}
                </p>
              </div>

              <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950">
                <item.icon className="h-5 w-5 text-emerald-600" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upcoming journeys */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Upcoming Journeys</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Your next scheduled train departures
            </p>
          </div>

          <Badge variant="secondary">{upcomingTrains.length} upcoming</Badge>
        </CardHeader>

        <CardContent>
          {upcomingTrains.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <TrainFront className="mb-3 h-10 w-10 text-muted-foreground" />

              <h3 className="font-semibold">No upcoming journeys</h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Your future train departures will appear here.
              </p>

              <Button
                variant="outline"
                className="mt-4"
                onClick={() => router.push("/dashboard/trains")}
              >
                View My Trains
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingTrains.slice(0, 5).map((train) => (
                <div
                  key={train._id}
                  className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950">
                      <TrainFront className="h-5 w-5 text-emerald-600" />
                    </div>

                    <div>
                      <h3 className="font-semibold">{train.name}</h3>

                      <p className="text-sm text-muted-foreground">
                        Train #{train.trainNumber}
                      </p>

                      <p className="mt-1 text-sm">
                        {train.origin}{" "}
                        <ArrowRight className="mx-1 inline h-3 w-3" />{" "}
                        {train.destination}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground sm:justify-end">
                      <Clock className="h-4 w-4" />
                      Departure
                    </div>

                    <p className="mt-1 text-sm font-medium">
                      {formatDateTime(train.departureTime)}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {train.confirmedCount || 0} / {train.capacity} passengers
                    </p>
                  </div>
                </div>
              ))}

              {upcomingTrains.length > 5 && (
                <div className="pt-2 text-center">
                  <Button
                    variant="link"
                    onClick={() => router.push("/dashboard/trains")}
                  >
                    View all trains
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link href="/dashboard/trains">
            <Card className="h-full transition-colors hover:border-emerald-500">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950">
                  <TrainFront className="h-6 w-6 text-emerald-600" />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold">Manage My Trains</h3>
                  <p className="text-sm text-muted-foreground">
                    Add, update, and manage your trains.
                  </p>
                </div>

                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>

          <Card className="h-full opacity-70">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-lg bg-muted p-3">
                <Ticket className="h-6 w-6 text-muted-foreground" />
              </div>

              <div className="flex-1">
                <h3 className="font-semibold">Passenger Bookings</h3>
                <p className="text-sm text-muted-foreground">
                  Booking management will be available later.
                </p>
              </div>

              <Badge variant="outline">Coming soon</Badge>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default OperatorDashboard
