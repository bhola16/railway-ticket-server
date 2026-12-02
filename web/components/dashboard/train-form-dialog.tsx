"use client"

import { Loader2, ImagePlus, X, CalendarClock } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

import type { TrainInput } from "@/lib/train/train-api"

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
  createdAt: string
  updatedAt: string
}

interface TrainFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  train: Train | null
  saving: boolean
  onSubmit: (data: TrainInput) => Promise<void>
}

const initialForm: TrainInput = {
  name: "",
  trainNumber: "",
  image: "",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  timezone: "Asia/Dhaka",
  fare: {
    amountMinor: 0,
    currency: "BDT",
  },
  capacity: 100,
}

export default function TrainFormDialog({
  open,
  onOpenChange,
  train,
  saving,
  onSubmit,
}: TrainFormDialogProps) {
  const [formData, setFormData] = useState<TrainInput>(initialForm)
  const [imageError, setImageError] = useState(false)

  const departureRef = useRef<HTMLInputElement>(null)
  const arrivalRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return

    setImageError(false)

    if (train) {
      setFormData({
        name: train.name,
        trainNumber: train.trainNumber,
        image: train.image || "",
        origin: train.origin,
        destination: train.destination,
        departureTime: train.departureTime,
        arrivalTime: train.arrivalTime,
        timezone: "Asia/Dhaka",
        fare: {
          amountMinor: train.fare.amountMinor,
          currency: "BDT",
        },
        capacity: train.capacity,
      })
    } else {
      setFormData(initialForm)
    }
  }, [open, train])

  const handleChange = (field: keyof TrainInput, value: string | number) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const openDatePicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    const input = ref.current
    if (!input) return

    if (typeof input.showPicker === "function") {
      input.showPicker()
    } else {
      input.focus()
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!formData.image.trim()) {
      toast.error("Please provide a train image URL.")
      return
    }

    if (formData.capacity < 1 || formData.capacity > 100) {
      toast.error("Train capacity must be between 1 and 100.")
      return
    }

    if (formData.fare.amountMinor <= 0) {
      toast.error("Please enter a valid ticket fare.")
      return
    }

    if (
      new Date(formData.arrivalTime).getTime() <=
      new Date(formData.departureTime).getTime()
    ) {
      toast.error("Arrival time must be after departure time.")
      return
    }

    await onSubmit(formData)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="space-y-2">
          <DialogTitle>{train ? "Edit Train" : "Add New Train"}</DialogTitle>
          <DialogDescription>
            Enter train information, schedule, fare, and image.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-7 pt-2">
          {/* Train Information */}
          <section className="space-y-4">
            <h3 className="border-b pb-2 text-sm font-semibold">
              Train Information
            </h3>

            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <div className="space-y-2.5">
                <label className="block text-sm font-medium">Train Name</label>
                <Input
                  required
                  placeholder="e.g. Sundarban Express"
                  value={formData.name}
                  onChange={(event) => handleChange("name", event.target.value)}
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-sm font-medium">
                  Train Number
                </label>
                <Input
                  required
                  placeholder="e.g. 726"
                  value={formData.trainNumber}
                  onChange={(event) =>
                    handleChange("trainNumber", event.target.value)
                  }
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-sm font-medium">Origin</label>
                <Input
                  required
                  placeholder="Departure station"
                  value={formData.origin}
                  onChange={(event) =>
                    handleChange("origin", event.target.value)
                  }
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-sm font-medium">Destination</label>
                <Input
                  required
                  placeholder="Arrival station"
                  value={formData.destination}
                  onChange={(event) =>
                    handleChange("destination", event.target.value)
                  }
                />
              </div>
            </div>
          </section>

          {/* Schedule */}
          <section className="space-y-4">
            <h3 className="border-b pb-2 text-sm font-semibold">
              Train Schedule
            </h3>

            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <div className="space-y-2.5">
                <label className="block text-sm font-medium">
                  Departure Date & Time
                </label>

                <div
                  className="relative cursor-pointer"
                  onClick={() => openDatePicker(departureRef)}
                >
                  <Input
                    ref={departureRef}
                    required
                    type="datetime-local"
                    value={formData.departureTime}
                    onChange={(event) =>
                      handleChange("departureTime", event.target.value)
                    }
                    className="cursor-pointer pr-10"
                  />
                  <CalendarClock className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-sm font-medium">
                  Arrival Date & Time
                </label>

                <div
                  className="relative cursor-pointer"
                  onClick={() => openDatePicker(arrivalRef)}
                >
                  <Input
                    ref={arrivalRef}
                    required
                    type="datetime-local"
                    value={formData.arrivalTime}
                    onChange={(event) =>
                      handleChange("arrivalTime", event.target.value)
                    }
                    className="cursor-pointer pr-10"
                  />
                  <CalendarClock className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>
            </div>
          </section>

          {/* Fare and Capacity */}
          <section className="space-y-4">
            <h3 className="border-b pb-2 text-sm font-semibold">
              Fare & Capacity
            </h3>

            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <div className="space-y-2.5">
                <label className="block text-sm font-medium">
                  Ticket Fare (BDT)
                </label>
                <Input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="e.g. 500"
                  value={formData.fare.amountMinor / 100 || ""}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      fare: {
                        ...previous.fare,
                        amountMinor: Math.round(
                          Number(event.target.value) * 100
                        ),
                      },
                    }))
                  }
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-sm font-medium">
                  Seat Capacity (Max 100)
                </label>
                <Input
                  required
                  type="number"
                  min="1"
                  max="100"
                  value={formData.capacity}
                  onChange={(event) =>
                    handleChange("capacity", Number(event.target.value))
                  }
                />
              </div>
            </div>
          </section>

          {/* Train Image */}
          <section className="space-y-4">
            <h3 className="border-b pb-2 text-sm font-semibold">Train Image</h3>

            <div className="space-y-2.5">
              <label className="block text-sm font-medium">Image URL</label>
              <Input
                required
                type="url"
                placeholder="https://example.com/train-image.jpg"
                value={formData.image}
                onChange={(event) => {
                  handleChange("image", event.target.value)
                  setImageError(false)
                }}
              />
            </div>

            <div className="flex items-start gap-4">
              <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-lg border bg-muted">
                {formData.image && !imageError ? (
                  <Image
                    src={formData.image}
                    alt="Train preview"
                    fill
                    unoptimized
                    sizes="144px"
                    className="object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1 text-muted-foreground">
                    <ImagePlus className="h-6 w-6" />
                    <span className="text-xs">
                      {imageError ? "Invalid image" : "No image"}
                    </span>
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 pt-1">
                <p className="text-sm font-medium">Image Preview</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Use a publicly accessible image URL. The image will appear on
                  the train list.
                </p>

                {formData.image && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mt-2 h-8 px-2"
                    onClick={() => {
                      handleChange("image", "")
                      setImageError(false)
                    }}
                  >
                    <X className="mr-1 h-3.5 w-3.5" />
                    Remove image
                  </Button>
                )}
              </div>
            </div>
          </section>

          <DialogFooter className="border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {train ? "Update Train" : "Create Train"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
