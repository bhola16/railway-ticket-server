export default function OperatorDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Operator Dashboard
        </h1>
        <p className="text-muted-foreground">
          Manage your trains, schedules, and passenger bookings.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          "Assigned Trains",
          "Upcoming Trips",
          "Total Bookings",
          "Pending Tasks",
        ].map((item) => (
          <div key={item} className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">{item}</p>
            <p className="mt-2 text-2xl font-bold">0</p>
          </div>
        ))}
      </div>
    </div>
  )
}
