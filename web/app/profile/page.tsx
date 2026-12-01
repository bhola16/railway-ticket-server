"use client"

import { useEffect, useState } from "react"
import { authClient } from "@/lib/auth-client"
import {
  UserRound,
  Mail,
  Camera,
  Save,
  Loader2,
  Image as ImageIcon,
} from "lucide-react"

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession()

  const [name, setName] = useState("")
  const [image, setImage] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const user = session?.user

  useEffect(() => {
    if (user) {
      setName(user.name || "")
      setImage(user.image || "")
      setImageUrl(user.image || "")
    }
  }, [user])

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!name.trim()) {
      setError("Name cannot be empty.")
      return
    }

    if (imageUrl.trim() && !/^https?:\/\/.+/i.test(imageUrl.trim())) {
      setError("Please enter a valid image URL.")
      return
    }

    try {
      setLoading(true)

      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: imageUrl.trim() || null,
      })

      if (error) {
        setError(error.message || "Failed to update profile.")
        return
      }

      setImage(imageUrl.trim())
      setSuccess("Your profile has been updated successfully.")
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <UserRound className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-bold">Please sign in</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to view and manage your profile.
        </p>
      </div>
    )
  }

  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage your personal information and profile picture.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <form onSubmit={handleSave} className="space-y-7">
            {/* Profile Image */}
            <div className="flex flex-col items-center gap-4 border-b border-border pb-7 sm:flex-row">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-emerald-600/20 bg-emerald-600/10">
                {imageUrl.trim() ? (
                  <img
                    src={imageUrl}
                    alt="Profile"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none"
                    }}
                  />
                ) : (
                  <span className="text-3xl font-bold text-emerald-600">
                    {initials || "U"}
                  </span>
                )}
              </div>

              <div className="w-full text-center sm:text-left">
                <h2 className="text-lg font-semibold">Profile Picture</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Paste an image URL to update your profile picture.
                </p>

                <div className="relative mt-3">
                  <ImageIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/profile.jpg"
                    className="h-11 w-full rounded-lg border border-border bg-background pr-3 pl-10 text-sm transition outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>
              </div>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium">
                Full Name
              </label>
              <div className="relative">
                <UserRound className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-12 w-full rounded-lg border border-border bg-background pr-4 pl-11 text-sm transition outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            {/* Email - Read Only */}
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="email"
                  type="email"
                  value={user.email}
                  readOnly
                  className="h-12 w-full cursor-not-allowed rounded-lg border border-border bg-muted/50 pr-4 pl-11 text-sm text-muted-foreground outline-none"
                />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Your email address cannot be changed here.
              </p>
            </div>

            {/* Messages */}
            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400"
              >
                {error}
              </p>
            )}

            {success && (
              <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                {success}
              </p>
            )}

            {/* Save */}
            <div className="flex justify-end border-t border-border pt-6">
              <button
                type="submit"
                disabled={loading}
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}
