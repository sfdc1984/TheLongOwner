import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  FileDown,
  Link2,
  Mail,
  Share2,
  ShieldAlert,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { ROUTE_LEGS, OWNERSHIP_PASSPORT } from "../data/elevateData";
import {
  buildFieldReportShareUrl,
  getHashQueryParams,
  trackEvent,
} from "../utils/analytics";

interface FieldReportPageProps {
  onNavigateHome: () => void;
  onOpenDiscovery: (discoveryId: string) => void;
  onOpenRoute: () => void;
}

interface FeedbackCard {
  id: string;
  type: "keep" | "change";
  category: string;
  title: string;
  summary: string;
  roadMoment: string;
  evidenceTarget?: { label: string; kind: "discovery" | "route"; id?: string };
}

const WHAT_WORKED = [
  {
    id: "work-sightlines",
    metric: "Bonnet flanks",
    title: "Easy front-width judgement in tight traffic",
    detail:
      "From my seating position, both raised bonnet edges remain visible at most angles — helping me gauge left-front clearance through narrow lanes, toll gates, and highway diversions.",
    linkLabel: "Read DriveLab note",
    kind: "discovery" as const,
    discoveryId: "bonnet-flanks",
  },
  {
    id: "work-economy",
    metric: "20.2 vs 16.0 km/l",
    title: "Predictable, repeatable highway fuel economy",
    detail:
      "Multi-hundred-km NH 44 stretches consistently showed 20.1–20.2 km/l on the MID at a steady 78–82 km/h cruise, while the long-term 4,006 km mixed Trip A settled at 16.0 km/l.",
    linkLabel: "See economy logs",
    kind: "discovery" as const,
    discoveryId: "honda-connect-insights",
  },
  {
    id: "work-seating",
    metric: "7h 34m stint",
    title: "Balanced seating posture across long days",
    detail:
      "The upright eye point paired with a relaxed pedal angle stood out most on the final 406.36 km overnight run from Kurnool to Bengaluru.",
    linkLabel: "Read seating note",
    kind: "discovery" as const,
    discoveryId: "h-point",
  },
  {
    id: "work-clearance",
    metric: "220 mm unladen",
    title: "Zero scrapes across diversions & bridge joints",
    detail:
      "Across 2,563.14 km of logged interstate highways and temporary roadworks with touring luggage, ground clearance and 55-profile tyres handled uneven transitions calmly.",
    linkLabel: "Open NH 44 route",
    kind: "route" as const,
  },
];

const FEEDBACK_CARDS: FeedbackCard[] = [
  {
    id: "keep-sightlines",
    type: "keep",
    category: "Visibility & Packaging",
    title: "Keep the visible, squared-off bonnet edges",
    summary:
      "Please don’t slope the next-generation nose out of sight. Visible front corners make a tangible difference in Indian city lanes and single-lane bypasses.",
    roadMoment: "Repeatedly noticed across toll lanes, ghat bypasses, and Bengaluru residential parking.",
    evidenceTarget: { label: "Bonnet sightlines note", kind: "discovery", id: "bonnet-flanks" },
  },
  {
    id: "keep-tuning",
    type: "keep",
    category: "Powertrain Character",
    title: "Keep the linear, jerk-free city CVT calibration",
    summary:
      "In stop-and-go traffic and gentle highway cruises, the naturally aspirated 1.5L i-VTEC + CVT pairing remains calm, smooth, and predictable without dual-clutch hesitation.",
    roadMoment: "4,006 km mixed Trip A and 8 consecutive highway stints without drivetrain annoyance.",
    evidenceTarget: { label: "Honda Connect log", kind: "discovery", id: "honda-connect-insights" },
  },
  {
    id: "keep-clearance",
    type: "keep",
    category: "Chassis & Ride",
    title: "Keep the tall ground clearance & 215/55 R17 sidewall",
    summary:
      "High-profile tyres paired with 220 mm unladen clearance remove a lot of visual stress on unmarked speed breakers and construction diversions.",
    roadMoment: "Cleared every NH 44 diversion and rural bridge joint between Punjab and Karnataka.",
    evidenceTarget: { label: "NH 44 route log", kind: "route" },
  },
  {
    id: "change-cvt-punch",
    type: "change",
    category: "Highway Overtaking",
    title: "More effortless mid-range punch for brisk highway passes",
    summary:
      "At steady cruise the powertrain feels composed, but quick two-lane overtakes require earlier throttle planning than turbo-petrol or strong-hybrid alternatives.",
    roadMoment: "Most noticeable during loaded overtaking windows across central India corridors.",
  },
  {
    id: "change-app-clarity",
    type: "change",
    category: "Honda Connect UX",
    title: "Clearer trip exports & score transparency in Honda Connect",
    summary:
      "Long-distance owners who track mileage and driving habits would benefit from easy CSV/trip-summary export and clearer explanation of how each app score is weighted.",
    roadMoment: "Manually reconciled 8 individual trip logs after the Nov 2026 Jalandhar–Bengaluru run.",
    evidenceTarget: { label: "Telemetry notes", kind: "discovery", id: "honda-connect-insights" },
  },
];

export function FieldReportPage({
  onNavigateHome,
  onOpenDiscovery,
  onOpenRoute,
}: FieldReportPageProps) {
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);
  const [highlightedCardId, setHighlightedCardId] = useState<string | null>(null);
  const [revealedEmail, setRevealedEmail] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const highwaySum = ROUTE_LEGS.reduce((acc, leg) => acc + leg.distanceKm, 0);
  const localDelta = Number((OWNERSHIP_PASSPORT.expeditionDeltaKm - highwaySum).toFixed(2));
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  // Track view + source attribution (?src=honda | ?src=share | nav | hero) and optional deep-linked card
  useEffect(() => {
    const params = getHashQueryParams();
    const src = params.get("src") || "direct";
    const card = params.get("card") || undefined;

    trackEvent("field_report_view", {
      source: src,
      card_id: card,
    });

    if (card) {
      setHighlightedCardId(card);
      const t = window.setTimeout(() => {
        document.getElementById(card)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 220);
      return () => window.clearTimeout(t);
    }
  }, []);

  // Track browser-initiated printing (Cmd+P / Ctrl+P) as well as our PDF button
  useEffect(() => {
    const onBeforePrint = () => {
      trackEvent("field_report_print_pdf", { trigger: "browser_print" });
    };
    window.addEventListener("beforeprint", onBeforePrint);
    return () => window.removeEventListener("beforeprint", onBeforePrint);
  }, []);

  const handleCopyReportLink = async () => {
    const url = buildFieldReportShareUrl({ src: "share" });
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // fallback silently
    }
    trackEvent("field_report_copy_link", { share_url_src: "share" });
    setCopiedMain(true);
    window.setTimeout(() => setCopiedMain(false), 2200);
  };

  const handleNativeShare = async () => {
    const url = buildFieldReportShareUrl({ src: "share" });
    trackEvent("field_report_native_share", { share_url_src: "share" });
    try {
      await navigator.share({
        title: "Honda Elevate ZX CVT — 25,249 km Independent Field Report",
        text: "Independent Indian owner field report: what worked, what I’d change, and reconciled trip data.",
        url,
      });
    } catch {
      // user dismissed share sheet
    }
  };

  const handlePrintPdf = () => {
    trackEvent("field_report_print_pdf", { trigger: "button" });
    window.print();
  };

  const handleCopyCardLink = async (card: FeedbackCard) => {
    const url = buildFieldReportShareUrl({ src: "share", card: card.id });
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore clipboard errors
    }
    trackEvent("field_report_card_share", {
      card_id: card.id,
      card_type: card.type,
    });
    setCopiedCardId(card.id);
    window.setTimeout(() => setCopiedCardId(null), 2000);
  };

  const handleEvidenceClick = (targetId: string, kind: "discovery" | "route", id?: string) => {
    trackEvent("field_report_evidence_click", {
      target_id: targetId,
      target_kind: kind,
    });
    if (kind === "route") {
      onOpenRoute();
    } else if (id) {
      onOpenDiscovery(id);
    }
  };

  const handleRevealEmail = () => {
    const { emailUserCodes, emailDomainCodes } = OWNERSHIP_PASSPORT.contact;
    const addr =
      String.fromCharCode(...emailUserCodes) +
      String.fromCharCode(64) +
      String.fromCharCode(...emailDomainCodes);
    setRevealedEmail(addr);
    trackEvent("field_report_contact_click", { action: "reveal" });
  };

  const handleCopyEmail = async () => {
    if (!revealedEmail) return;
    try {
      await navigator.clipboard.writeText(revealedEmail);
    } catch {
      // ignore
    }
    trackEvent("field_report_contact_click", { action: "copy" });
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#07090d] text-[#eef2f7] print:bg-white print:text-slate-900 pt-24 pb-20 print:pt-4 print:pb-6">
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 space-y-10 print:space-y-6">
        {/* Top Navigation + Share Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 bg-white/5 text-xs font-medium text-white/85 hover:border-[#e4b04a] hover:text-[#e4b04a] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Journal</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyReportLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 bg-white/5 text-xs font-semibold text-white hover:border-[#e4b04a] transition-colors cursor-pointer"
            >
              {copiedMain ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5 text-[#e4b04a]" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 bg-white/5 text-xs font-semibold text-white hover:border-[#e4b04a] transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-[#e4b04a]" />
                <span>Share</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#e4b04a] text-[#07090d] text-xs font-bold hover:bg-[#f0be5e] transition-colors cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Report Header & Independent Disclosure */}
        <section className="rounded-3xl border border-white/12 bg-[#0d121a] print:bg-white print:border-slate-300 p-5 sm:p-8 space-y-5 print-avoid-break overflow-hidden">
          <div className="inline-flex max-w-full items-center gap-2 px-3 py-1.5 rounded-2xl sm:rounded-full bg-[#e4b04a]/10 border border-[#e4b04a]/35 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.08em] sm:tracking-[0.14em] text-[#e4b04a] print:text-amber-800 print:border-amber-400 print:bg-amber-50 leading-snug">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Independent owner project. Not affiliated with Honda Cars India.</span>
          </div>

          <div className="space-y-2.5">
            <div className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[#9eaab6] print:text-slate-600">
              Owner Field Report • 18 Jan 2024 – Nov 2026
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white print:text-slate-900 leading-[1.06]">
              Honda Elevate ZX CVT:
              <br />
              <span className="text-[#e4b04a] print:text-amber-700">25,249 km</span> Field Report
            </h1>
            <p className="text-sm sm:text-base text-[#b7c2d0] print:text-slate-700 leading-relaxed max-w-2xl">
              A concise, single-owner summary built to be read in two minutes on a phone
              or forwarded cleanly: what worked over {OWNERSHIP_PASSPORT.ownershipDays.toLocaleString("en-IN")} days,
              what I’d change, and the exact trip logs behind each observation.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10 print:border-slate-200 tabular-nums">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9eaab6] print:text-slate-500">
                Vehicle
              </div>
              <div className="text-sm font-semibold text-white print:text-slate-900 mt-0.5">
                2024 Elevate ZX CVT
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9eaab6] print:text-slate-500">
                Odometer
              </div>
              <div className="text-sm font-semibold text-white print:text-slate-900 mt-0.5">
                25,249 km
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9eaab6] print:text-slate-500">
                Cruise / Mixed Avg
              </div>
              <div className="text-sm font-semibold text-white print:text-slate-900 mt-0.5">
                20.2 / 16.0 km/l
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9eaab6] print:text-slate-500">
                Nov 2026 Run
              </div>
              <div className="text-sm font-semibold text-white print:text-slate-900 mt-0.5">
                2,681 km (7 days)
              </div>
            </div>
          </div>

          {/* Visible Owner Contact Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 print:border-slate-200 text-xs">
            <span className="text-[#9eaab6] print:text-slate-600">
              Author: <strong className="text-white print:text-slate-900">TheLongOwner</strong>{" "}
              (single private owner, zero sponsorships)
            </span>
            <div className="flex items-center gap-2 no-print">
              {!revealedEmail ? (
                <button
                  type="button"
                  onClick={handleRevealEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-white hover:border-[#e4b04a] transition-colors cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 text-[#e4b04a]" />
                  <span>Contact Owner</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-white/10 border border-[#e4b04a]/45 text-white">
                  <Mail className="w-3.5 h-3.5 text-[#e4b04a] shrink-0" />
                  <a
                    href={`mailto:${revealedEmail}`}
                    onClick={() => trackEvent("field_report_contact_click", { action: "mailto" })}
                    className="hover:text-[#e4b04a] transition-colors"
                  >
                    {revealedEmail}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="px-2 py-0.5 rounded-full bg-[#e4b04a] text-[#07090d] text-[10px] font-bold cursor-pointer"
                  >
                    {copiedEmail ? "Copied" : "Copy"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 1: WHAT WORKED */}
        <section id="what-worked" className="space-y-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#34A853] print:text-emerald-700">
              Section 01
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white print:text-slate-900 mt-1">
              What Worked Over 25,249 km
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {WHAT_WORKED.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-[#11161f] print:bg-white print:border-slate-300 p-5 flex flex-col justify-between gap-4 print-avoid-break"
              >
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#e4b04a] print:text-amber-700">
                    {item.metric}
                  </div>
                  <h3 className="text-base font-bold text-white print:text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#a8b4c4] print:text-slate-700 leading-relaxed">
                    {item.detail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleEvidenceClick(item.id, item.kind, item.discoveryId)}
                  className="no-print self-start inline-flex items-center gap-1 text-xs font-semibold text-[#e4b04a] hover:underline cursor-pointer"
                >
                  <span>{item.linkLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: WHAT I'D TELL HONDA (KEEP / CHANGE WITH SHAREABLE LINKS) */}
        <section id="tell-honda" className="space-y-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e4b04a] print:text-amber-700">
              Section 02 • Candid Product Feedback
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white print:text-slate-900">
              What I’d Tell Honda
            </h2>
            <p className="text-xs sm:text-sm text-[#9eaab6] print:text-slate-600">
              Specific notes from one owner — not a claim to speak for everyone. Each card
              has its own direct link for easy internal sharing.
            </p>
          </div>

          <div className="space-y-3">
            {FEEDBACK_CARDS.map((card) => {
              const isKeep = card.type === "keep";
              const isHighlighted = highlightedCardId === card.id;
              return (
                <article
                  key={card.id}
                  id={card.id}
                  className={`scroll-mt-24 rounded-2xl border p-5 transition-colors print-avoid-break ${
                    isHighlighted
                      ? "border-[#e4b04a] bg-[#e4b04a]/[0.08]"
                      : isKeep
                      ? "border-white/10 bg-[#11161f] print:bg-white print:border-slate-300"
                      : "border-amber-500/25 bg-[#14151c] print:bg-amber-50/40 print:border-amber-400"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-wider">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border ${
                            isKeep
                              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 print:text-emerald-800"
                              : "border-amber-500/40 bg-amber-500/10 text-amber-300 print:text-amber-800"
                          }`}
                        >
                          {isKeep ? (
                            <ThumbsUp className="w-3 h-3" />
                          ) : (
                            <ThumbsDown className="w-3 h-3" />
                          )}
                          <span>{isKeep ? "Keep" : "Change"}</span>
                        </span>
                        <span className="text-[#9eaab6] print:text-slate-600">
                          {card.category}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-white print:text-slate-900">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#b7c2d0] print:text-slate-700 leading-relaxed">
                        {card.summary}
                      </p>
                      <p className="text-[11px] font-mono text-[#9eaab6] print:text-slate-600 pt-1">
                        Road context: {card.roadMoment}
                      </p>
                    </div>

                    <div className="no-print flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyCardLink(card)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/12 bg-white/[0.04] text-[11px] font-medium text-white/80 hover:border-[#e4b04a] hover:text-[#e4b04a] transition-colors cursor-pointer"
                      >
                        {copiedCardId === card.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy card link</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {card.evidenceTarget && (
                    <button
                      type="button"
                      onClick={() =>
                        handleEvidenceClick(
                          card.id,
                          card.evidenceTarget!.kind,
                          card.evidenceTarget!.id
                        )
                      }
                      className="no-print mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#e4b04a] hover:underline cursor-pointer"
                    >
                      <span>{card.evidenceTarget.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: EVIDENCE & METHODOLOGY */}
        <section id="methodology" className="space-y-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#58a6ff] print:text-blue-700">
              Section 03
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white print:text-slate-900 mt-1">
              Evidence & Methodology
            </h2>
          </div>

          {/* Reconciled Distance Breakdown */}
          <div className="rounded-2xl border border-white/10 bg-[#11161f] print:bg-white print:border-slate-300 p-5 space-y-4 print-avoid-break">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white print:text-slate-900">
              Odometer Reconciliation (Nov 2026 Run)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-white/10 print:border-slate-300 text-[#9eaab6] print:text-slate-600 font-mono text-[11px] uppercase">
                    <th className="py-2 pr-4">Metric</th>
                    <th className="py-2 pr-4">Figure</th>
                    <th className="py-2">What It Measures</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] print:divide-slate-200">
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-white print:text-slate-900">
                      Departure → Arrival Odometer
                    </td>
                    <td className="py-2.5 pr-4 text-[#e4b04a] print:text-amber-700 font-semibold">
                      22,568 → 25,249 km
                    </td>
                    <td className="py-2.5 text-[#a8b4c4] print:text-slate-700">
                      Total dashboard odometer readings (total delta = 2,681 km)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-white print:text-slate-900">
                      8 Logged Highway Legs
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-white print:text-slate-900">
                      {highwaySum.toFixed(2)} km
                    </td>
                    <td className="py-2.5 text-[#a8b4c4] print:text-slate-700">
                      Sum of Honda Connect interstate leg logs (Legs 01–08)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-white print:text-slate-900">
                      Local City Errands Gap
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-white print:text-slate-900">
                      {localDelta.toFixed(2)} km
                    </td>
                    <td className="py-2.5 text-[#a8b4c4] print:text-slate-700">
                      Short urban trips (e.g. NCR errands) between highway stints
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-white print:text-slate-900">
                      Measured vs. Observed Note
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-white print:text-slate-900">
                      App / MID data
                    </td>
                    <td className="py-2.5 text-[#a8b4c4] print:text-slate-700">
                      Fuel economy reflects MID readings; Honda Connect 98/99/99 values are app driving scores, not independent safety ratings.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 8-Leg Highway Log Summary */}
          <div className="rounded-2xl border border-white/10 bg-[#11161f] print:bg-white print:border-slate-300 p-5 space-y-3 print-avoid-break">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white print:text-slate-900">
              Nov 2026 Highway Stint Summary
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-white/10 print:border-slate-300 text-[#9eaab6] print:text-slate-600 font-mono text-[10px] uppercase">
                    <th className="py-2 pr-3">Leg</th>
                    <th className="py-2 pr-3">Corridor</th>
                    <th className="py-2 pr-3">Distance</th>
                    <th className="py-2 pr-3">Duration</th>
                    <th className="py-2 pr-3">MID Avg</th>
                    <th className="py-2">App Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] print:divide-slate-200">
                  {ROUTE_LEGS.map((leg) => (
                    <tr key={leg.id}>
                      <td className="py-2 pr-3 font-mono text-[#e4b04a] print:text-amber-700 whitespace-nowrap">
                        {leg.legNumber}
                      </td>
                      <td className="py-2 pr-3 text-white print:text-slate-900">
                        {leg.from} → {leg.to}
                      </td>
                      <td className="py-2 pr-3 text-[#b7c2d0] print:text-slate-700 whitespace-nowrap">
                        {leg.distanceKm.toFixed(2)} km
                      </td>
                      <td className="py-2 pr-3 text-[#b7c2d0] print:text-slate-700 whitespace-nowrap">
                        {leg.duration}
                      </td>
                      <td className="py-2 pr-3 text-emerald-400 print:text-emerald-700 whitespace-nowrap">
                        {leg.avgMileage}
                      </td>
                      <td className="py-2 text-white print:text-slate-900 whitespace-nowrap">
                        {leg.driveScore} / 100
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-[#8d9aa9] print:text-slate-500 pt-1">
              Note: Service invoices, toll receipts, and personal registration details are
              intentionally excluded from public pages for privacy.
            </p>
          </div>
        </section>

        {/* Bottom Print Footer */}
        <footer className="pt-4 border-t border-white/10 print:border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#8d9aa9] print:text-slate-600">
          <span>TheLongOwner • Independent owner project. Not affiliated with Honda Cars India.</span>
          <span>Source URL: #/field-report</span>
        </footer>
      </div>
    </div>
  );
}
