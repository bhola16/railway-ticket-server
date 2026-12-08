import { CalendarDays, Ticket, TrainFront, Users } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

interface ScheduleStatsProps {
  loading: boolean
  totalSchedules: number
  totalCapacity: number
  totalBookedSeats: number
  totalAvailableSeats: number
}

export default function ScheduleStats({
  loading,
  totalSchedules,
  totalCapacity,
  totalBookedSeats,
  totalAvailableSeats,
}: ScheduleStatsProps) {
  const stats = [
    {
      title: "Total Schedules",
      value: totalSchedules,
      icon: CalendarDays,
      iconClass: "bg-muted",
    },
    {
      title: "Total Capacity",
      value: totalCapacity,
      icon: Users,
      iconClass:
        "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    },
    {
      title: "Booked Seats",
      value: totalBookedSeats,
      icon: Ticket,
      iconClass:
        "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      title: "Available Seats",
      value: totalAvailableSeats,
      icon: TrainFront,
      iconClass:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <Card key={stat.title}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`rounded-lg p-3 ${stat.iconClass}`}>
                <Icon className="size-5" />
              </div>

              <div>
                <p className="text-sm text-muted-foreground">{stat.title}</p>

                <p className="text-2xl font-bold">
                  {loading ? "..." : stat.value.toLocaleString()}
                </p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
