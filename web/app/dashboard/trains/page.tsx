"use client"

import {
  Eye,
  Loader2,
  Mail,
  Pencil,
  Plus,
  Search,
  TrainFront,
  Trash2,
  X,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Suspense, useCallback, useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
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
  createdBy?: string
  operatorEmail: string
  createdAt?: string
  updatedAt?: string
}

function formatDateTime(value: string) {
  if (!value) return "N/A"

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

function TrainsManagement() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const { data: session, isPending: sessionLoading } = authClient.useSession()

  const currentUserEmail = session?.user?.email?.toLowerCase()

  const isOperator =
    (session?.user as { role?: string } | undefined)?.role === "operator"

  const [trains, setTrains] = useState<Train[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const [search, setSearch] = useState(searchParams.get("search") || "")

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTrain, setEditingTrain] = useState<Train | null>(null)

  // Keep search input synchronized with URL parameters.
  useEffect(() => {
    setSearch(searchParams.get("search") || "")
  }, [searchParams])

  // Update URL whenever the search changes.
  const handleSearchChange = (value: string) => {
    setSearch(value)

    const params = new URLSearchParams(searchParams.toString())

    if (value.trim()) {
      params.set("search", value)
    } else {
      params.delete("search")
    }

    const queryString = params.toString()

    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    })
  }

  const clearSearch = () => {
    setSearch("")
    router.replace(pathname, { scroll: false })
  }

  // Load only the current operator's trains.
  const loadTrains = useCallback(async () => {
    if (!currentUserEmail) {
      setTrains([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)

      const result = await getAllTrains()
      const allTrains: Train[] = result.data || []

      const operatorTrains = allTrains.filter(
        (train) => train.operatorEmail?.toLowerCase() === currentUserEmail
      )

      setTrains(operatorTrains)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load trains."
      )
    } finally {
      setLoading(false)
    }
  }, [currentUserEmail])

  useEffect(() => {
    if (!sessionLoading) {
      loadTrains()
    }
  }, [sessionLoading, loadTrains])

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

  // Filter using the search value from URL parameters.
  const query = search.trim().toLowerCase()

  const filteredTrains = trains.filter((train) => {
    return (
      train.name.toLowerCase().includes(query) ||
      train.trainNumber.toLowerCase().includes(query) ||
      train.origin.toLowerCase().includes(query) ||
      train.destination.toLowerCase().includes(query)
    )
  })

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Train Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage the trains created by your account.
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
              <p className="text-sm text-muted-foreground">My Trains</p>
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
          placeholder="Search by train, number, or route..."
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
          className="pr-10 pl-9"
        />

        {search && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-1/2 right-1 h-8 w-8 -translate-y-1/2"
            onClick={clearSearch}
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Train List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">My Trains</h2>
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
                  : "You haven't created any trains yet."}
              </p>

              {isOperator && !search && (
                <Button onClick={openAddDialog}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Train
                </Button>
              )}

              {search && (
                <Button variant="outline" onClick={clearSearch}>
                  Clear Search
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filteredTrains.map((train) => {
              const isOwner =
                train.operatorEmail?.toLowerCase() === currentUserEmail

              const availableSeats = Math.max(
                0,
                train.capacity - train.confirmedCount
              )

              return (
                <Card
                  key={train._id}
                  className="overflow-hidden transition-shadow hover:shadow-md"
                >
                  <CardContent className="flex h-full flex-col gap-4 p-4 sm:flex-row">
                    {/* Image */}
                    <div className="relative h-48 w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:h-auto sm:min-h-40 sm:w-36">
                      {train.image ? (
                        <Image
                          src={train.image}
                          alt={train.name}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, 144px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <TrainFront className="h-10 w-10 text-muted-foreground" />
                        </div>
                      )}
                    </div>

                    {/* Train Information */}
                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold">
                          {train.name}
                        </h3>

                        <Badge variant="secondary">#{train.trainNumber}</Badge>

                        <Badge variant="outline">Your Train</Badge>
                      </div>

                      {/* Route */}
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-medium">{train.origin}</span>
                        <span className="text-muted-foreground">→</span>
                        <span className="font-medium">{train.destination}</span>
                      </div>

                      {/* Schedule */}
                      <div className="grid grid-cols-1 gap-3 rounded-lg bg-muted/50 p-3 sm:grid-cols-2">
                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground">
                            Departure
                          </p>
                          <p className="text-sm font-medium">
                            {formatDateTime(train.departureTime)}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground">
                            Arrival
                          </p>
                          <p className="text-sm font-medium">
                            {formatDateTime(train.arrivalTime)}
                          </p>
                        </div>
                      </div>

                      {/* Fare and Seats */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Fare</p>
                          <p className="font-semibold">
                            ৳{(train.fare.amountMinor / 100).toFixed(2)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground">
                            Available Seats
                          </p>
                          <p className="font-semibold">
                            {availableSeats}/{train.capacity}
                          </p>
                        </div>
                      </div>

                      {/* Operator Email */}
                      <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span className="break-all">{train.operatorEmail}</span>
                      </div>

                      {/* Actions */}
                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
                        {/* View */}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => router.push(`/trains/${train._id}`)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Button>

                        {isOperator &&
                          isOwner &&
                          (confirmDeleteId === train._id ? (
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
                                  <>
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Confirm Delete
                                  </>
                                )}
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openEditDialog(train)}
                              >
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                              </Button>

                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => setConfirmDeleteId(train._id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </Button>
                            </>
                          ))}
                      </div>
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

export default function TrainsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-12">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>
      }
    >
      <TrainsManagement />
    </Suspense>
  )
}
