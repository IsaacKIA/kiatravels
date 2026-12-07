import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, PhoneCall, MessageCircle } from "lucide-react";
import PageHero from "@/components/PageHero";
import TrackPageView from "@/components/TrackPageView";
import TrackLookupClient from "@/components/TrackLookupClient";
import { buildWhatsAppLink, siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Track Your Application Status | KIA-Start Up Consult",
  description:
    "Verify the live status of your KIA-Start Up Consult work abroad, study abroad, visa, or flight booking file using your Client Reference ID and phone number.",
  alternates: { canonical: "/track" },
};

export default function TrackPage() {
  return (
    <>
      <TrackPageView eventName="track_page_view" />

      <PageHero
        kicker="Client Transparency Portal"
        title="Track your application live."
        description="Enter your official KIA-Start Up Consult Client Reference ID (e.g. KSC-000001) and registered phone number to view real-time milestones from our case management system."
        primaryCta={{
          label: "Speak to Case Advisor",
          href: buildWhatsAppLink("Hi KIA Consult, I would like an update on my file."),
          external: true,
        }}
        secondaryCta={{ label: "Submit New Enquiry", href: "/contact" }}
      />

      <main className="bg-[#fafaf9] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <TrackLookupClient />

          {/* Transparency & Anti-Scam Trust Box */}
          <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-amber-200 bg-amber-50/70 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
              <div className="space-y-2 text-xs leading-relaxed text-amber-950 sm:text-sm">
                <p className="font-bold">Don&rsquo;t have a KSC Reference ID yet?</p>
                <p>
                  If you submitted an online enquiry (Ref: <span className="font-mono font-bold">KIA-...</span>) and have not yet completed intake registration at our Techiman office or via WhatsApp, contact our desk directly so an advisor can assign your <span className="font-mono font-bold">KSC-</span> client file number.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={`tel:${siteConfig.phoneLocalHref}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-bold text-ink hover:bg-amber-100/50"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-amber-700" />
                    <span>{siteConfig.phoneLocal}</span>
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-charcoal"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Contact Advisory Desk</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
