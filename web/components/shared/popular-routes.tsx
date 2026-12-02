import Image from "next/image"
import Link from "next/link"

const popularRoutes = [
  {
    title: "Dhaka → Chattogram",
    bangla: "ঢাকা → চট্টগ্রাম",
    description: "Subarna, Sonar Bangla · from 5h 10m",
    image: "/images/Photo_1.png",
    href: "/trains?origin=Dhaka&destination=Chattogram",
    className: "large-card",
  },
  {
    title: "Dhaka → Cox's Bazar",
    bangla: "ঢাকা → কক্সবাজার",
    description: "Overnight to the sea · 8h 50m",
    image: "/images/Photo_2.png",
    href: "/trains?origin=Dhaka&destination=Cox%27s+Bazar",
    className: "wide-card",
  },
  {
    title: "Dhaka → Sylhet",
    bangla: "ঢাকা → সিলেট",
    description: "Through tea country · 6h 40m",
    image: "/images/Photo_3.png",
    href: "/trains?origin=Dhaka&destination=Sylhet",
    className: "small-card",
  },
  {
    title: "Dhaka → Rajshahi",
    bangla: "ঢাকা → রাজশাহী",
    description: "Silk City Express · 6h 15m",
    image: "/images/Photo_4.png",
    href: "/trains?origin=Dhaka&destination=Rajshahi",
    className: "small-card",
  },
]

function RouteCard({ route }: { route: (typeof popularRoutes)[number] }) {
  return (
    <Link
      href={route.href}
      className="group relative block h-full min-h-[200px] overflow-hidden rounded-xl bg-muted"
    >
      <Image
        src={route.image}
        alt={route.title}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 40vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-white">
        <h3 className="text-lg leading-tight font-medium sm:text-xl">
          {route.title}
        </h3>
        <p className="mt-1 text-xs text-white/80">{route.bangla}</p>
        <p className="mt-1.5 text-xs text-white/75">{route.description}</p>
      </div>
    </Link>
  )
}

export function PopularRoutes() {
  return (
    <section className="bg-background px-5 py-16 sm:px-8 lg:px-16 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-8 flex items-end justify-between gap-6">
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-wider text-emerald-800 uppercase dark:text-emerald-400">
              Popular Routes
            </p>

            <h2 className="max-w-md text-3xl leading-[1.15] font-semibold tracking-tight text-foreground sm:text-4xl">
              Where are you heading today?
            </h2>

            <div className="mt-4 h-0.5 w-4 bg-pink-500" />
          </div>

          <Link
            href="/routes"
            className="mb-1 flex shrink-0 items-center gap-2 text-xs font-medium text-emerald-800 transition-colors hover:text-emerald-600 dark:text-emerald-400"
          >
            All routes
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Route cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Left card */}
          <div className="h-full min-h-[420px]">
            <RouteCard route={popularRoutes[0]} />
          </div>

          {/* Right cards */}
          <div className="grid grid-cols-2 grid-rows-2 gap-4">
            <div className="col-span-2 min-h-[200px]">
              <RouteCard route={popularRoutes[1]} />
            </div>

            <div className="min-h-[200px]">
              <RouteCard route={popularRoutes[2]} />
            </div>

            <div className="min-h-[200px]">
              <RouteCard route={popularRoutes[3]} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
