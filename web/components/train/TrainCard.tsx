
"use client";

import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Ticket,
  TrainFront,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Schedule } from "@/lib/train/train-api";

interface TrainCardProps {
  schedule: Schedule;
  trainImage?: string;
  passengers: number;
  selectedClass: string;
}

function formatTime(value: string) {
  const [hour, minute] = value.split(":");
  const date = new Date();

  date.setHours(Number(hour), Number(minute), 0, 0);

  return new Intl.DateTimeFormat("en-BD", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function normalizeClass(value: string) {
  return value.toLowerCase().replace(/[\s_-]/g, "");
}

export default function TrainCard({
  schedule,
  trainImage,
  passengers,
  selectedClass,
}: TrainCardProps) {
  const router = useRouter();

  const availableClasses = schedule.classes.filter(
    (item) => item.isAvailable && item.availableSeats >= passengers,
  );

  const selectedClassData =
    selectedClass === "any"
      ? availableClasses[0]
      : availableClasses.find(
          (item) =>
            normalizeClass(item.name) === normalizeClass(selectedClass),
        );

  const availableSeats = selectedClassData
    ? selectedClassData.availableSeats
    : Math.max(
        0,
        ...availableClasses.map((item) => item.availableSeats),
      );

  const handleBooking = () => {
    if (!selectedClassData) {
      toast.error("No available seats for your selected class.");
      return;
    }

    const params = new URLSearchParams({
      scheduleId: schedule._id,
      trainId: schedule.trainId,
      trainNumber: schedule.trainNumber,
      origin: schedule.origin,
      destination: schedule.destination,
      journeyDate: schedule.journeyDate,
      class: selectedClassData.name,
      passengers: String(passengers),
    });

    router.push(`/booking?${params.toString()}`);
  };

  return (
    <Card className="group overflow-hidden rounded-2xl border border-border/70 bg-card p-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-xl">
      <div className="relative h-56 overflow-hidden bg-muted">
        {trainImage ? (
          <Image
            src={trainImage}
            alt={schedule.trainName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <TrainFront className="h-16 w-16 text-muted-foreground" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <Badge className="border-0 bg-white text-gray-900">
            Train #{schedule.trainNumber}
          </Badge>

          <Badge className="border-0 bg-emerald-500 text-white">
            {availableSeats > 0
              ? `${availableSeats} seats available`
              : "Unavailable"}
          </Badge>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="mb-1 text-xs font-medium tracking-wider text-emerald-300 uppercase">
            Bangladesh Railway
          </p>

          <h2 className="text-2xl font-bold">{schedule.trainName}</h2>

          <div className="mt-2 flex items-center gap-2 text-sm text-white/90">
            <MapPin className="h-4 w-4 text-emerald-300" />
            {schedule.origin}
            <ArrowRight className="h-4 w-4" />
            {schedule.destination}
          </div>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div>
            <p className="text-xl font-bold">
              {formatTime(schedule.departureTime)}
            </p>
            <p className="text-sm font-semibold">{schedule.origin}</p>
            <p className="text-xs text-muted-foreground">Departure</p>
          </div>

          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] text-muted-foreground">JOURNEY</span>
            <div className="flex items-center">
              <div className="h-px w-12 border-t border-dashed border-emerald-500" />
              <TrainFront className="h-5 w-5 text-emerald-600" />
              <div className="h-px w-12 border-t border-dashed border-emerald-500" />
            </div>
            <span className="text-[10px] text-muted-foreground">Express</span>
          </div>

          <div className="text-right">
            <p className="text-xl font-bold">
              {formatTime(schedule.arrivalTime)}
            </p>
            <p className="text-sm font-semibold">{schedule.destination}</p>
            <p className="text-xs text-muted-foreground">Arrival</p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2.5">
          <CalendarDays className="h-4 w-4 text-emerald-600" />
          <span className="text-sm font-medium">{schedule.journeyDate}</span>
          <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <Clock3 className="h-3.5 w-3.5" />
            Asia/Dhaka
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Available classes
          </p>

          <div className="flex flex-wrap gap-2">
            {schedule.classes.map((item) => {
              const available =
                item.isAvailable && item.availableSeats >= passengers;

              return (
                <Badge
                  key={item.name}
                  variant="outline"
                  className={available ? "border-emerald-600/40" : "opacity-50"}
                >
                  {item.name}
                </Badge>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-dashed pt-4">
          <div>
            <p className="text-xs text-muted-foreground">
              {selectedClassData ? selectedClassData.name : "Starting fare"}
            </p>
            <p className="text-2xl font-bold text-emerald-600">
              {selectedClassData
                ? `৳${(selectedClassData.fare.amountMinor / 100).toLocaleString("en-BD")}`
                : "Check classes"}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-muted-foreground">Seats available</p>
            <p className="text-sm font-semibold">
              {availableSeats}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleBooking}
          disabled={!selectedClassData}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Ticket className="h-4 w-4" />
          {selectedClassData ? "Book Ticket" : "Unavailable"}
        </button>
      </div>
    </Card>
  );
}
