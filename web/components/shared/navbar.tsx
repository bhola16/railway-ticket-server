"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAppTheme } from "@/components/theme-provider"
import { authClient } from "@/lib/auth-client"
import {
  Menu,
  Moon,
  Sun,
  TrainFront,
  X,
  UserRound,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"

const navLinks = [
  { name: "Search Trains", href: "/trains" },
  { name: "Popular Routes", href: "/routes" },
  { name: "How It Works", href: "/how-it-works" },
  { name: "Help", href: "/help" },
]

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const { theme, setTheme } = useAppTheme()
  const { data: session, isPending } = authClient.useSession()
  const router = useRouter()

  const user = session?.user

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  const handleSignOut = async () => {
    await authClient.signOut()
    setProfileOpen(false)
    setIsOpen(false)
    router.push("/sign-in")
    router.refresh()
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U"

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <TrainFront size={23} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight text-foreground">
            Rail<span className="text-emerald-600">bondhu</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-emerald-600"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-border text-foreground transition-colors hover:bg-accent"
          >
            {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {!isPending && (
            <>
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>

                  {/* Profile Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setProfileOpen(!profileOpen)}
                      aria-expanded={profileOpen}
                      className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 transition-colors hover:bg-accent"
                    >
                      <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-emerald-600 text-xs font-bold text-white">
                        {user.image ? (
                          <Image
                            src={user.image}
                            alt={user.name || "Profile"}
                            width={32}
                            height={32}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          initials
                        )}
                      </div>

                      <span className="max-w-28 truncate text-sm font-semibold">
                        {user.name}
                      </span>

                      <ChevronDown
                        size={16}
                        className={`transition-transform ${
                          profileOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {profileOpen && (
                      <div className="absolute top-full right-0 mt-3 w-64 rounded-xl border border-border bg-card p-2 shadow-xl">
                        <div className="border-b border-border px-3 py-3">
                          <p className="truncate text-sm font-semibold">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>

                        <Link
                          href="/dashboard/profile"
                          onClick={() => setProfileOpen(false)}
                          className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-accent"
                        >
                          <UserRound size={18} />
                          My Profile
                        </Link>

                        <button
                          onClick={handleSignOut}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          <LogOut size={18} />
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href="/sign-in"
                    className="rounded-lg px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/sign-up"
                    className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-border text-foreground transition-colors hover:bg-accent"
          >
            {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-background px-4 pt-3 pb-5 shadow-lg lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-emerald-600"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="mt-4 border-t border-border pt-4">
            {!isPending && (
              <>
                {user ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 rounded-lg bg-accent/50 p-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-600 text-sm font-bold text-white">
                        {user.image ? (
                          <Image
                            src={user.image}
                            alt={user.name || "Profile"}
                            width={40}
                            height={40}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          initials
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-colors hover:bg-accent"
                    >
                      <LayoutDashboard size={18} />
                      Dashboard
                    </Link>

                    <Link
                      href="/profile"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-colors hover:bg-accent"
                    >
                      <UserRound size={18} />
                      My Profile
                    </Link>

                    <button
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <LogOut size={18} />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/sign-in"
                      onClick={() => setIsOpen(false)}
                      className="rounded-lg border border-border px-4 py-3 text-center text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                    >
                      Sign In
                    </Link>

                    <Link
                      href="/sign-up"
                      onClick={() => setIsOpen(false)}
                      className="rounded-lg bg-emerald-600 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
