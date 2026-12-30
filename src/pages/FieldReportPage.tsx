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
import { MidClusterDiagram } from "../components/DriveLabDiagrams";
import { ROUTE_LEGS, OWNERSHIP_PASSPORT } from "../data/elevateData";
import {
  buildFieldReportShareUrl,
  getHashQueryParams,
  trackEvent,
} from "../utils/analytics";

interface FieldReportPageProps {
  onNavigateHome: () => void;
  onOpenDiscovery: (discoveryId: string) => void;
  onOpenDiagrams: () => void;
  onOpenTelemetry: () => void;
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
    photo: "media/photos/bonnet-golden-hour.jpg",
    photoAlt: "Driver-seat view over the sculpted white bonnet edges on an open highway",
    photoBadge: "DRIVER-SEAT VIEW",
  },
  {
    id: "work-economy",
    metric: "20.2 vs 16.0 km/l",
    title: "Predictable, repeatable highway fuel economy",
    detail:
      "Multi-hundred-km NH 44 stretches consistently showed 20.1–20.2 km/l on the MID at a steady 78–82 km/h cruise, while the long-term 4,006 km mixed Trip A settled at 16.0 km/l.",
    linkLabel: "View cluster & app proof",
    kind: "telemetry" as const,
    photo: "media/photos/cluster-day-80kmh.jpg",
    photoAlt: "Honda Elevate MID cluster displaying 80 km/h and 20.2 km/l average in D mode",
    photoBadge: "MID • 20.2 KM/L",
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
    photo: "media/photos/night-led-throw.jpg",
    photoAlt: "Overnight highway view showing Elevate cockpit cluster and clean LED headlight throw",
    photoBadge: "NIGHT STINT • 72 KM/H",
  },
  {
    id: "work-clearance",
    metric: "220 mm unladen",
    title: "Zero scrapes across diversions & bridge joints",
    detail:
      "Across 2,563.14 km of logged interstate highways and temporary roadworks with touring luggage, ground clearance and 55-profile tyres handled uneven transitions calmly.",
    linkLabel: "Open NH 44 route",
    kind: "route" as const,
    photo: "media/photos/satpura-rock-cut.jpg",
    photoAlt: "Honda Elevate driving past Satpura rock-cut highway hills along NH 44",
    photoBadge: "NH 44 • SATPURA",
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
    evidenceTarget: { label: "CVT refinement note", kind: "discovery", id: "driver-fatigue" },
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
    evidenceTarget: { label: "Honda Connect logs", kind: "discovery", id: "honda-connect-insights" },
  },
];

export function FieldReportPage({
  onNavigateHome,
  onOpenDiscovery,
  onOpenDiagrams,
  onOpenTelemetry,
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

  const handleEvidenceClick = (
    targetId: string,
    kind: "discovery" | "diagrams" | "telemetry" | "route",
    id?: string
  ) => {
    trackEvent("field_report_evidence_click", {
      target_id: targetId,
      target_kind: kind,
    });
    if (kind === "route") {
      onOpenRoute();
    } else if (kind === "diagrams") {
      onOpenDiagrams();
    } else if (kind === "telemetry") {
      onOpenTelemetry();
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

        {/* Report Header & Independent Disclosure (Full-Width Banner + Content) */}
        <section className="rounded-3xl border border-white/12 bg-[#0d121a] print:bg-white print:border-slate-300 overflow-hidden print-avoid-break">
          <div className="relative aspect-[16/9] sm:aspect-[21/8.5] w-full bg-black border-b border-white/10 print:border-slate-300 overflow-hidden">
            <img
              src="media/photos/elevate-side-blr.jpg"
              alt="Owner's Platinum White Pearl Honda Elevate ZX CVT parked in Bengaluru after the 2,681 km NH 44 run"
              className="w-full h-full object-cover object-[50%_62%]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d121a] via-[#0d121a]/15 to-transparent print:hidden" />
            <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex max-w-full items-center gap-2 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-[#e4b04a]/45 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.08em] sm:tracking-[0.14em] text-[#e4b04a] print:text-amber-800 print:border-amber-400 print:bg-amber-50 leading-snug">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>Independent owner project. Not affiliated with Honda Cars India.</span>
              </div>
              <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-wider text-white/90">
                Owner Vehicle • BLR Arrival • 25,249 km
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[#9eaab6] print:text-slate-600">
                  Owner Field Report • 18 Jan 2024 – Nov 2026
                </div>
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white print:text-slate-900 leading-[1.06]">
                  Honda Elevate ZX CVT:{" "}
                  <span className="text-[#e4b04a] print:text-amber-700">25,249 km</span> Field Report
                </h1>
                <p className="text-sm sm:text-base text-[#b7c2d0] print:text-slate-700 leading-relaxed">
                  A concise, single-owner summary built to be read in two minutes on a phone
                  or forwarded cleanly: what worked over {OWNERSHIP_PASSPORT.ownershipDays.toLocaleString("en-IN")} days,
                  what I’d change, and the exact trip logs behind each observation.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10 print:border-slate-200 tabular-nums">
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
              <article
                key={item.id}
                className="group rounded-2xl border border-white/10 bg-[#11161f] print:bg-white print:border-slate-300 overflow-hidden flex flex-col justify-between print-avoid-break hover:border-[#e4b04a]/40 transition-colors"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                  <img
                    src={item.photo}
                    alt={item.photoAlt}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ${
                      item.id === "work-sightlines" ? "object-bottom" : "object-center"
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#11161f] via-[#11161f]/15 to-transparent print:hidden" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-wider text-white/90">
                    {item.photoBadge}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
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
              </article>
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

          <div className="grid lg:grid-cols-2 gap-4 items-start">
            {(["keep", "change"] as const).map((groupType) => {
              const isKeep = groupType === "keep";
              const cards = FEEDBACK_CARDS.filter((c) => c.type === groupType);
              return (
                <div key={groupType} className="space-y-3">
                  <div
                    className={`flex items-center justify-between px-3 py-2 rounded-xl border text-[11px] font-mono uppercase tracking-wider ${
                      isKeep
                        ? "border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-400 print:text-emerald-800"
                        : "border-amber-500/30 bg-amber-500/[0.06] text-amber-300 print:text-amber-800"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {isKeep ? (
                        <ThumbsUp className="w-3.5 h-3.5" />
                      ) : (
                        <ThumbsDown className="w-3.5 h-3.5" />
                      )}
                      <span>{isKeep ? "What I’d Keep" : "What I’d Change"}</span>
                    </span>
                    <span>{cards.length} notes</span>
                  </div>

                  {cards.map((card) => {
                    const isHighlighted = highlightedCardId === card.id;
                    return (
                      <article
                        key={card.id}
                        id={card.id}
                        className={`scroll-mt-24 rounded-2xl border p-4 sm:p-5 space-y-3 transition-colors print-avoid-break ${
                          isHighlighted
                            ? "border-[#e4b04a] bg-[#e4b04a]/[0.08]"
                            : isKeep
                            ? "border-white/10 bg-[#11161f] print:bg-white print:border-slate-300"
                            : "border-amber-500/25 bg-[#14151c] print:bg-amber-50/40 print:border-amber-400"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-[#9eaab6] print:text-slate-600">
                            <span>{card.category}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyCardLink(card)}
                              className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/12 bg-white/[0.04] text-[10px] font-medium normal-case tracking-normal text-white/80 hover:border-[#e4b04a] hover:text-[#e4b04a] transition-colors cursor-pointer shrink-0"
                            >
                              {copiedCardId === card.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy link</span>
                                </>
                              )}
                            </button>
                          </div>

                          <h3 className="text-base font-bold text-white print:text-slate-900 leading-snug">
                            {card.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#b7c2d0] print:text-slate-700 leading-relaxed">
                            {card.summary}
                          </p>
                          <p className="text-[11px] font-mono text-[#9eaab6] print:text-slate-600 pt-1">
                            Context: {card.roadMoment}
                          </p>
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
                            className="no-print inline-flex items-center gap-1 text-xs font-semibold text-[#e4b04a] hover:underline cursor-pointer"
                          >
                            <span>{card.evidenceTarget.label}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </article>
                    );
                  })}

                  {!isKeep && (
                    <div className="rounded-2xl border border-white/10 bg-[#0d121a] print:bg-slate-50 print:border-slate-300 p-4 text-xs text-[#9eaab6] print:text-slate-700 leading-relaxed print-avoid-break">
                      <span className="font-mono uppercase tracking-wider text-[10px] text-[#e4b04a] print:text-amber-800 block mb-1">
                        Why only two critiques?
                      </span>
                      Over 25,249 km, nothing broke or rattled. Both notes focus on everyday
                      usability — highway overtaking headroom and cleaner trip-data exports —
                      rather than nitpicking brochure items.
                    </div>
                  )}
                </div>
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

          {/* Interactive MID Cruise Telemetry Centerpiece (hidden in print) */}
          <div className="no-print">
            <MidClusterDiagram
              layout="split"
              footer={
                <button
                  type="button"
                  onClick={() => handleEvidenceClick("report-mid-diagram", "diagrams")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#e4b04a] hover:underline cursor-pointer"
                >
                  <span>Explore all 3 interactive diagrams</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              }
            />
          </div>

          {/* 8-Leg App Score Visual Bar Chart */}
          <div className="rounded-2xl border border-white/10 bg-[#11161f] print:bg-white print:border-slate-300 p-5 space-y-4 print-avoid-break">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white print:text-slate-900">
                  Honda Connect Score Progression (Legs 01–08)
                </h3>
                <p className="text-[11px] text-[#9eaab6] print:text-slate-600 mt-0.5">
                  In-app driving scores climbed from 84 leaving Punjab to three consecutive 99/100 stints into Bengaluru.
                </p>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full border border-[#e4b04a]/35 bg-[#e4b04a]/10 text-[#e4b04a] print:text-amber-800 print:border-amber-400">
                App scores ≠ safety ratings
              </span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 items-end pt-1 tabular-nums">
              {ROUTE_LEGS.map((leg) => {
                const isPeak = leg.driveScore >= 99;
                const barHeightPct = Math.max(28, ((leg.driveScore - 75) / 25) * 100);
                return (
                  <div key={leg.id} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`text-xs font-bold ${
                        isPeak ? "text-[#ffd100] print:text-amber-700" : "text-white print:text-slate-900"
                      }`}
                    >
                      {leg.driveScore}
                    </span>
                    <div className="w-full h-24 rounded-lg bg-black/40 print:bg-slate-100 border border-white/5 print:border-slate-200 p-1 flex items-end">
                      <div
                        className={`w-full rounded-md ${
                          isPeak
                            ? "bg-gradient-to-t from-[#d97706] to-[#ffd100] print:bg-amber-500"
                            : "bg-gradient-to-t from-[#2563eb] to-[#58a6ff] print:bg-blue-500"
                        }`}
                        style={{ height: `${barHeightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-[#9eaab6] print:text-slate-600">
                      L{leg.legNumber.replace(/\D/g, "")}
                    </span>
                    <span className="text-[9px] font-mono text-[#6f7d8e] print:text-slate-500">
                      {leg.avgMileage}
                    </span>
                  </div>
                );
              })}
            </div>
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

            {/* Mobile stacked list (no horizontal scroll on phones) */}
            <div className="sm:hidden print:hidden divide-y divide-white/[0.06] tabular-nums">
              {ROUTE_LEGS.map((leg) => (
                <div key={leg.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#e4b04a]">{leg.legNumber}</span>
                    <span className="font-semibold text-white">
                      Score {leg.driveScore}/100
                    </span>
                  </div>
                  <div className="text-xs font-medium text-white">
                    {leg.from} → {leg.to}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-mono text-[#a8b4c4]">
                    <span>{leg.distanceKm.toFixed(2)} km</span>
                    <span>•</span>
                    <span>{leg.duration}</span>
                    <span>•</span>
                    <span className="text-emerald-400">{leg.avgMileage}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop & Print table */}
            <div className="hidden sm:block print:block overflow-x-auto">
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
