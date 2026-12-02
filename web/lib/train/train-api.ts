const API_URL = process.env.NEXT_PUBLIC_API_URL

export interface TrainInput {
  name: string
  trainNumber: string
  image: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  timezone: "Asia/Dhaka"
  fare: {
    amountMinor: number
    currency: "BDT"
  }
  capacity: number
}

export const getAllTrains = async () => {
  try {
    const response = await fetch(`${API_URL}/trains`, {
      method: "GET",
      cache: "no-store",
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || "Failed to fetch trains.")
    }

    return result
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("Unable to connect to the server.")
  }
}

export const createTrain = async (trainData: TrainInput) => {
  try {
    const response = await fetch(`${API_URL}/trains`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(trainData),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || "Failed to create train.")
    }

    return result
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("Unable to connect to the server.")
  }
}

export const updateTrain = async (
  trainId: string,
  trainData: Partial<TrainInput>
) => {
  try {
    const response = await fetch(`${API_URL}/trains/${trainId}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(trainData),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || "Failed to update train.")
    }

    return result
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("Unable to connect to the server.")
  }
}

export const deleteTrain = async (trainId: string) => {
  try {
    const response = await fetch(`${API_URL}/trains/${trainId}`, {
      method: "DELETE",
      credentials: "include",
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || "Failed to delete train.")
    }

    return result
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("Unable to connect to the server.")
  }
}
