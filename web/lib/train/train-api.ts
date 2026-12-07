
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface TrainInput {
  name: string;
  trainNumber: string;
  image: string;
  origin: string;
  destination: string;
  timezone: "Asia/Dhaka";
  classes: string[];
  capacity: number;
}

export interface Train {
  _id: string;
  name: string;
  trainNumber: string;
  image: string;
  origin: string;
  destination: string;
  timezone: "Asia/Dhaka";
  classes: string[];
  capacity: number;
  createdBy?: string;
  operatorEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ScheduleClass {
  name: string;
  fare: {
    amountMinor: number;
    currency: "BDT";
  };
  capacity: number;
  bookedCount: number;
  availableSeats: number;
  isAvailable: boolean;
}

export interface Schedule {
  _id: string;
  trainId: string;
  trainName: string;
  trainNumber: string;
  origin: string;
  destination: string;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  timezone: "Asia/Dhaka";
  classes: ScheduleClass[];
}

const request = async (url: string, options?: RequestInit) => {
  const response = await fetch(url, options)

  const contentType = response.headers.get("content-type")

  if (!contentType?.includes("application/json")) {
    const responseText = await response.text()

    console.error("Non-JSON API response:", {
      url,
      status: response.status,
      response: responseText.slice(0, 300),
    })

    throw new Error(
      `Server returned an unexpected response (${response.status}). Check the API endpoint.`
    )
  }

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || "Request failed.")
  }

  return result
}


// Get all permanent train records
export const getAllTrains = async () => {
  return request(`${API_URL}/trains`, {
    method: "GET",
    cache: "no-store",
  });
};


export const getAllUpcomingSchedules = async () => {
  return request(`${API_URL}/availability`, {
    method: "GET",
    cache: "no-store",
  })
}

// Search actual journeys from schedules
export const searchSchedules = async (params: {
  origin: string;
  destination: string;
  journeyDate: string;
}) => {
  const query = new URLSearchParams({
    origin: params.origin,
    destination: params.destination,
    journeyDate: params.journeyDate,
  });

  return request(`${API_URL}/availability/search?${query.toString()}`, {
    method: "GET",
    cache: "no-store",
  });
};

// Create a train
export const createTrain = async (trainData: TrainInput) => {
  return request(`${API_URL}/trains`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(trainData),
  });
};

// Update a train
export const updateTrain = async (
  trainId: string,
  trainData: Partial<TrainInput>,
) => {
  return request(`${API_URL}/trains/${trainId}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(trainData),
  });
};

// Delete a train
export const deleteTrain = async (trainId: string) => {
  return request(`${API_URL}/trains/${trainId}`, {
    method: "DELETE",
    credentials: "include",
  });
};
