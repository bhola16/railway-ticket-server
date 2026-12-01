"use client"

import { useAppTheme } from "@/components/theme-provider"
import { Menu, Moon, Sun, TrainFront, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const navLinks = [
  { name: "Search Trains", href: "/trains" },
  { name: "Popular Routes", href: "/routes" },
  { name: "How It Works", href: "/how-it-works" },
  { name: "Help", href: "/help" },
]

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { theme, setTheme } = useAppTheme()

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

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
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 text-foreground transition-colors hover:bg-accent"
          >
            {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
          </button>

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
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 text-foreground transition-colors hover:bg-accent"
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

          {/* Mobile Auth Buttons */}
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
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
        </div>
      )}
    </header>
  )
}
