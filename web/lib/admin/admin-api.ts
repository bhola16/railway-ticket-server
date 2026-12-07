export interface AdminRecentBooking {
  _id: string
  bookingReference: string
  passengerName: string
  passengerEmail: string
  trainName: string
  trainNumber: string
  origin: string
  destination: string
  journeyDate: string
  seatCount: number
  fare: {
    totalAmountMinor: number
    currency: "BDT"
  }
  bookingStatus: string
  paymentStatus: string
  createdAt: string
}

export interface AdminOverview {
  totalUsers: number
  totalPassengers: number
  totalOperators: number
  totalTrains: number
  totalSchedules: number
  totalBookings: number
  totalRevenueMinor: number
  bookingStatuses: {
    confirmed: number
    pending: number
    expired: number
    cancelled: number
  }
  recentBookings: AdminRecentBooking[]
}

interface AdminOverviewResponse {
  success: boolean
  data: AdminOverview
  message?: string
}

export const getAdminOverview = async (): Promise<AdminOverview> => {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/admin/overview`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  )

  const result: AdminOverviewResponse = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch admin dashboard data.")
  }

  return result.data
}
