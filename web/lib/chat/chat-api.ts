const API_URL = process.env.NEXT_PUBLIC_API_URL

type StreamChatOptions = {
  message: string
  onChunk: (chunk: string) => void
  signal?: AbortSignal
}

export const streamChatMessage = async ({
  message,
  onChunk,
  signal,
}: StreamChatOptions): Promise<void> => {
  if (!API_URL) {
    throw new Error("API URL is not configured.")
  }

  const response = await fetch(`${API_URL}/chats/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ message }),
    signal,
  })

  if (!response.ok) {
    const errorText = await response.text()

    console.error("HTTP Status:", response.status)
    console.error("Status Text:", response.statusText)
    console.error("Backend Response:", errorText)

    throw new Error(
      `API Error ${response.status}: ${errorText || response.statusText}`
    )
  }

  if (!response.body) {
    throw new Error("Response stream is unavailable.")
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  try {
    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      const chunk = decoder.decode(value, { stream: true })

      if (chunk) {
        onChunk(chunk)
      }
    }

    const remaining = decoder.decode()

    if (remaining) {
      onChunk(remaining)
    }
  } finally {
    reader.releaseLock()
  }
}
