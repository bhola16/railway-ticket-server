import { Footer } from "@/components/shared/footer"
import { HeroSection } from "@/components/shared/hero"
import KamalapurPage from "@/components/shared/KamlapurPage"
import PaymentAndHelpPage from "@/components/shared/PaymentAndHelpPage"
import { PopularRoutes } from "@/components/shared/popular-routes"

export default function Page() {
  return (
    <main>
      <HeroSection />
      <PopularRoutes />
      <KamalapurPage />
      <PaymentAndHelpPage />
      <Footer />
    </main>
  )
}
