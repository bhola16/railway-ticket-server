export interface AdminScheduleClass {
  name: string
  capacity: number
  bookedCount: number
  fare: {
    amountMinor: number
    currency: "BDT"
  }
}

export interface AdminSchedule {
  _id: string
  trainId: string
  trainName: string
  trainNumber: string
  origin: string
  destination: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
  timezone: "Asia/Dhaka"
  classes: AdminScheduleClass[]
  operatorEmail: string
  createdAt: string
  updatedAt: string
}

export interface AdminScheduleAvailability {
  scheduleId: string
  trainName: string
  trainNumber: string
  origin: string
  destination: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
  classes: (AdminScheduleClass & {
    availableSeats: number
  })[]
  totalCapacity: number
  totalBookedSeats: number
  totalAvailableSeats: number
}

export interface AdminScheduleBooking {
  _id: string
  bookingReference: string
  passengerId: string
  passengerName: string
  passengerEmail: string
  scheduleId: string
  trainId: string
  trainName: string
  trainNumber: string
  origin: string
  destination: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
  className: string
  fare: {
    unitAmountMinor: number
    totalAmountMinor: number
    currency: "BDT"
  }
  seatCount: number
  bookingStatus: string
  paymentStatus: string
  expiresAt: string
  createdAt: string
  updatedAt: string
}

interface AdminSchedulesResponse {
  success: boolean
  data: AdminSchedule[]
  message?: string
}

interface AdminScheduleAvailabilityResponse {
  success: boolean
  data: AdminScheduleAvailability
  message?: string
}

interface AdminScheduleBookingsResponse {
  success: boolean
  data: {
    schedule: AdminSchedule
    totalBookings: number
    bookings: AdminScheduleBooking[]
  }
  message?: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL

export const getAdminSchedules = async (filters?: {
  search?: string
  journeyDate?: string
  origin?: string
  destination?: string
}): Promise<AdminSchedule[]> => {
  const params = new URLSearchParams()

  Object.entries(filters ?? {}).forEach(([key, value]) => {
    if (value) {
      params.append(key, value)
    }
  })

  const response = await fetch(
    `${API_URL}/admin/schedules?${params.toString()}`,
    {
      credentials: "include",
      cache: "no-store",
    }
  )

  const result: AdminSchedulesResponse = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch schedules.")
  }

  return result.data
}

export const getAdminScheduleAvailability = async (
  scheduleId: string
): Promise<AdminScheduleAvailability> => {
  const response = await fetch(
    `${API_URL}/admin/schedules/${scheduleId}/availability`,
    {
      credentials: "include",
      cache: "no-store",
    }
  )

  const result: AdminScheduleAvailabilityResponse = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch schedule availability.")
  }

  return result.data
}

export const getAdminScheduleBookings = async (scheduleId: string) => {
  const response = await fetch(
    `${API_URL}/admin/schedules/${scheduleId}/bookings`,
    {
      credentials: "include",
      cache: "no-store",
    }
  )

  const result: AdminScheduleBookingsResponse = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch schedule bookings.")
  }

  return result.data
}

export const deleteAdminSchedule = async (
  scheduleId: string
): Promise<void> => {
  const response = await fetch(`${API_URL}/admin/schedules/${scheduleId}`, {
    method: "DELETE",
    credentials: "include",
  })

  const result = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to delete schedule.")
  }
}
