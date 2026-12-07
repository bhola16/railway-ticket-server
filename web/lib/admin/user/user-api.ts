import { toast } from "sonner"

const API_URL = process.env.NEXT_PUBLIC_API_URL


export const getAllUsers = async () => {
  if (!API_URL) {
    toast.error("API URL is not configured.")
    return null
  }

  try {
    const response = await fetch(`${API_URL}/admin/users`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const result = await response.json()

    if (!response.ok) {
      toast.error(result.message || "Failed to fetch users.")
      return null
    }

    return result
  } catch {
    toast.error("Unable to connect to the server.")
    return null
  }
}

export const updateUserRole = async (
  userId: string,
  role: "passenger" | "operator" | "admin"
) => {
  if (!API_URL) {
    toast.error("API URL is not configured.")
    return null
  }

  try {
    const response = await fetch(`${API_URL}/admin/users/${userId}/role`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role }),
    })

    const result = await response.json()

    if (!response.ok) {
      toast.error(result.message || "Failed to update user role.")
      return null
    }

    return result
  } catch {
    toast.error("Unable to connect to the server.")
    return null
  }
}

