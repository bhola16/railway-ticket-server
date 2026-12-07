import { toast } from "sonner"

const API_URL = process.env.NEXT_PUBLIC_API_URL

export const getAllTrains = async (search = "") => {
  if (!API_URL) {
    toast.error("API URL is not configured.")
    return null
  }

  try {
    const params = new URLSearchParams()

    if (search.trim()) {
      params.set("search", search.trim())
    }

    const response = await fetch(
      `${API_URL}/admin/trains?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    )

    const result = await response.json()

    if (!response.ok) {
      toast.error(result.message || "Failed to fetch trains.")
      return null
    }

    return result
  } catch {
    toast.error("Unable to connect to the server.")
    return null
  }
}

export const deleteTrain = async (trainId: string) => {
  if (!API_URL) {
    toast.error("API URL is not configured.")
    return null
  }

  try {
    const response = await fetch(`${API_URL}/admin/trains/${trainId}`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const result = await response.json()

    if (!response.ok) {
      toast.error(result.message || "Failed to delete train.")
      return null
    }

    return result
  } catch {
    toast.error("Unable to connect to the server.")
    return null
  }
}

export const assignTrainToOperator = async (
  trainId: string,
  operatorId: string
) => {
  if (!API_URL) {
    toast.error("API URL is not configured.")
    return null
  }

  try {
    const response = await fetch(`${API_URL}/admin/trains/${trainId}/assign`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ operatorId }),
    })

    const result = await response.json()

    if (!response.ok) {
      toast.error(result.message || "Failed to assign operator.")
      return null
    }

    return result
  } catch {
    toast.error("Unable to connect to the server.")
    return null
  }
}

export const getTrainAvailability = async (trainId: string) => {
  if (!API_URL) {
    toast.error("API URL is not configured.")
    return null
  }

  try {
    const response = await fetch(
      `${API_URL}/admin/trains/${trainId}/availability`,
      {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    )

    const result = await response.json()

    if (!response.ok) {
      toast.error(result.message || "Failed to fetch train availability.")
      return null
    }

    return result
  } catch {
    toast.error("Unable to connect to the server.")
    return null
  }
}
