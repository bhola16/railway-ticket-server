"use client"

import { streamChatMessage } from "@/lib/chat/chat-api"
import { Bot, LoaderCircle, Send, Sparkles, User } from "lucide-react"
import { useEffect, useRef, useState, type FormEvent } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { toast } from "sonner"

type Message = {
  role: "user" | "assistant"
  content: string
}

const starterPrompts = [
  "How can I book a train ticket?",
  "How do I check my booking status?",
  "How can I cancel my ticket?",
  "What are the available payment methods?",
]

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    })
  }, [messages])

  // Send message to Gemini
  const sendMessage = async (e?: FormEvent, prompt?: string) => {
    e?.preventDefault()

    const message = (prompt ?? input).trim()

    if (!message || loading) return

    setInput("")
    setLoading(true)

    setMessages((prev) => [
      ...prev,
      { role: "user", content: message },
      { role: "assistant", content: "" },
    ])

    try {
      await streamChatMessage({
        message,
        onChunk: (chunk) => {
          setMessages((prev) => {
            const updated = [...prev]
            const lastIndex = updated.length - 1

            updated[lastIndex] = {
              ...updated[lastIndex],
              content: updated[lastIndex].content + chunk,
            }

            return updated
          })
        },
      })
    } catch (error) {
      console.error("Chat error:", error)

      setMessages((prev) => prev.slice(0, -1))

      toast.error(
        error instanceof Error ? error.message : "Unable to get AI response."
      )
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  // Start a new conversation
  const handleNewChat = () => {
    if (loading) return

    setMessages([])
    setInput("")
    inputRef.current?.focus()
  }

  return (
    <div className="flex h-[calc(100dvh-4rem)] min-h-0 flex-col overflow-hidden">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b bg-background px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-xl font-semibold">AI Assistant</h1>
          <p className="text-sm text-muted-foreground">
            Your Railbondhu travel assistant.
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          disabled={loading || messages.length === 0}
          className="rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          New Chat
        </button>
      </header>

      {/* Scrollable Messages */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
          {messages.length === 0 ? (
            <div className="flex min-h-[calc(100dvh-16rem)] flex-col items-center justify-center text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
                <Bot className="size-9 text-primary" />
              </div>

              <h2 className="text-2xl font-semibold">How can I help you?</h2>

              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Ask me anything about train tickets, bookings, payments, or your
                Railbondhu journey.
              </p>

              {/* Starter Prompts */}
              <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={loading}
                    onClick={() => sendMessage(undefined, prompt)}
                    className="flex items-center gap-3 rounded-xl border p-4 text-left text-sm transition-colors hover:bg-muted disabled:opacity-50"
                  >
                    <Sparkles className="size-4 shrink-0 text-primary" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Bot className="size-4 text-primary" />
                  </div>
                )}

                <div
                  className={`max-w-[90%] overflow-hidden rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[80%] ${
                    message.role === "user"
                      ? "bg-primary whitespace-pre-wrap text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  {message.content ? (
                    message.role === "assistant" ? (
                      <div className="prose prose-sm dark:prose-invert prose-p:my-2 prose-headings:mb-2 prose-headings:mt-4 prose-ul:my-2 prose-ol:my-2 prose-li:my-1 prose-strong:font-semibold prose-pre:overflow-x-auto max-w-none break-words">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      message.content
                    )
                  ) : loading && message.role === "assistant" ? (
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <LoaderCircle className="size-4 animate-spin" />
                      Thinking...
                    </span>
                  ) : null}
                </div>

                {message.role === "user" && (
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    <User className="size-4" />
                  </div>
                )}
              </div>
            ))
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Fixed Bottom Input */}
      <footer className="sticky bottom-0 z-20 shrink-0 border-t bg-background px-4 py-3 sm:px-6 sm:py-4">
        <form onSubmit={sendMessage}>
          <div className="mx-auto flex max-w-4xl items-center gap-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Railbondhu AI..."
              disabled={loading}
              className="h-12 min-w-0 flex-1 rounded-xl border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle className="size-5 animate-spin" />
              ) : (
                <Send className="size-5" />
              )}
            </button>
          </div>

          <p className="mt-2 text-center text-xs text-muted-foreground">
            Railbondhu AI can make mistakes. Please verify important
            information.
          </p>
        </form>
      </footer>
    </div>
  )
}
