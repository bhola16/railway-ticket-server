import { Search, Ticket, TrainFront } from "lucide-react"
import Link from "next/link"

export default function PassengerDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Passenger Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome to your Railbondhu dashboard. Manage your journeys and
          bookings.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <Ticket className="mb-3 text-emerald-600" size={24} />
          <p className="text-sm text-muted-foreground">My Bookings</p>
          <p className="mt-2 text-2xl font-bold">0</p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <TrainFront className="mb-3 text-emerald-600" size={24} />
          <p className="text-sm text-muted-foreground">Upcoming Journeys</p>
          <p className="mt-2 text-2xl font-bold">0</p>
        </div>

        <Link
          href="/trains"
          className="flex flex-col justify-center rounded-xl border bg-card p-5 transition-colors hover:border-emerald-600"
        >
          <Search className="mb-3 text-emerald-600" size={24} />
          <p className="font-semibold">Find a Train</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Search trains and book your next journey.
          </p>
        </Link>
      </div>
    </div>
  )
}
