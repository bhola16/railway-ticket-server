const API_URL = process.env.NEXT_PUBLIC_API_URL

export interface ScheduleClassInput {
  name: string
  fare: {
    amountMinor: number
    currency: "BDT"
  }
  capacity: number
}

export interface ScheduleInput {
  trainId: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
  classes: ScheduleClassInput[]
}

export interface ScheduleClass extends ScheduleClassInput {
  bookedCount: number
}

export interface Schedule {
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
  classes: ScheduleClass[]
  createdBy: string
  operatorEmail: string
  createdAt: string
  updatedAt: string
}

export interface ScheduleBookingSummary {
  totalBookings: number
  confirmed: number
  pending: number
  expired: number
  cancelled: number
}

export interface ScheduleWithBookingSummary extends Schedule {
  bookingSummary: ScheduleBookingSummary
}

export interface ScheduleBooking {
  _id: string
  bookingReference: string
  passengerName: string
  passengerEmail: string
  journeyDate: string
  departureTime: string
  arrivalTime: string
  className: string
  seatCount: number
  fare: {
    unitAmountMinor: number
    totalAmountMinor: number
    currency: "BDT"
  }
  bookingStatus: string
  paymentStatus: string
  createdAt: string
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}/schedules${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || "Schedule request failed.")
  }

  return result
}

export async function getMySchedules() {
  return request<{ data: Schedule[] }>("/my", {
    method: "GET",
  })
}

export async function createSchedule(data: ScheduleInput) {
  return request<{ message: string; data: Schedule }>("/", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function updateSchedule(
  scheduleId: string,
  data: Partial<Omit<ScheduleInput, "trainId">>
) {
  return request<{ message: string; data: Schedule }>(`/${scheduleId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  })
}

export async function deleteSchedule(scheduleId: string) {
  return request<{ message: string }>(`/${scheduleId}`, {
    method: "DELETE",
  })
}


export async function getScheduleBookingSummary() {
  return request<{
    success: boolean
    total: number
    data: ScheduleWithBookingSummary[]
  }>("/booking-summary", {
    method: "GET",
  })
}

export async function getScheduleBookings(scheduleId: string) {
  return request<{
    success: boolean
    total: number
    data: ScheduleBooking[]
  }>(`/${scheduleId}/bookings`, {
    method: "GET",
  })
}