import { useState, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  CheckCircle2,
  Gauge,
  Calendar,
  Award,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  OWNERSHIP_PASSPORT,
  SHOWROOM_BAYS,
  STUDIO_ANGLES,
} from "../data/elevateData";
import { CountUp } from "./CountUp";

interface ShowroomHeroProps {
  studioMode: boolean;
  onToggleStudio: () => void;
  onOpenReport: () => void;
  onOpenDiscovery: (id: string) => void;
}

export function ShowroomHero({
  studioMode,
  onToggleStudio,
  onOpenReport,
  onOpenDiscovery,
}: ShowroomHeroProps) {
  const [activeBayIdx, setActiveBayIdx] = useState(0);
  const [activeAngleIdx, setActiveAngleIdx] = useState(0);
  const [cleanPhotoView, setCleanPhotoView] = useState(false);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>("side-flanks");
  const [showPins, setShowPins] = useState(true);
  const [spot, setSpot] = useState({ x: 50, y: 35 });

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const watermarkY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const ringsY = useTransform(scrollYProgress, [0, 1], [0, 50]);

  const bay = SHOWROOM_BAYS[activeBayIdx];
  const angle = STUDIO_ANGLES[activeAngleIdx];
  const activeHotspot =
    angle.hotspots.find((h) => h.id === activeHotspotId) ?? angle.hotspots[0] ?? null;

  const selectStudioAngle = (idx: number) => {
    setActiveAngleIdx(idx);
    setActiveHotspotId(STUDIO_ANGLES[idx]?.hotspots[0]?.id ?? null);
  };

  const stepBay = (dir: -1 | 1) => {
    setActiveBayIdx((prev) => (prev + dir + SHOWROOM_BAYS.length) % SHOWROOM_BAYS.length);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y });
  };

  return (
    <section ref={heroRef} id="showroom" className="relative pt-16 overflow-hidden">
      <AnimatePresence mode="wait">
        {!studioMode ? (
          /* DARK HEX-BAY SHOWROOM MODE (Parcmoor-inspired) */
          <motion.div
            key="dark-showroom"
            onMouseMove={handleMouseMove}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="hex-floor relative min-h-[92vh] flex flex-col justify-between pb-10"
          >
            {/* Interactive Cursor-Tracking Showroom Spotlight */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                background: `radial-gradient(520px circle at ${spot.x}% ${spot.y}%, rgba(228, 176, 74, 0.13), rgba(88, 166, 255, 0.05) 45%, transparent 72%)`,
              }}
            />

            {/* Overhead circular LED showroom rings with scroll parallax */}
            <motion.div
              style={{ y: ringsY }}
              className="pointer-events-none absolute inset-x-0 top-6 flex justify-center overflow-hidden"
            >
              <div className="w-[780px] h-[220px] rounded-full border border-white/15 shadow-[0_0_90px_rgba(228,176,74,0.12)] opacity-55 -translate-y-24 scale-x-125" />
            </motion.div>
            <motion.div
              style={{ y: ringsY }}
              className="pointer-events-none absolute inset-x-0 top-14 flex justify-center overflow-hidden"
            >
              <div className="w-[540px] h-[160px] rounded-full border border-[#e4b04a]/25 opacity-45 -translate-y-20 scale-x-125" />
            </motion.div>

            {/* Giant centered watermark with scroll parallax */}
            <motion.div
              style={{ y: watermarkY }}
              className="pointer-events-none select-none absolute inset-x-0 top-16 sm:top-20 flex justify-center overflow-hidden"
            >
              <span className="font-sans font-extrabold lowercase tracking-[-0.06em] text-[22vw] sm:text-[17vw] lg:text-[190px] leading-none text-white/[0.04]">
                elevate
              </span>
            </motion.div>

            <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-10 sm:pt-14 flex-1 flex flex-col justify-between gap-8">
              {/* Top Hero Split */}
              <div className="grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono uppercase tracking-[0.14em] text-[#e4b04a]">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Independent Owner Project • Not affiliated with Honda</span>
                  </div>

                  <h1 className="font-serif text-5xl sm:text-6xl xl:text-7xl font-semibold tracking-tight leading-[0.96] text-white">
                    <span className="text-[#e4b04a]">25,249 km</span> in a
                    <br />
                    Honda Elevate ZX CVT
                  </h1>

                  <p className="text-sm sm:text-base text-[#b7c2d0] max-w-md leading-relaxed">
                    An independent Indian ownership journal: what held up, what I’d
                    change, and what the trip logs show — culminating in the{" "}
                    <span className="text-white font-medium">
                      Nov 2026 Jalandhar → Bengaluru
                    </span>{" "}
                    run.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={onOpenReport}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#07090d] text-sm font-semibold hover:bg-[#e4b04a] transition-colors shadow-lg shadow-black/40 cursor-pointer"
                    >
                      <span>Read the Field Report</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    <a
                      href="#expedition"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 border border-white/15 text-white text-sm font-medium hover:bg-white/10 transition-colors"
                    >
                      <span>Explore NH 44 Route</span>
                    </a>
                    <button
                      type="button"
                      onClick={onToggleStudio}
                      className="text-xs font-medium text-white/65 hover:text-[#e4b04a] underline underline-offset-4 transition-colors cursor-pointer px-1"
                    >
                      Walkaround
                    </button>
                  </div>
                </div>

                {/* Center / Right Hero Showcase Stage */}
                <div className="lg:col-span-7 relative">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={bay.id}
                      initial={{ opacity: 0, y: 14, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.985 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="relative rounded-3xl overflow-hidden border border-white/12 bg-[#0d121a] shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
                    >
                      <div className="relative">
                        {/* LED DRL Wake-Up Light Sweep on bay change / load */}
                        <motion.div
                          key={`drl-${bay.id}`}
                          initial={{ x: "-100%", opacity: 0.9 }}
                          animate={{ x: "140%", opacity: 0 }}
                          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                          className="pointer-events-none absolute inset-y-0 w-1/3 z-20 bg-gradient-to-r from-transparent via-[#ffd100]/25 to-transparent -skew-x-12"
                        />
                        <div className="aspect-[16/9] w-full overflow-hidden relative">
                          <img
                            src={bay.image}
                            alt={bay.title}
                            className={`w-full h-full object-cover ${
                              bay.id === "bay-02" ? "object-bottom" : "object-center"
                            }`}
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090d]/45 via-transparent to-transparent" />

                          {/* Bay Badge top-left */}
                          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-2">
                            <span className="px-2.5 sm:px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 font-mono text-[10px] sm:text-xs text-[#e4b04a]">
                              BAY {bay.bayNumber} / 06
                            </span>
                            <button
                              type="button"
                              onClick={() => setCleanPhotoView((v) => !v)}
                              className="px-2.5 sm:px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[10px] sm:text-xs text-white/90 hover:border-[#e4b04a] transition-colors cursor-pointer"
                            >
                              {cleanPhotoView ? "Show Details" : "Full Car View"}
                            </button>
                          </div>

                          {/* Metric badge top-right */}
                          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 text-right px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl bg-black/65 backdrop-blur-md border border-white/15">
                            <div className="text-sm sm:text-xl font-bold text-white tabular-nums leading-none">
                              {bay.stat}
                            </div>
                            <div className="hidden sm:block text-[10px] text-white/65 mt-1 max-w-[140px]">
                              {bay.statLabel}
                            </div>
                          </div>
                        </div>

                        {/* Unobstructed Bay Details Strip docked cleanly below the photo */}
                        {!cleanPhotoView && (
                          <div className="p-4 sm:p-5 bg-[#0b1018]/95 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1.5 max-w-lg">
                              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#e4b04a]">
                                Why Owners Love It • {bay.title}
                              </div>
                              <h2 className="text-lg sm:text-xl font-semibold text-white leading-snug">
                                {bay.headline}
                              </h2>
                              <p className="text-xs sm:text-sm text-[#c6d0dd] leading-relaxed">
                                {bay.summary}
                              </p>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => onOpenDiscovery(bay.discoveryId)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#e4b04a] text-[#07090d] text-xs font-bold hover:bg-[#f2c365] transition-colors cursor-pointer"
                              >
                                <span>Read Evidence</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Parcmoor-inspired 6-Bay Selector Bar + Controls */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepBay(-1)}
                      aria-label="Previous bay"
                      className="w-9 h-9 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1.5 px-2">
                      {SHOWROOM_BAYS.map((b, i) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setActiveBayIdx(i)}
                          aria-label={`Select ${b.title}`}
                          className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                            i === activeBayIdx
                              ? "w-8 bg-[#e4b04a]"
                              : "w-3 bg-white/25 hover:bg-white/45"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => stepBay(1)}
                      aria-label="Next bay"
                      className="w-9 h-9 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#9eaab6]">
                    Select a bay (<span className="font-mono text-white">01–06</span>) to inspect what makes the Elevate shine over 25,000+ km.
                  </p>
                </div>

                {/* 6 Interactive Hex Bay Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {SHOWROOM_BAYS.map((b, i) => {
                    const active = i === activeBayIdx;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setActiveBayIdx(i)}
                        className={`text-left p-3.5 rounded-2xl border transition-colors cursor-pointer relative overflow-hidden ${
                          active
                            ? "bg-white/10 border-[#e4b04a]/70 shadow-[0_0_24px_rgba(228,176,74,0.14)]"
                            : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                          <span className={active ? "text-[#e4b04a]" : "text-white/45"}>
                            BAY {b.bayNumber}
                          </span>
                          <span className="text-white/60">{b.stat}</span>
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-white truncate">
                          {b.shortTitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ownership Passport Strip (reconciled metrics + static dated milestone so it never flashes 0+) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                <div className="rounded-2xl bg-[#11161f]/90 border border-white/10 border-l-4 border-l-[#34A853] p-4">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-[#9eaab6]">
                    <Calendar className="w-3.5 h-3.5 text-[#34A853]" />
                    <span>Owner Since</span>
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-white mt-1">
                    {OWNERSHIP_PASSPORT.ownerSince}
                  </div>
                  <div className="text-xs text-[#9eaab6] mt-0.5 tabular-nums">
                    {OWNERSHIP_PASSPORT.ownershipDays.toLocaleString("en-IN")} days through Nov 2026
                  </div>
                </div>

                <div className="rounded-2xl bg-[#11161f]/90 border border-white/10 border-l-4 border-l-[#4285F4] p-4">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-[#9eaab6]">
                    <Gauge className="w-3.5 h-3.5 text-[#4285F4]" />
                    <span>Odometer (BLR Arrival)</span>
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-white mt-1">
                    <CountUp from={22568} to={OWNERSHIP_PASSPORT.currentOdo} suffix=" km" />
                  </div>
                  <div className="text-xs text-[#9eaab6] mt-0.5">
                    22,568 → 25,249 km (+2,681 km)
                  </div>
                </div>

                <div className="rounded-2xl bg-[#11161f]/90 border border-white/10 border-l-4 border-l-[#FBBC05] p-4">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-[#9eaab6]">
                    <Award className="w-3.5 h-3.5 text-[#FBBC05]" />
                    <span>Highway Cruise Avg</span>
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-white mt-1">
                    20.2 <span className="text-sm font-normal text-white/70">km/l</span>
                  </div>
                  <div className="text-xs text-[#9eaab6] mt-0.5">
                    16.0 km/l mixed 4,006 km Trip A
                  </div>
                </div>

                <div className="rounded-2xl bg-[#11161f]/90 border border-white/10 border-l-4 border-l-[#EA4335] p-4">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-[#9eaab6]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#EA4335]" />
                    <span>Honda Connect App</span>
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-white mt-1 tabular-nums">
                    <CountUp from={40} to={98} /> • <CountUp from={40} to={99} /> •{" "}
                    <CountUp from={40} to={99} />
                  </div>
                  <div className="text-xs text-[#9eaab6] mt-0.5">
                    App scores: Overall • Eco • Safety
                  </div>
                </div>
              </div>

              {/* Mileage Reconciliation Note + 3 Key Evidence Findings */}
              <div id="findings" className="scroll-mt-24 space-y-3 pt-1">
                <p className="text-[11px] font-mono text-[#9eaab6] leading-relaxed">
                  Distance note: <span className="text-white/90">22,568 km</span> (departure odo) to{" "}
                  <span className="text-white/90">25,249 km</span> (Bengaluru arrival odo) ={" "}
                  <span className="text-white/90">2,681 km</span> total ·{" "}
                  <span className="text-white/90">2,563.14 km</span> logged across 8 highway legs +{" "}
                  <span className="text-white/90">117.86 km</span> local city errands between stints.
                </p>

                <div className="grid md:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenDiscovery("bonnet-flanks")}
                    className="text-left rounded-2xl bg-[#0d121a]/90 border border-white/10 hover:border-[#e4b04a]/50 p-4 transition-colors cursor-pointer group"
                  >
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#e4b04a]">
                      01 · Observed Sightline
                    </div>
                    <div className="text-sm font-semibold text-white mt-1 group-hover:text-[#e4b04a] transition-colors">
                      Easier to judge left-front clearance
                    </div>
                    <p className="text-xs text-[#9eaab6] mt-1 leading-relaxed">
                      From my seating height, the raised bonnet edges acted as practical cues in narrow lanes and highway diversions.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenDiscovery("honda-connect-insights")}
                    className="text-left rounded-2xl bg-[#0d121a]/90 border border-white/10 hover:border-[#e4b04a]/50 p-4 transition-colors cursor-pointer group"
                  >
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#34A853]">
                      02 · Measured Economy
                    </div>
                    <div className="text-sm font-semibold text-white mt-1 group-hover:text-[#e4b04a] transition-colors">
                      20.2 km/l cruise vs 16.0 km/l mixed
                    </div>
                    <p className="text-xs text-[#9eaab6] mt-1 leading-relaxed">
                      MID showed 20.1–20.2 km/l at steady 78–82 km/h NH 44 cruising, while long-term 4,006 km Trip A settled at 16.0 km/l.
                    </p>
                  </button>

                  <a
                    href="#about"
                    className="text-left rounded-2xl bg-[#0d121a]/90 border border-white/10 hover:border-[#e4b04a]/50 p-4 transition-colors group"
                  >
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#f59e0b]">
                      03 · Honest Trade-Off
                    </div>
                    <div className="text-sm font-semibold text-white mt-1 group-hover:text-[#e4b04a] transition-colors">
                      Calm CVT, modest mid-range punch
                    </div>
                    <p className="text-xs text-[#9eaab6] mt-1 leading-relaxed">
                      Naturally aspirated 1.5L i-VTEC excels at smooth cruising, though quick highway overtakes need earlier throttle planning than turbo rivals.
                    </p>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* LIGHT STUDIO DETAIL CONFIGURATOR MODE (Parcmoor Vanta RS inspired) */
          <motion.div
            key="light-studio"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4 }}
            className="bg-[#f6f4ef] text-[#111318] min-h-[90vh] py-10 sm:py-14 border-b border-black/10"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                {/* Left Configurator & Owner Verdict Column */}
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#9b6a12] mb-2">
                      Studio Inspection • {OWNERSHIP_PASSPORT.registration}
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111318]">
                      2024 Honda Elevate ZX CVT
                    </h2>
                    <p className="text-sm text-black/65 mt-1.5">
                      Platinum White Pearl, tan leatherette cabin, 1.5L i-VTEC + CVT, Honda Sensing.
                    </p>

                    <div className="flex flex-wrap gap-2 mt-4">
                      {[
                        "Jan 2024",
                        "25,249 km",
                        "220 mm clearance",
                        "458L boot",
                        "99/100 Safety",
                      ].map((chip) => (
                        <span
                          key={chip}
                          className="px-3 py-1 rounded-full bg-white border border-black/10 text-xs font-medium text-[#111318] shadow-xs"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Switch Bay / Strength Selector */}
                  <div className="bg-white rounded-2xl p-4 border border-black/10 shadow-sm space-y-3">
                    <label className="text-xs font-mono uppercase tracking-wider text-black/50 block">
                      Inspect Verified Elevate Strength
                    </label>
                    <select
                      value={activeBayIdx}
                      onChange={(e) => setActiveBayIdx(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#f6f4ef] border border-black/15 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#e4b04a]"
                    >
                      {SHOWROOM_BAYS.map((b, i) => (
                        <option key={b.id} value={i}>
                          Bay {b.bayNumber} — {b.title} ({b.stat})
                        </option>
                      ))}
                    </select>

                    <ul className="space-y-2 pt-1">
                      {bay.proPoints.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-xs sm:text-sm text-black/80">
                          <CheckCircle2 className="w-4 h-4 text-[#b57a10] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Side-by-side Verdict Cards (Parcmoor Buy / Hire inspired) */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white rounded-2xl p-4 border border-black/10 shadow-sm">
                      <div className="text-xs text-black/55">Highway Endurance</div>
                      <div className="text-2xl font-bold mt-1 tabular-nums">2,681 km</div>
                      <div className="text-xs text-black/60 mt-0.5">
                        8 legs • Nov 20–27, 2026
                      </div>
                      <a
                        href="#expedition"
                        onClick={onToggleStudio}
                        className="mt-3 w-full inline-flex items-center justify-center px-3 py-2 rounded-full bg-[#111318] text-white text-xs font-semibold hover:bg-black transition-colors"
                      >
                        Trace NH 44 Map
                      </a>
                    </div>

                    <div className="bg-white rounded-2xl p-4 border-2 border-[#e4b04a] shadow-sm">
                      <div className="text-xs text-[#9b6a12] font-medium">Real Economy</div>
                      <div className="text-2xl font-bold mt-1 tabular-nums">20.2 km/l</div>
                      <div className="text-xs text-black/60 mt-0.5">
                        Verified on MID @ 80 km/h
                      </div>
                      <a
                        href="#telemetry"
                        onClick={onToggleStudio}
                        className="mt-3 w-full inline-flex items-center justify-center px-3 py-2 rounded-full bg-[#e4b04a] text-[#111318] text-xs font-bold hover:bg-[#f0be5e] transition-colors"
                      >
                        View Telemetry
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Studio Stage + Interactive Hotspot Walkaround */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="relative rounded-3xl overflow-hidden bg-white border border-black/10 shadow-xl">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={angle.id}
                        initial={{ opacity: 0, scale: 0.985 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="aspect-[16/9] w-full relative overflow-hidden bg-black"
                      >
                        <img
                          src={angle.image}
                          alt={angle.label}
                          className="w-full h-full object-cover"
                        />

                        {/* Top Controls Bar on Photo */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setShowPins((v) => !v)}
                            className="px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-md text-white text-[11px] font-semibold hover:bg-black transition-colors cursor-pointer"
                          >
                            {showPins ? "Hide Hotspot Pins" : "Show Hotspot Pins"}
                          </button>

                          <div className="px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-black/10 text-xs font-mono font-medium text-[#111318]">
                            {angle.metric}
                          </div>
                        </div>

                        {/* Interactive Pulsing Hotspot Pins */}
                        {showPins &&
                          angle.hotspots.map((hs, idx) => {
                            const selected = activeHotspot?.id === hs.id;
                            return (
                              <button
                                key={hs.id}
                                type="button"
                                onClick={() => setActiveHotspotId(hs.id)}
                                style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                                aria-label={hs.title}
                                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer"
                              >
                                <span
                                  className={`absolute inset-0 rounded-full animate-ping ${
                                    selected ? "bg-[#ffd100]" : "bg-white/70"
                                  }`}
                                />
                                <span
                                  className={`relative w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-mono font-bold shadow-lg transition-transform ${
                                    selected
                                      ? "bg-[#ffd100] text-[#111318] border-[#111318] scale-115"
                                      : "bg-[#111318]/85 text-white border-white hover:scale-110"
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                              </button>
                            );
                          })}
                      </motion.div>
                    </AnimatePresence>

                    {/* Active Hotspot Detail Strip */}
                    {showPins && activeHotspot && (
                      <div className="px-4 sm:px-5 py-3 bg-[#111318] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-[#ffd100] uppercase">
                              {activeHotspot.metric}
                            </span>
                            <span className="text-white/30">•</span>
                            <span className="text-sm font-semibold">{activeHotspot.title}</span>
                          </div>
                          <p className="text-xs text-white/75">{activeHotspot.detail}</p>
                        </div>
                      </div>
                    )}

                    <div className="p-4 sm:p-5 bg-white border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-sm text-black/75">{angle.caption}</p>
                      <button
                        type="button"
                        onClick={onToggleStudio}
                        className="shrink-0 px-4 py-2 rounded-full bg-[#111318] text-white text-xs font-semibold hover:bg-black cursor-pointer"
                      >
                        Back to Hex Garage
                      </button>
                    </div>
                  </div>

                  {/* Walkaround Controls + Floating Angle-Switcher Pills */}
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        selectStudioAngle(
                          (activeAngleIdx - 1 + STUDIO_ANGLES.length) % STUDIO_ANGLES.length
                        )
                      }
                      aria-label="Previous angle"
                      className="w-8 h-8 rounded-full bg-white border border-black/15 flex items-center justify-center text-[#111318] hover:border-black cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    {STUDIO_ANGLES.map((a, idx) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => selectStudioAngle(idx)}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          idx === activeAngleIdx
                            ? "bg-[#111318] text-white shadow-md"
                            : "bg-white text-black/70 border border-black/10 hover:border-black/30"
                        }`}
                      >
                        {a.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        selectStudioAngle((activeAngleIdx + 1) % STUDIO_ANGLES.length)
                      }
                      aria-label="Next angle"
                      className="w-8 h-8 rounded-full bg-white border border-black/15 flex items-center justify-center text-[#111318] hover:border-black cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
