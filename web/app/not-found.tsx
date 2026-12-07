import { ArrowLeft, Home, TrainFront } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-emerald-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 h-80 w-80 rounded-full bg-emerald-500/5 blur-3xl" />

      <div className="relative w-full max-w-lg space-y-8 text-center">
        {/* Logo */}
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <TrainFront size={23} />
          </div>

          <span className="text-xl font-extrabold">
            Rail<span className="text-emerald-600">bondhu</span>
          </span>
        </Link>

        {/* 404 illustration */}
        <div className="space-y-3">
          <div className="relative">
            <h1 className="text-[120px] leading-none font-black tracking-tighter text-emerald-600 sm:text-[160px]">
              404
            </h1>
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border bg-background px-4 py-1 text-xs font-semibold tracking-[0.2em] whitespace-nowrap text-muted-foreground uppercase shadow-sm">
              Lost on the journey?
            </span>
          </div>

          <div className="space-y-3 pt-4">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Page Not Found
            </h2>

            <p className="mx-auto max-w-sm text-sm leading-7 text-muted-foreground">
              Oops! This destination doesn&apos;t exist. The page may have been
              moved, deleted, or the URL might be incorrect.
            </p>
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="w-full sm:w-auto">
            <Button className="h-11 w-full bg-emerald-600 px-6 text-white hover:bg-emerald-700">
              <Home className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>

          <Link href="/search-trains" className="w-full sm:w-auto">
            <Button variant="outline" className="h-11 w-full px-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Search Trains
            </Button>
          </Link>
        </div>

        {/* Footer */}
        <p className="border-t pt-6 text-xs text-muted-foreground">
          Rail<span className="font-semibold text-emerald-600">bondhu</span> ·
          Your journey, made easier.
        </p>
      </div>
    </main>
  )
}
