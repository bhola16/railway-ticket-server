const API_URL = process.env.NEXT_PUBLIC_API_URL

export interface OperatorBooking {
  _id: string
  bookingReference: string
  passengerName: string
  passengerEmail: string
  trainName: string
  trainNumber: string
  origin: string
  destination: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
  className: string
  seatCount: number
  fare: {
    totalAmountMinor: number
    currency: "BDT"
  }
  bookingStatus: string
  paymentStatus: string
  createdAt: string
}

interface OperatorBookingsResponse {
  success: boolean
  message?: string
  total: number
  data: OperatorBooking[]
}

export const getOperatorBookings = async (): Promise<OperatorBooking[]> => {
  const response = await fetch(`${API_URL}/bookings/operator`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  })

  const result: OperatorBookingsResponse = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load bookings.")
  }

  return Array.isArray(result.data) ? result.data : []
}
