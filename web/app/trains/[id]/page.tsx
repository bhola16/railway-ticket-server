"use client"

import Image from "next/image"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  ArrowLeft,
  CalendarDays,
  Loader2,
  Mail,
  MapPin,
  TrainFront,
} from "lucide-react"
import { toast } from "sonner"

import { getAllTrains, type Train } from "@/lib/train/train-api"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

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
      void loadTrain()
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

        <Button onClick={() => router.push("/trains")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Trains
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" onClick={() => router.push("/trains")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Trains
        </Button>

        <Badge variant="secondary">Train #{train.trainNumber}</Badge>
      </div>

      {/* Train image */}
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
              Bangladesh Railway
            </Badge>

            <h1 className="text-2xl font-bold sm:text-4xl">{train.name}</h1>

            <p className="mt-2 flex items-center gap-2 text-sm sm:text-base">
              <MapPin className="h-4 w-4" />
              {train.origin} → {train.destination}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Basic information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrainFront className="h-5 w-5 text-primary" />
                Train Information
              </CardTitle>
            </CardHeader>

            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">Train name</p>
                <p className="font-semibold">{train.name}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Train number</p>
                <p className="font-semibold">{train.trainNumber}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Origin</p>
                <p className="font-semibold">{train.origin}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Destination</p>
                <p className="font-semibold">{train.destination}</p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-sm text-muted-foreground">Timezone</p>
                <p className="font-semibold">{train.timezone}</p>
              </div>
            </CardContent>
          </Card>

          {/* Train classes */}
          <Card>
            <CardHeader>
              <CardTitle>Supported Classes</CardTitle>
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

        <div className="space-y-6">
          {/* Capacity */}
          <Card>
            <CardHeader>
              <CardTitle>Train Capacity</CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-3xl font-bold text-primary">
                {train.capacity}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Maximum total seats across all classes
              </p>
            </CardContent>
          </Card>

          {/* Operator */}
          <Card>
            <CardHeader>
              <CardTitle>Operator Information</CardTitle>
            </CardHeader>

            <CardContent>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Operator email
                  </p>

                  <p className="text-sm font-medium break-all">
                    {train.operatorEmail || "Not available"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Record information */}
          <Card>
            <CardHeader>
              <CardTitle>Record Information</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Created at</p>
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

      <div className="flex justify-end">
        <Button variant="outline" onClick={() => router.push("/trains")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Explore Trains
        </Button>
      </div>
    </div>
  )
}
