"use client";

const MAPS_SHARE_URL = "https://share.google/IRgDACbz4B0GmbBnz";
const MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=25.6132683,79.1946402&z=16&output=embed";

const KEY_STATS = [
  { label: "Google Rating", value: "3.9 / 5", detail: "41 Reviews" },
  { label: "Open Daily", value: "10 AM – 11 PM", detail: "Monday – Sunday" },
  { label: "Price Range", value: "₹200–1,400", detail: "Per person" },
  { label: "Cuisine", value: "Vegetarian", detail: "Dine-in · Takeaway" },
] as const;

const DINING_HIGHLIGHTS = [
  {
    title: "Service Options",
    items: ["Dine-in with table service", "Takeaway", "Drive-through"],
  },
  {
    title: "Offerings",
    items: [
      "Vegetarian options only",
      "All you can eat",
      "Quick bite & small plates",
    ],
  },
  {
    title: "Dining & Highlights",
    items: ["Lunch & Dinner", "Great dessert", "Solo dining & groups"],
  },
] as const;

const AMENITY_GROUPS = [
  {
    title: "Parking & Access",
    items: [
      "Free parking lot",
      "Free street parking",
      "Wheelchair-accessible toilet",
    ],
  },
  {
    title: "Atmosphere & Amenities",
    items: [
      "Casual dining atmosphere",
      "Good for kids & small gatherings",
      "Restroom available · Typical visit 30 min – 3.5 hr",
    ],
  },
] as const;

export default function PlaceDetailsSection() {
  return (
    <div className="relative z-20 w-full bg-[#090909] text-white">
      {/* Subtle top transition gradient from canvas */}
      <div className="pointer-events-none h-24 w-full bg-gradient-to-b from-black to-[#090909]" />

      <div className="mx-auto max-w-6xl px-6 pb-24 sm:px-10 lg:px-14">
        {/* Overview */}
        <section
          id="overview"
          className="scroll-mt-24 border-b border-white/10 pb-20"
        >
          <p className="text-[11px] font-medium tracking-[0.28em] text-white/50 uppercase">
            Garautha, Uttar Pradesh
          </p>
          <h1 className="mt-4 font-serif text-4xl font-light tracking-[0.03em] text-white/95 sm:text-5xl lg:text-6xl">
            The Golden King Palace
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed font-light text-white/65 sm:text-base">
            A vegetarian restaurant and gathering space in Garautha offering
            dine-in, takeaway, and drive-through service every day from 10 AM to
            11 PM.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {KEY_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-6 backdrop-blur-md"
              >
                <p className="text-[10px] font-medium tracking-[0.22em] text-white/50 uppercase">
                  {stat.label}
                </p>
                <p className="mt-2.5 font-serif text-2xl font-light text-white/95 tabular-nums sm:text-[1.65rem]">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-light text-white/55">
                  {stat.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Dining & Offerings */}
        <section
          id="dining"
          className="scroll-mt-24 border-b border-white/10 py-20"
        >
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-medium tracking-[0.28em] text-white/50 uppercase">
                Experience
              </p>
              <h2 className="mt-3 font-serif text-3xl font-light tracking-[0.03em] text-white/95 sm:text-4xl">
                Dining &amp; Offerings
              </h2>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {DINING_HIGHLIGHTS.map((group) => (
              <article
                key={group.title}
                className="rounded-2xl border border-white/10 bg-white/[0.025] p-6 transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.04]"
              >
                <h3 className="text-xs font-medium tracking-[0.22em] text-white/85 uppercase">
                  {group.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm font-light text-white/70"
                    >
                      <span
                        className="h-1 w-1 shrink-0 rounded-full bg-white/50"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Amenities */}
        <section
          id="amenities"
          className="scroll-mt-24 border-b border-white/10 py-20"
        >
          <p className="text-[11px] font-medium tracking-[0.28em] text-white/50 uppercase">
            Comfort
          </p>
          <h2 className="mt-3 font-serif text-3xl font-light tracking-[0.03em] text-white/95 sm:text-4xl">
            Amenities &amp; Accessibility
          </h2>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {AMENITY_GROUPS.map((group) => (
              <article
                key={group.title}
                className="rounded-2xl border border-white/10 bg-white/[0.025] p-6 sm:p-7"
              >
                <h3 className="text-xs font-medium tracking-[0.22em] text-white/85 uppercase">
                  {group.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm font-light text-white/70"
                    >
                      <span
                        className="h-1 w-1 shrink-0 rounded-full bg-white/50"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Location & Hours */}
        <section id="visit" className="scroll-mt-24 pt-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-medium tracking-[0.28em] text-white/50 uppercase">
                Visit Us
              </p>
              <h2 className="mt-3 font-serif text-3xl font-light tracking-[0.03em] text-white/95 sm:text-4xl">
                Location &amp; Hours
              </h2>

              <dl className="mt-8 space-y-6 border-t border-white/10 pt-8 text-sm">
                <div>
                  <dt className="text-[10px] font-medium tracking-[0.22em] text-white/50 uppercase">
                    Address
                  </dt>
                  <dd className="mt-2 font-light text-white/85">
                    J57V+8V2, Garautha
                    <br />
                    Uttar Pradesh 284202, India
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-medium tracking-[0.22em] text-white/50 uppercase">
                    Opening Hours
                  </dt>
                  <dd className="mt-2 font-light text-white/85">
                    Monday – Sunday: 10:00 AM – 11:00 PM
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-medium tracking-[0.22em] text-white/50 uppercase">
                    Typical Rating
                  </dt>
                  <dd className="mt-2 font-light text-white/75">
                    3.9 ★ on Google (41 reviews) · 3.8 / 5 on Justdial (42 votes)
                  </dd>
                </div>
              </dl>

              <a
                href={MAPS_SHARE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-9 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/[0.06] px-6 py-3 text-[11px] font-medium tracking-[0.22em] text-white uppercase transition-all duration-300 hover:border-white/50 hover:bg-white hover:text-black"
              >
                <span>Open in Google Maps</span>
                <svg
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 11L11 5" />
                  <path d="M6 5h5v5" />
                </svg>
              </a>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.03] lg:col-span-7">
              <iframe
                title="The Golden King Palace Location on Google Maps"
                src={MAPS_EMBED_URL}
                className="h-[340px] w-full grayscale-[0.45] invert-[0.9] contrast-[0.95] sm:h-[400px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>

        {/* Minimal Footer */}
        <footer className="mt-24 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs font-light text-white/45 sm:flex-row sm:items-center">
          <p className="font-serif tracking-[0.2em] text-white/70 uppercase">
            The Golden King Palace
          </p>
          <p>J57V+8V2, Garautha, Uttar Pradesh 284202 · Open Daily 10 AM – 11 PM</p>
        </footer>
      </div>
    </div>
  );
}
