import Link from "next/link"
import { TrainFront } from "lucide-react"

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  description: string
  footerText: string
  footerLinkText: string
  footerLink: string
}

export function AuthLayout({
  children,
  title,
  description,
  footerText,
  footerLinkText,
  footerLink,
}: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <TrainFront size={25} />
          </div>
          <span className="text-2xl font-bold tracking-tight">
            Rail<span className="text-emerald-600">bondhu</span>
          </span>
        </Link>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          </div>

          {children}

          <p className="mt-7 text-center text-sm text-muted-foreground">
            {footerText}{" "}
            <Link
              href={footerLink}
              className="font-semibold text-emerald-600 hover:text-emerald-700"
            >
              {footerLinkText}
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Railbondhu. All rights reserved.
        </p>
      </div>
    </main>
  )
}
