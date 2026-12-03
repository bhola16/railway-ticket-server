"use client"

import Image from "next/image"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Loader2,
  Mail,
  MapPin,
  TrainFront,
} from "lucide-react"
import { toast } from "sonner"

import { getAllTrains } from "@/lib/train/train-api"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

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
  fare: {
    amountMinor: number
    currency: "BDT"
  }
  capacity: number
  confirmedCount: number
  classes?: string[]
  createdBy?: string
  operatorEmail?: string
  createdAt?: string
  updatedAt?: string
}

const formatDateTime = (value: string) => {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "full",
    timeStyle: "short",
  }).format(date)
}

const formatTime = (value: string) => {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date)
}

const formatDate = (value?: string) => {
  if (!value) return "Not available"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "long",
  }).format(date)
}

export default function TrainDetailsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()

  const [train, setTrain] = useState<Train | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadTrain = async () => {
      try {
        setLoading(true)

        const result = await getAllTrains()
        const allTrains: Train[] = result.data || []

        const selectedTrain = allTrains.find((item) => item._id === params.id)

        if (!selectedTrain) {
          setTrain(null)
          toast.error("Train not found.")
          return
        }

        setTrain(selectedTrain)
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load train details."
        )
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      loadTrain()
    }
  }, [params.id])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!train) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <TrainFront className="h-12 w-12 text-muted-foreground" />

        <h2 className="text-xl font-semibold">Train not found</h2>

        <p className="text-sm text-muted-foreground">
          This train may have been deleted or does not exist.
        </p>

        <Button onClick={() => router.push("/dashboard/trains")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Trains
        </Button>
      </div>
    )
  }

  const availableSeats = Math.max(0, train.capacity - train.confirmedCount)

  const availability = availableSeats > 0 ? "Available" : "Fully Booked"

  const occupancyPercentage =
    train.capacity > 0
      ? Math.min(100, (train.confirmedCount / train.capacity) * 100)
      : 0

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/trains")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Trains
        </Button>

        <Badge variant={availableSeats > 0 ? "default" : "destructive"}>
          {availability}
        </Badge>
      </div>

      {/* Train Image */}
      <Card className="overflow-hidden py-0">
        <div className="relative h-64 w-full bg-muted sm:h-80 lg:h-96">
          {train.image ? (
            <Image
              src={train.image}
              alt={train.name}
              fill
              unoptimized
              priority
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <TrainFront className="h-20 w-20 text-muted-foreground" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          <div className="absolute right-5 bottom-5 left-5 text-white">
            <Badge variant="secondary" className="mb-3">
              Train #{train.trainNumber}
            </Badge>

            <h1 className="text-2xl font-bold sm:text-4xl">{train.name}</h1>

            <p className="mt-2 flex items-center gap-2 text-sm text-white/90 sm:text-base">
              <MapPin className="h-4 w-4" />
              {train.origin} → {train.destination}
            </p>
          </div>
        </div>
      </Card>

      {/* Details */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Journey Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrainFront className="h-5 w-5 text-primary" />
                Journey Information
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Departure</p>

                  <p className="text-xl font-bold">
                    {formatTime(train.departureTime)}
                  </p>

                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(train.departureTime)}
                  </p>

                  <p className="font-medium">{train.origin}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Arrival</p>

                  <p className="text-xl font-bold">
                    {formatTime(train.arrivalTime)}
                  </p>

                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(train.arrivalTime)}
                  </p>

                  <p className="font-medium">{train.destination}</p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 border-t pt-4 text-sm text-muted-foreground">
                <Clock3 className="h-4 w-4" />
                Timezone: {train.timezone}
              </div>
            </CardContent>
          </Card>

          {/* Classes */}
          <Card>
            <CardHeader>
              <CardTitle>Available Classes</CardTitle>
            </CardHeader>

            <CardContent>
              {train.classes?.length ? (
                <div className="flex flex-wrap gap-2">
                  {train.classes.map((className) => (
                    <Badge key={className} variant="secondary">
                      {className}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No class information available.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Fare */}
          <Card>
            <CardHeader>
              <CardTitle>Ticket Fare</CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-3xl font-bold text-primary">
                ৳{(train.fare.amountMinor / 100).toLocaleString("en-BD")}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {train.fare.currency}
              </p>
            </CardContent>
          </Card>

          {/* Seat Information */}
          <Card>
            <CardHeader>
              <CardTitle>Seat Information</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Total capacity
                </span>
                <span className="font-semibold">{train.capacity}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Confirmed</span>
                <span className="font-semibold">{train.confirmedCount}</span>
              </div>

              <div className="flex justify-between border-t pt-4">
                <span className="text-sm text-muted-foreground">
                  Available seats
                </span>
                <span className="text-lg font-bold text-primary">
                  {availableSeats}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${occupancyPercentage}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Operator Information */}
          <Card>
            <CardHeader>
              <CardTitle>Operator Information</CardTitle>
            </CardHeader>

            <CardContent>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Operator Email
                  </p>

                  <p className="text-sm font-medium break-all">
                    {train.operatorEmail || "Not available"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Record Information */}
          <Card>
            <CardHeader>
              <CardTitle>Record Information</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Created At</p>

                <p className="font-medium">{formatDate(train.createdAt)}</p>
              </div>

              <div className="flex items-center gap-2 border-t pt-3">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />

                <span className="text-xs break-all text-muted-foreground">
                  Train ID: {train._id}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => router.push("/trains")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Explore More Trains
        </Button>
      </div>
    </div>
  )
}
