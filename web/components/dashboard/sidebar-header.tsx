"use client"

import Link from "next/link"
import { TrainFront, X } from "lucide-react"

import {
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"

export function DashboardSidebarHeader() {
  const { open, setOpen } = useSidebar()

  return (
    <SidebarHeader className="mt-20 flex flex-row items-center justify-between border-b p-3">
      <Link href="/" className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
          <TrainFront size={21} />
        </div>

        <span className="text-lg font-extrabold">
          Rail<span className="text-emerald-600">bondhu</span>
        </span>
      </Link>

      {open && (
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      )}
    </SidebarHeader>
  )
}

export function DashboardSidebarTrigger() {
  const { open } = useSidebar()

  if (open) return null

  return <SidebarTrigger />
}
