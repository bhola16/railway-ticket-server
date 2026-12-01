"use client"

import { Lock, TrainFront } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { FaCcAmex, FaCcMastercard, FaCcVisa } from "react-icons/fa6"

interface FooterLink {
  label: string
  href: string
}

interface FooterColumn {
  title: string
  links: FooterLink[]
}

const columns: FooterColumn[] = [
  {
    title: "Travel",
    links: [
      { label: "Search trains", href: "/trains" },
      { label: "My bookings", href: "/bookings" },
      { label: "Create an account", href: "/sign-up" },
    ],
  },
  {
    title: "Popular routes",
    links: [
      { label: "Dhaka → Chattogram", href: "/routes" },
      { label: "Dhaka → Cox's Bazar", href: "/routes" },
      { label: "Dhaka → Sylhet", href: "/routes" },
      { label: "Dhaka → Rajshahi", href: "/routes" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "How it works", href: "/how-it-works" },
      { label: "FAQ", href: "/faq" },
      { label: "Refund policy", href: "/refund-policy" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
    ],
  },
]

const supportLinks: FooterLink[] = [
  { label: "RailBondhu AI · 24/7", href: "/help" },
  { label: "Help centre", href: "/help" },
  { label: "support@railbondhu.com", href: "mailto:support@railbondhu.com" },
]

const socialLinks: FooterLink[] = [
  { label: "Facebook", href: "https://www.facebook.com" },
  { label: "Instagram", href: "https://www.instagram.com" },
  { label: "YouTube", href: "https://www.youtube.com" },
]

const paymentLogos = [
  { src: "/images/bKash_logo.png", alt: "bKash", width: 28, height: 13 },
  { src: "/images/Nagad_logo.png", alt: "Nagad", width: 28, height: 10 },
  { src: "/images/Rocket_logo.png", alt: "Rocket", width: 26, height: 16 },
]




export function Footer() {
  return (
    <footer className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Brand + newsletter */}
        <div className="flex flex-col gap-8 pt-10 pb-8 md:flex-row md:justify-between md:gap-12">
          <div className="max-w-md">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <TrainFront size={22} />
              </span>
              <span className="text-xl font-bold tracking-tight text-foreground">
                RailBondhu
              </span>
            </div>

            <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
              Book intercity train seats across Bangladesh in a few taps.
              Real-time seat availability, secure payment and an instant PNR
              ticket.
            </p>
          </div>

          <div className="w-full max-w-sm md:mt-6">
            <h2 className="text-sm font-semibold text-foreground">
              Eid and holiday rush alerts
            </h2>

            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
              One email when booking opens for the busiest travel days. Nothing
              else.
            </p>

            <form
              onSubmit={(event) => event.preventDefault()}
              className="mt-4 flex gap-2"
            >
              <input
                type="email"
                required
                placeholder="Email address"
                aria-label="Email address"
                className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-emerald-600"
              />

              <button
                type="submit"
                className="h-11 shrink-0 rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-border" />

        {/* Link columns */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 py-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-0">
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-medium text-muted-foreground">
                {column.title}
              </h3>

              <div className="mt-4 flex flex-col gap-3">
                {column.links.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-base text-foreground transition-colors hover:text-emerald-600"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          {/* Support column */}
          <div className="lg:border-l lg:border-border lg:pl-4">
            <h3 className="text-sm font-medium text-muted-foreground">
              Support
            </h3>

            <div className="mt-4 flex flex-col gap-3">
              {supportLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-base text-foreground transition-colors hover:text-emerald-600"
                >
                  {link.label}
                </Link>
              ))}

              <div className="flex flex-wrap gap-4">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-muted-foreground transition-colors hover:text-emerald-600"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border" />

        {/* Payments */}
        <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Payments</span>

            <div className="flex items-center gap-3">
              {paymentLogos.map((logo) => (
                <Image
                  key={logo.alt}
                  src={logo.src}
                  alt={logo.alt}
                  width={logo.width}
                  height={logo.height}
                  className="h-auto w-auto"
                />
              ))}

              <FaCcVisa
                className="h-5 w-auto text-[#1A1F71]"
                aria-label="Visa"
              />
              <FaCcMastercard
                className="h-5 w-auto text-[#EB001B]"
                aria-label="Mastercard"
              />
              <FaCcAmex
                className="h-5 w-auto text-[#016FD0]"
                aria-label="American Express"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Lock size={14} className="shrink-0" />
            <span>Processed by SSLCommerz · No overbooking, ever</span>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="bg-muted">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-1.5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 lg:px-8">
          <p className="text-xs leading-5 text-muted-foreground">
            © 2026 RailBondhu. Independent booking platform, not affiliated with
            Bangladesh Railway.
          </p>

          <p className="text-xs leading-5 text-muted-foreground">
            Photos: Wikimedia Commons contributors (CC BY-SA / CC BY / CC0)
          </p>
        </div>
      </div>
    </footer>
  )
}
