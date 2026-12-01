export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage users, operators, trains, and railway operations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          "Total Users",
          "Total Operators",
          "Total Trains",
          "Total Bookings",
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
