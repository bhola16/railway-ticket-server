"use client"

import { ImagePlus, Loader2, X } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { toast } from "sonner"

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

import type { Train, TrainInput } from "@/lib/train/train-api"

interface TrainFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  train: Train | null
  saving: boolean
  onSubmit: (data: TrainInput) => Promise<void>
}

const DEFAULT_CLASSES = "Shovon, Shovon Chair, Snigdha, AC"

const initialForm: TrainInput = {
  name: "",
  trainNumber: "",
  image: "",
  origin: "",
  destination: "",
  timezone: "Asia/Dhaka",
  classes: [],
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
  const [classesText, setClassesText] = useState(DEFAULT_CLASSES)
  const [imageError, setImageError] = useState(false)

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
        timezone: "Asia/Dhaka",
        classes: train.classes || [],
        capacity: train.capacity,
      })

      setClassesText(
        train.classes?.length ? train.classes.join(", ") : DEFAULT_CLASSES
      )
    } else {
      setFormData(initialForm)
      setClassesText(DEFAULT_CLASSES)
    }
  }, [open, train])

  const handleChange = (
    field: "name" | "trainNumber" | "image" | "origin" | "destination",
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!formData.name.trim()) {
      toast.error("Please enter the train name.")
      return
    }

    if (!formData.trainNumber.trim()) {
      toast.error("Please enter the train number.")
      return
    }

    if (!formData.origin.trim() || !formData.destination.trim()) {
      toast.error("Please enter both origin and destination.")
      return
    }

    if (
      formData.origin.trim().toLowerCase() ===
      formData.destination.trim().toLowerCase()
    ) {
      toast.error("Origin and destination cannot be the same.")
      return
    }

    if (!formData.image.trim()) {
      toast.error("Please provide a train image URL.")
      return
    }

    if (
      !Number.isInteger(formData.capacity) ||
      formData.capacity < 1 ||
      formData.capacity > 100
    ) {
      toast.error("Train capacity must be between 1 and 100.")
      return
    }

    const classes = classesText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)

    if (classes.length === 0) {
      toast.error("Please enter at least one train class.")
      return
    }

    const uniqueClasses = new Set(classes.map((item) => item.toLowerCase()))

    if (uniqueClasses.size !== classes.length) {
      toast.error("Duplicate train classes are not allowed.")
      return
    }

    await onSubmit({
      ...formData,
      name: formData.name.trim(),
      trainNumber: formData.trainNumber.trim(),
      image: formData.image.trim(),
      origin: formData.origin.trim(),
      destination: formData.destination.trim(),
      classes,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="space-y-2">
          <DialogTitle>{train ? "Edit Train" : "Add New Train"}</DialogTitle>

          <DialogDescription>
            Enter permanent train information, available classes, capacity and
            image. Journey dates, times and fares are managed separately through
            schedules.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-7 pt-2">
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
                  placeholder="Starting station"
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
                  placeholder="Final station"
                  value={formData.destination}
                  onChange={(event) =>
                    handleChange("destination", event.target.value)
                  }
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="border-b pb-2 text-sm font-semibold">
              Classes & Capacity
            </h3>

            <div className="space-y-2.5">
              <label className="block text-sm font-medium">
                Available Classes
              </label>

              <Input
                required
                value={classesText}
                onChange={(event) => setClassesText(event.target.value)}
              />

              <p className="text-xs text-muted-foreground">
                Separate class names with commas. These are the classes this
                train supports; seat capacity and fares are configured for each
                journey schedule.
              </p>
            </div>

            <div className="space-y-2.5">
              <label className="block text-sm font-medium">
                Total Seat Capacity (Max 100)
              </label>

              <Input
                required
                type="number"
                min="1"
                max="100"
                value={formData.capacity}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    capacity: Number(event.target.value),
                  }))
                }
              />
            </div>
          </section>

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
