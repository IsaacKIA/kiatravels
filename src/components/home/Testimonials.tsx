import Image from "next/image";
import Link from "next/link";
import { Briefcase, CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";

const caseBenchmarks = [
  {
    division: "Work Abroad • Europe & GCC",
    title: "Trade Verification & Work Permit File",
    corridor: "Czechia, Germany & UAE",
    image: "/images/Travel Abroad (2).png",
    summary:
      "Passport validity check, Police CID clearance, trade/experience verification, and direct employer contract briefing before any embassy or visa booking.",
    tag: "Employer-Verified Intake",
    href: "/jobs",
  },
  {
    division: "Study Abroad • UK & Canada",
    title: "Admissions & 28-Day Funds Audit",
    corridor: "UK, Canada & Germany",
    image: "/images/Student.png",
    summary:
      "Course and sponsor eligibility check, CAS/LOA offer preparation, 28-day bank statement review, and UKVI credibility interview coaching.",
    tag: "Audit Before Submission",
    href: "/study-abroad",
  },
  {
    division: "Skilled Mobility • Germany",
    title: "Degree ECA & Chancenkarte Dossier",
    corridor: "Berlin & German States",
    image: "/images/Germany.png",
    summary:
      "Anabin/ZAB degree verification, points calculation, blocked-account planning, and clean embassy appointment packaging.",
    tag: "Points & Document Check",
    href: "/work-abroad",
  },
];

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white py-20 sm:py-28">
      <div className="pointer-events-none absolute top-0 left-1/4 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-blue-400/8 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
              <span>How Our Desks Handle Real Files</span>
            </div>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Clear process.{" "}
              <span className="gradient-text-gold">Zero guesswork.</span>
            </h2>
          </div>
          <Link
            href="/track"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 underline underline-offset-4 hover:text-ink"
          >
            <span>Already a client? Track your file live</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* 3 Real Case-Handling Cards */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {caseBenchmarks.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="photo-card-glow group flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-white shadow-lg"
            >
              <div>
                {/* Real Photo Cover */}
                <div className="relative h-44 w-full overflow-hidden">
                  <Image
                    src={item.image}
                    alt={`${item.title} — ${item.corridor}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="photo-card-img object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/90 via-[#0f172a]/25 to-transparent" />

                  <div className="absolute top-3.5 left-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                      <CheckCircle2 className="h-3 w-3" />
                      {item.tag}
                    </span>
                  </div>

                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                    <span className="text-xs font-bold text-amber-300">{item.corridor}</span>
                  </div>
                </div>

                {/* Case Details */}
                <div className="p-6">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    {item.division}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-ink group-hover:text-amber-800 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-charcoal-soft">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-line/60 bg-slate-50/70 px-6 py-4 text-xs font-bold text-ink group-hover:text-amber-800">
                <span className="inline-flex items-center gap-2">
                  <Briefcase className="h-3.5 w-3.5 text-amber-700" />
                  <span>Explore Pathway</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
