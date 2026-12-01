
"use client"

import { ArrowRight, LockKeyhole, Minus, Plus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

const paymentMethods = [
  {
    category: "Mobile banking",
    subtitle: "Pay from your wallet",
    methods: [
      { name: "bKash", image: "/images/bkash_logo.png" },
      { name: "Nagad", image: "/images/nagad_logo.png" },
      { name: "Rocket", image: "/images/rocket_logo.png" },
    ],
  },
  {
    category: "Cards",
    subtitle: "Visa, Mastercard, Amex",
    methods: [
      { name: "Visa", image: "/images/photo_visa.png" },
      { name: "Mastercard", image: "/images/photo_mastercard.png" },
      { name: "Amex", image: "/images/photo_amex.png" },
    ],
  },
]

const faqs = [
  {
    question: "Is my seat guaranteed once I pay?",
    answer:
      "Yes. Seats are held for you the moment you continue to payment, and we never sell more seats than a class has. If payment fails or you cancel, the seats are released for others.",
  },
  {
    question: "What is a PNR?",
    answer:
      "PNR stands for Passenger Name Record. It is a unique booking reference number associated with your train ticket. You can use it to find your booking details.",
  },
  {
    question: "Which payment methods are supported?",
    answer:
      "You can pay securely using mobile banking services such as bKash, Nagad and Rocket, along with Visa, Mastercard, American Express and supported net banking services.",
  },
  {
    question: "How many seats can I book at once?",
    answer:
      "You can select multiple seats in one booking, subject to the current booking limit and available seats for your selected train.",
  },
  {
    question: "Can I pick my coach and seat number?",
    answer:
      "Yes. You can choose your preferred coach and available seat numbers during the seat selection process.",
  },
  {
    question: "How can I get real-time help?",
    answer:
      "You can contact our help centre or use RailBondhu AI for assistance with bookings, payments and travel-related questions.",
  },
]

export default function PaymentAndHelpPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(0)

  return (
    <main className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 md:px-8 lg:px-12 lg:py-12 xl:px-14">

        {/* PAYMENT METHODS */}
        <section className="grid grid-cols-1 gap-8 md:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h1 className="max-w-[350px] text-3xl leading-[1.12] font-medium tracking-[-1.3px] sm:text-4xl lg:text-5xl">
              Pay the way you
              <br />
              already pay.
            </h1>

            <p className="mt-3 max-w-[330px] text-xs leading-[1.8] text-muted-foreground sm:text-sm">
              Every payment runs through SSLCommerz and is verified on our
              server before your seat is confirmed. No card details or PINs ever
              reach RailBondhu.
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <LockKeyhole size={14} />
              Secured by SSLCommerz
            </div>
          </div>

          {/* Payment Grid */}
          <div>
            {paymentMethods.map((group) => (
              <div
                key={group.category}
                className="grid grid-cols-[105px_minmax(0,1fr)] border-t border-border sm:grid-cols-[125px_minmax(0,1fr)]"
              >
                <div className="py-4 pr-2 sm:pr-3">
                  <h3 className="text-xs font-medium sm:text-sm">
                    {group.category}
                  </h3>
                  <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground sm:text-xs">
                    {group.subtitle}
                  </p>
                </div>

                {/* Payment Logos */}
                <div className="grid grid-cols-3">
                  {group.methods.map((method) => (
                    <div
                      key={method.name}
                      className="flex min-w-0 items-center justify-center border-l border-border px-2 py-3 sm:px-3"
                    >
                      <div className="relative flex h-12 w-full max-w-[100px] items-center justify-center sm:h-14 sm:max-w-[115px]">
                        <Image
                          src={method.image}
                          alt={`${method.name} payment logo`}
                          fill
                          sizes="(max-width: 640px) 90px, 115px"
                          className="object-contain p-1"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Net Banking */}
            <div className="flex flex-wrap items-center gap-2 border-t border-border py-3 sm:gap-3">
              <span className="text-xs font-medium">Net banking</span>
              <span className="text-[10px] text-muted-foreground sm:text-xs">
                From most Bangladeshi banks, on the same secure page.
              </span>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="mt-20 grid grid-cols-1 gap-8 md:mt-24 md:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-[10px] font-medium tracking-wide text-emerald-700 uppercase dark:text-emerald-400">
              Help centre
            </p>

            <h2 className="mt-2 max-w-[350px] text-3xl leading-[1.12] font-medium tracking-[-1.2px] sm:text-4xl lg:text-5xl">
              Frequently asked
              <br />
              questions
            </h2>

            <p className="mt-3 max-w-[300px] text-xs leading-[1.8] text-muted-foreground sm:text-sm">
              Can't find an answer? Your booking details and PNR are always in
              My bookings.
            </p>

            <Link
              href="/my-bookings"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 transition hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              Go to My bookings
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* FAQ Accordion */}
          <div>
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index

              return (
                <div key={faq.question} className="border-b border-border">
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left"
                  >
                    <span className="text-xs font-medium sm:text-sm">
                      {faq.question}
                    </span>

                    {isOpen ? (
                      <Minus
                        size={16}
                        className="shrink-0 text-muted-foreground"
                      />
                    ) : (
                      <Plus
                        size={16}
                        className="shrink-0 text-muted-foreground"
                      />
                    )}
                  </button>

                  {isOpen && (
                    <div className="pr-8 pb-4">
                      <p className="text-xs leading-[1.8] text-muted-foreground sm:text-sm">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* BOOKING CTA */}
        <section className="relative mt-20 pt-3 pb-5 sm:mt-24 lg:mt-28">
          {/* Train Image */}
          <div className="relative ml-auto aspect-[16/9] w-full overflow-hidden rounded-lg bg-muted sm:aspect-[1.45/1] sm:w-[68%]">
            <Image
              src="/images/Photo_Subarna.png"
              alt="Passenger train at a railway station in Bangladesh"
              fill
              sizes="(max-width: 640px) 100vw, 68vw"
              className="object-cover"
            />
          </div>

          {/* Booking Card */}
          <div className="relative z-10 -mt-20 ml-0 w-full max-w-[390px] rounded-lg border border-border bg-card p-6 text-card-foreground shadow-sm sm:absolute sm:top-1/2 sm:left-0 sm:mt-0 sm:-translate-y-1/2 sm:p-7">
            <p className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
              Book your next trip
            </p>

            <h2 className="mt-3 text-2xl leading-[1.12] font-medium tracking-[-0.8px] sm:text-3xl">
              Skip the queue at
              <br />
              the counter.
            </h2>

            <p className="mt-3 max-w-[280px] text-xs leading-[1.8] text-muted-foreground sm:text-sm">
              See live seats in every class, pay through SSLCommerz and get your
              PNR in minutes.
            </p>

            {/* CTA Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href="/trains"
                className="inline-flex items-center gap-2 rounded-md bg-emerald-800 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                Search trains
                <ArrowRight size={14} />
              </Link>

              <Link
                href="/ai-assistant"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 transition hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Ask RailBondhu AI
                <ArrowRight size={13} />
              </Link>
            </div>

            {/* Starting Price */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <span className="text-sm font-medium">From ৳695</span>
              <span className="text-[10px] text-muted-foreground sm:text-xs">
                Shovan Chair, Dhaka → Cox's Bazar
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
