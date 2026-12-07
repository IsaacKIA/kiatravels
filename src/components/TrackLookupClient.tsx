"use client";

import { useState, type FormEvent } from "react";
import {
  Search,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
  MessageCircle,
  ShieldCheck,
  FileCheck2,
} from "lucide-react";
import { buildWhatsAppLink, siteConfig } from "@/data/site";

type TrackResult = {
  ok?: boolean;
  client_ref?: string;
  client_name?: string;
  service_type?: string;
  target_country?: string;
  current_stage?: string;
  status?: string;
  updated_at?: string;
  next_step?: string;
  advisor_note?: string;
  cases?: Array<{
    case_ref?: string;
    service_type?: string;
    target_country?: string;
    current_stage?: string;
    status?: string;
    updated_at?: string;
    next_step?: string;
  }>;
  error?: string;
};

export default function TrackLookupClient() {
  const [clientRef, setClientRef] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "found" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<TrackResult | null>(null);

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    if (!clientRef.trim() || !phone.trim()) {
      setStatus("error");
      setErrorMsg("Please enter both your Client Reference ID (e.g. KSC-000001) and your registered phone number.");
      return;
    }

    setStatus("loading");
    setErrorMsg(null);
    setResult(null);

    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_ref: clientRef.trim().toUpperCase(),
          phone: phone.trim(),
        }),
      });
      const data = (await res.json()) as TrackResult;
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(
          data.error ?? "No matching client record found. Please check your Reference ID and Phone Number."
        );
        return;
      }
      setResult(data);
      setStatus("found");
    } catch {
      setStatus("error");
      setErrorMsg("Unable to reach status verification right now. Please try again or message our WhatsApp desk.");
    }
  }

  const casesList =
    result?.cases && result.cases.length > 0
      ? result.cases
      : result
        ? [
            {
              case_ref: result.client_ref,
              service_type: result.service_type,
              target_country: result.target_country,
              current_stage: result.current_stage,
              status: result.status,
              updated_at: result.updated_at,
              next_step: result.next_step,
            },
          ]
        : [];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-xl">
        <div className="border-b border-line bg-slate-50/80 px-6 py-5 sm:px-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Live KIA-ISMS Client Portal
              </span>
              <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                Verify Your Application Progress
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Encrypted Lookup
            </span>
          </div>
        </div>

        <form onSubmit={handleLookup} noValidate className="p-6 sm:p-9">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="client-ref" className="text-xs font-bold uppercase tracking-wider text-ink">
                Client Reference ID *
              </label>
              <input
                id="client-ref"
                type="text"
                required
                placeholder="e.g. KSC-000001"
                value={clientRef}
                onChange={(e) => setClientRef(e.target.value)}
                className="focus-ring mt-1.5 w-full rounded-xl border border-line bg-slate-50/70 px-4 py-3 font-mono text-sm font-semibold uppercase text-ink outline-none focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="track-phone" className="text-xs font-bold uppercase tracking-wider text-ink">
                Registered Phone / WhatsApp *
              </label>
              <input
                id="track-phone"
                type="tel"
                required
                placeholder="e.g. 024 133 2246 or +233..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="focus-ring mt-1.5 w-full rounded-xl border border-line bg-slate-50/70 px-4 py-3 text-sm text-ink outline-none focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="focus-ring shimmer-btn mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:scale-[1.01] disabled:opacity-70"
          >
            {status === "loading" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span>{status === "loading" ? "Checking Official Record..." : "Check Application Status"}</span>
          </button>

          <p className="mt-3 text-center text-[11px] text-charcoal-soft">
            Supports all Ghanaian phone formats (<span className="font-mono">0244...</span>,{" "}
            <span className="font-mono">+233...</span>, <span className="font-mono">233...</span>).
          </p>
        </form>

        {status === "error" && errorMsg && (
          <div className="mx-6 mb-7 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-relaxed text-rose-900 sm:mx-9">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-bold">Record Not Found</p>
              <p className="mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {status === "found" && result && (
          <div className="border-t border-line bg-emerald-50/40 p-6 sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Verified Active Record
                  </p>
                  <h3 className="font-display text-lg font-bold text-ink">
                    {result.client_name ? `${result.client_name} · ` : ""}
                    {result.client_ref ?? clientRef.toUpperCase()}
                  </h3>
                </div>
              </div>
              {result.updated_at && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 border border-line">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  Updated: {new Date(result.updated_at).toLocaleDateString("en-GB")}
                </span>
              )}
            </div>

            <div className="mt-6 space-y-4">
              {casesList.map((c, idx) => (
                <div
                  key={c.case_ref ?? idx}
                  className="rounded-2xl border border-line bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-3">
                    <div className="flex items-center gap-2">
                      <FileCheck2 className="h-4 w-4 text-amber-700" />
                      <span className="font-mono text-xs font-bold text-ink">
                        {c.case_ref ?? result.client_ref ?? "Active Case"}
                      </span>
                      {c.service_type && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-charcoal">
                          {c.service_type}
                        </span>
                      )}
                      {c.target_country && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          {c.target_country}
                        </span>
                      )}
                    </div>
                    {(c.status || c.current_stage) && (
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                        {c.current_stage ?? c.status}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-charcoal sm:grid-cols-2">
                    {c.status && (
                      <p>
                        <strong className="text-ink">Case Status:</strong> {c.status}
                      </p>
                    )}
                    {c.updated_at && (
                      <p>
                        <strong className="text-ink">Last Updated:</strong>{" "}
                        {new Date(c.updated_at).toLocaleString("en-GB", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    )}
                  </div>

                  {c.next_step && (
                    <p className="mt-3 rounded-xl bg-amber-50/70 p-3 text-xs text-amber-950">
                      <strong>Next Action:</strong> {c.next_step}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-charcoal-soft">
                Questions about this milestone? Speak directly with our desk on{" "}
                <strong className="text-ink">{siteConfig.phoneLocal}</strong>.
              </p>
              <a
                href={buildWhatsAppLink(
                  `Hello KIA Consult, I checked my status on the portal for Ref: ${result.client_ref ?? clientRef.toUpperCase()} and have a quick question.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#20bd5a]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Ask Advisor on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
