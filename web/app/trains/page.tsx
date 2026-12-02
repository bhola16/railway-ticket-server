"use client"

import { Loader2, Search, TrainFront } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import { getAllTrains } from "@/lib/train/train-api"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

interface Train {
  _id: string
  name: string
  trainNumber: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: {
    amountMinor: number
    currency: "BDT"
  }
  capacity: number
  confirmedCount: number
}

export default function PublicTrainsPage() {
  const [trains, setTrains] = useState<Train[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadTrains = async () => {
      try {
        const result = await getAllTrains()
        setTrains(result.data || [])
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load trains."
        )
      } finally {
        setLoading(false)
      }
    }

    loadTrains()
  }, [])

  const filteredTrains = trains.filter((train) => {
    const query = search.toLowerCase()

    return (
      train.name.toLowerCase().includes(query) ||
      train.trainNumber.toLowerCase().includes(query) ||
      train.origin.toLowerCase().includes(query) ||
      train.destination.toLowerCase().includes(query)
    )
  })

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-8 px-4 py-10 md:px-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Find Your Train</h1>
        <p className="text-muted-foreground">
          Explore available trains and their schedules.
        </p>
      </div>

      <div className="relative max-w-lg">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by train, number, or route..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredTrains.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <TrainFront className="h-12 w-12 text-muted-foreground" />
            <h2 className="font-semibold">No trains found</h2>
            <p className="text-sm text-muted-foreground">Try another search.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredTrains.map((train) => (
            <Card key={train._id}>
              <CardContent className="space-y-5 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{train.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      Train #{train.trainNumber}
                    </p>
                  </div>
                  <Badge variant="secondary">Available</Badge>
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div>
                    <p className="font-semibold">{train.origin}</p>
                    <p className="text-sm text-muted-foreground">
                      {train.departureTime}
                    </p>
                  </div>

                  <TrainFront className="h-5 w-5 text-muted-foreground" />

                  <div className="text-right">
                    <p className="font-semibold">{train.destination}</p>
                    <p className="text-sm text-muted-foreground">
                      {train.arrivalTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Ticket fare</p>
                    <p className="text-xl font-bold">
                      ৳{(train.fare.amountMinor / 100).toFixed(2)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      Seats booked
                    </p>
                    <p className="font-medium">
                      {train.confirmedCount}/{train.capacity}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  )
}
