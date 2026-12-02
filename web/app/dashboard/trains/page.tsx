"use client"

import {
  Loader2,
  Pencil,
  Plus,
  Search,
  TrainFront,
  Trash2,
  Mail,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"

import {
  createTrain,
  deleteTrain,
  getAllTrains,
  updateTrain,
  type TrainInput,
} from "@/lib/train/train-api"

import TrainFormDialog from "@/components/dashboard/train-form-dialog"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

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
  createdBy: string
  operatorEmail: string
  createdAt: string
  updatedAt: string
}

export default function TrainsPage() {
  const { data: session, isPending: sessionLoading } = authClient.useSession()

  const [trains, setTrains] = useState<Train[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTrain, setEditingTrain] = useState<Train | null>(null)

  const currentUserId = session?.user?.id
  const isOperator = session?.user?.role === "operator"

  const loadTrains = useCallback(async () => {
    try {
      setLoading(true)
      const result = await getAllTrains()
      setTrains(result.data || [])
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load trains."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTrains()
  }, [loadTrains])

  const openAddDialog = () => {
    setEditingTrain(null)
    setDialogOpen(true)
  }

  const openEditDialog = (train: Train) => {
    setEditingTrain(train)
    setDialogOpen(true)
  }

  const handleSubmit = async (formData: TrainInput) => {
    try {
      setSaving(true)

      if (editingTrain) {
        await updateTrain(editingTrain._id, formData)
        toast.success("Train updated successfully.")
      } else {
        await createTrain(formData)
        toast.success("Train created successfully.")
      }

      setDialogOpen(false)
      setEditingTrain(null)
      await loadTrains()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (trainId: string) => {
    try {
      setDeletingId(trainId)

      await deleteTrain(trainId)

      setTrains((previous) => previous.filter((train) => train._id !== trainId))

      setConfirmDeleteId(null)
      toast.success("Train deleted successfully.")
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete train."
      )
    } finally {
      setDeletingId(null)
    }
  }

  const filteredTrains = trains.filter((train) => {
    const query = search.toLowerCase()

    return (
      train.name.toLowerCase().includes(query) ||
      train.trainNumber.toLowerCase().includes(query) ||
      train.origin.toLowerCase().includes(query) ||
      train.destination.toLowerCase().includes(query) ||
      train.operatorEmail?.toLowerCase().includes(query)
    )
  })

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Train Management</h1>
          <p className="text-sm text-muted-foreground">
            Browse all trains and manage the trains you operate.
          </p>
        </div>

        {isOperator && (
          <Button onClick={openAddDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Add Train
          </Button>
        )}
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-primary/10 p-3">
              <TrainFront className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Trains</p>
              <h2 className="text-2xl font-bold">{trains.length}</h2>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-primary/10 p-3">
              <Search className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Search Results</p>
              <h2 className="text-2xl font-bold">{filteredTrains.length}</h2>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by train, number, route, or operator email..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-9"
        />
      </div>

      {/* Train List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">All Trains</h2>
          <span className="text-sm text-muted-foreground">
            {filteredTrains.length} trains
          </span>
        </div>

        {loading || sessionLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : filteredTrains.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <TrainFront className="h-10 w-10 text-muted-foreground" />
              <p className="font-medium">No trains found</p>
              <p className="text-sm text-muted-foreground">
                {search
                  ? "Try another search."
                  : "There are no trains available yet."}
              </p>

              {isOperator && !search && (
                <Button onClick={openAddDialog}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Train
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredTrains.map((train) => {
              const isOwner = train.createdBy === currentUserId

              return (
                <Card key={train._id} className="overflow-hidden">
                  <CardContent className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
                    {/* Image */}
                    <div className="h-24 w-full shrink-0 overflow-hidden rounded-lg bg-muted md:w-32">
                      {train.image ? (
                        <img
                          src={train.image}
                          alt={train.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <TrainFront className="h-9 w-9 text-muted-foreground" />
                        </div>
                      )}
                    </div>

                    {/* Train Name and Operator */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{train.name}</h3>
                        <Badge variant="secondary">#{train.trainNumber}</Badge>
                        {isOwner && <Badge variant="outline">Your Train</Badge>}
                      </div>

                      <p className="text-sm text-muted-foreground">
                        {train.origin} → {train.destination}
                      </p>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span className="break-all">
                          {train.operatorEmail || "Operator email unavailable"}
                        </span>
                      </div>
                    </div>

                    {/* Schedule */}
                    <div className="grid flex-1 grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Departure
                        </p>
                        <p className="font-medium">{train.departureTime}</p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">Arrival</p>
                        <p className="font-medium">{train.arrivalTime}</p>
                      </div>
                    </div>

                    {/* Fare */}
                    <div className="min-w-24">
                      <p className="text-xs text-muted-foreground">Fare</p>
                      <p className="font-semibold">
                        ৳{(train.fare.amountMinor / 100).toFixed(2)}
                      </p>
                    </div>

                    {/* Seats */}
                    <div className="min-w-24">
                      <p className="text-xs text-muted-foreground">
                        Seats Booked
                      </p>
                      <p className="font-medium">
                        {train.confirmedCount}/{train.capacity}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 items-center gap-2 border-t pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-4">
                      {isOperator && isOwner ? (
                        confirmDeleteId === train._id ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={deletingId === train._id}
                            >
                              Cancel
                            </Button>

                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(train._id)}
                              disabled={deletingId === train._id}
                            >
                              {deletingId === train._id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                "Confirm"
                              )}
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => openEditDialog(train)}
                              title="Edit train"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>

                            <Button
                              size="icon"
                              variant="destructive"
                              onClick={() => setConfirmDeleteId(train._id)}
                              title="Delete train"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          No actions
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Dialog */}
      <TrainFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        train={editingTrain}
        saving={saving}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
