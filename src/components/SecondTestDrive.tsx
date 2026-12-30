import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  Eye,
  Fuel,
  Luggage,
  Sparkles,
  CheckCircle2,
  ClipboardCheck,
} from "lucide-react";
import { trackEvent } from "../utils/analytics";

interface SecondTestDriveProps {
  onOpenDiscovery: (discoveryId: string) => void;
  onOpenReport: () => void;
}

type RevealStep = "noticed" | "evidence" | "try";

interface TestDriveScenario {
  id: "left-corner" | "boot-load" | "cruise-economy";
  label: string;
  situation: string;
  icon: typeof Eye;
  question: string;
  photo: string;
  photoAlt: string;
  photoBadge: string;
  photoCaption: string;
  secondaryPhoto?: string;
  secondaryCaption?: string;
  noticed: {
    headline: string;
    body: string;
  };
  evidence: {
    headline: string;
    body: string;
    stats: { label: string; value: string }[];
  };
  tryIt: {
    headline: string;
    body: string;
  };
  discoveryId?: string;
  linkLabel?: string;
}

const SCENARIOS: TestDriveScenario[] = [
  {
    id: "left-corner",
    label: "Tight Lanes",
    situation: "City Lane & Curb Parking",
    icon: Eye,
    question: "Can you tell where the left front corner is?",
    photo: "media/photos/bonnet-golden-hour.jpg",
    photoAlt: "Driver-seat view showing the Elevate sculpted bonnet ridge along the highway lane",
    photoBadge: "DRIVER-SEAT VIEW",
    photoCaption: "Raised bonnet ridge visible from the driver’s seat at typical highway and city seating heights.",
    noticed: {
      headline: "The bonnet edges became automatic width cues.",
      body: "On a short dealership spin you’re mostly watching mirrors and sales reps. After a few weeks in narrow city lanes and highway diversions, I realized I was naturally using the Elevate’s sculpted hood lines to judge left-front clearance.",
    },
    evidence: {
      headline: "Consistent across 25,249 km — not a showroom impression.",
      body: "Logged across single-lane bridge approaches, toll gates, and Bengaluru residential parking during the Nov 2026 run (2,563.14 km of logged highway legs plus city errands).",
      stats: [
        { label: "Logged Distance", value: "25,249 km" },
        { label: "Primary Cue", value: "Raised Hood Flanks" },
        { label: "Pairing", value: "LaneWatch Camera" },
      ],
    },
    tryIt: {
      headline: "Ask to parallel park beside a curb.",
      body: "On your test drive, adjust the seat to your normal height and ask to pull alongside a curb or painted line — notice how confidently you can place the left corner without leaning forward.",
    },
    discoveryId: "bonnet-flanks",
    linkLabel: "Read full bonnet sightline note",
  },
  {
    id: "boot-load",
    label: "Loaded Boot",
    situation: "Real Family / Relocation Load",
    icon: Luggage,
    question: "What actually fits in the boot with the tray closed?",
    photo: "media/photos/boot-packed.jpg",
    photoAlt: "Real Honda Elevate 458L boot packed with hard-shell suitcases, soft bags, and travel gear with parcel tray shut",
    photoBadge: "ACTUAL NOV 2026 LOAD",
    photoCaption: "Real interstate trip luggage tucked underneath the closed parcel tray — zero rear-window blockage.",
    noticed: {
      headline: "Square walls matter more than brochure litres.",
      body: "Empty boots all look generous at the showroom. What helped during our Jalandhar → Bengaluru move wasn’t just the 458 L figure — it was the flat sill and boxy walls letting hard-shell suitcases stack cleanly right under the parcel tray.",
    },
    evidence: {
      headline: "Swallowed a full interstate pack with clear rear visibility.",
      body: "Hard-shell trolley, large soft suitcase, duffel bag, boxes, and the Honda emergency pouch all stayed below the parcel-tray line across 7 days on NH 44.",
      stats: [
        { label: "Rated Volume", value: "458 L" },
        { label: "Parcel Tray", value: "Fully Closed" },
        { label: "Rear View", value: "Unobstructed" },
      ],
    },
    tryIt: {
      headline: "Bring one rigid suitcase you actually travel with.",
      body: "Specs don’t show wheel-arch intrusion. Test loading a wide hard-shell bag sideways and check how much vertical clearance remains beneath the parcel tray and lip.",
    },
    discoveryId: "h-point",
    linkLabel: "Read touring ergonomics note",
  },
  {
    id: "cruise-economy",
    label: "NH 44 Cruise",
    situation: "Highway vs Mixed Economy",
    icon: Fuel,
    question: "When did I actually see 20.2 km/L — and when did I see 16.0?",
    photo: "media/photos/cluster-mp-20kmpl.jpg",
    photoAlt: "Honda Elevate MID cluster showing 20.1 km/l average at 78 km/h and 502 km range over 114.2 km Trip B",
    photoBadge: "TRIP B • 78 KM/H CRUISE",
    photoCaption: "MID reading: 20.1 km/l avg over 114.2 km (Trip B), 502 km range remaining at 23,613 km odo.",
    secondaryPhoto: "media/photos/cluster-arrival-3am.jpg",
    secondaryCaption: "Long-term contrast: 16.0 km/l mixed Trip A across 4,006.2 km at Bengaluru arrival (25,249 km odo).",
    noticed: {
      headline: "Throttle steadiness shifts economy by ~4 km/L.",
      body: "A 10-minute city loop never shows how the 1.5L i-VTEC + CVT behaves at constant highway pace. Sitting smoothly around 75–82 km/h lifted MID readings past 20 km/L, while mixed city-and-highway traffic pulled the long-term number down to 16.0 km/L.",
    },
    evidence: {
      headline: "Measured across both short cruise resets and 4,006 km Trip A.",
      body: "MID showed 20.1 km/L over 114.2 km (Odo 23,613 km) and 20.0 km/L over 334.1 km (Odo 23,833 km). By contrast, untouched 4,006.2 km Trip A settled honestly at 16.0 km/L.",
      stats: [
        { label: "Steady Cruise MID", value: "20.1–20.2 km/L" },
        { label: "Mixed 4,006 km Trip A", value: "16.0 km/L" },
        { label: "CVT Character", value: "Calm & Linear" },
      ],
    },
    tryIt: {
      headline: "Watch the RPM needle between 60 and 85 km/h.",
      body: "On your test drive, hold one steady speed briefly and note how quietly the CVT drops engine RPM — then also try a brisk passing kickdown so you know the overtaking pace honestly.",
    },
    discoveryId: "honda-connect-insights",
    linkLabel: "Read telemetry & score notes",
  },
];

const REVEAL_TABS: { id: RevealStep; label: string; icon: typeof Eye }[] = [
  { id: "noticed", label: "What I Noticed", icon: Sparkles },
  { id: "evidence", label: "What Evidence Shows", icon: CheckCircle2 },
  { id: "try", label: "Try on Your Test Drive", icon: ClipboardCheck },
];

export function SecondTestDrive({
  onOpenDiscovery,
  onOpenReport,
}: SecondTestDriveProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeStep, setActiveStep] = useState<RevealStep>("noticed");
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({
    "left-corner:noticed": true,
  });

  const scenario = SCENARIOS[activeIdx];
  const stepKey = `${scenario.id}:${activeStep}`;
  const isRevealed = Boolean(revealedKeys[stepKey]);

  const selectScenario = (idx: number) => {
    const next = SCENARIOS[idx];
    setActiveIdx(idx);
    setActiveStep("noticed");
    setRevealedKeys((prev) => ({ ...prev, [`${next.id}:noticed`]: true }));
    trackEvent("second_test_drive_select", { scenario_id: next.id });
  };

  const revealStep = (step: RevealStep) => {
    setActiveStep(step);
    setRevealedKeys((prev) => ({ ...prev, [`${scenario.id}:${step}`]: true }));
    trackEvent("second_test_drive_reveal", { scenario_id: scenario.id, step });
  };

  const activeContent =
    activeStep === "noticed"
      ? scenario.noticed
      : activeStep === "evidence"
      ? scenario.evidence
      : scenario.tryIt;

  return (
    <section
      id="second-test-drive"
      className="py-20 sm:py-24 bg-[#07090d] border-t border-white/10 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
              <Compass className="w-3.5 h-3.5" />
              <span>The Second Test Drive</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.05]">
              What won’t I notice in a{" "}
              <span className="text-[#e4b04a]">10-minute test drive?</span>
            </h2>
            <p className="text-sm sm:text-base text-[#a3b0c0] leading-relaxed">
              The showroom shows you the car on day one. Pick a real situation below and
              tap through what I learned by kilometre 25,249.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenReport}
            className="self-start lg:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 bg-white/5 text-xs font-semibold text-white hover:border-[#e4b04a] hover:text-[#e4b04a] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Open Full Field Report</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3 Scenario Selector Pills */}
        <div className="grid sm:grid-cols-3 gap-3">
          {SCENARIOS.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectScenario(idx)}
                className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer flex items-start gap-3 ${
                  active
                    ? "bg-[#e4b04a]/12 border-[#e4b04a] shadow-[0_0_24px_rgba(228,176,74,0.12)]"
                    : "bg-[#11161f] border-white/10 hover:border-white/25"
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    active
                      ? "bg-[#e4b04a] text-[#07090d]"
                      : "bg-white/5 text-[#e4b04a]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#9eaab6]">
                    0{idx + 1} · {item.label}
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5 leading-snug">
                    {item.question}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Split Stage: Real Photo + Tap-to-Reveal 3-Step Card */}
        <div className="rounded-3xl border border-white/12 bg-[#0d121a] overflow-hidden grid lg:grid-cols-12 shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
          {/* Left Real Photo Evidence */}
          <div className="lg:col-span-7 relative bg-black flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={scenario.id}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.25 }}
                className="relative flex-1 min-h-[260px] sm:min-h-[380px]"
              >
                <img
                  src={scenario.photo}
                  alt={scenario.photoAlt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover absolute inset-0"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090d]/85 via-transparent to-black/25" />

                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 font-mono text-[10px] uppercase tracking-[0.14em] text-[#e4b04a]">
                  {scenario.photoBadge}
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-xs text-white/90 leading-relaxed">
                  {scenario.photoCaption}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Optional contrast photo strip for 20.1 vs 16.0 km/L */}
            {scenario.secondaryPhoto && (
              <div className="flex items-center gap-3 p-3 bg-[#11161f] border-t border-white/10">
                <img
                  src={scenario.secondaryPhoto}
                  alt="Bengaluru arrival cluster showing 16.0 km/l mixed Trip A over 4,006.2 km"
                  loading="lazy"
                  decoding="async"
                  className="w-24 h-14 rounded-lg object-cover border border-white/15 shrink-0"
                />
                <p className="text-[11px] font-mono text-[#a8b4c4] leading-snug">
                  {scenario.secondaryCaption}
                </p>
              </div>
            )}
          </div>

          {/* Right Tap-to-Reveal Panel */}
          <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-white/10">
            <div className="space-y-5">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#e4b04a]">
                  {scenario.situation}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white mt-1 leading-snug">
                  “{scenario.question}”
                </h3>
              </div>

              {/* 3 Tap-to-Reveal Buttons */}
              <div className="flex flex-wrap gap-2">
                {REVEAL_TABS.map((tab) => {
                  const TabIcon = tab.icon;
                  const active = tab.id === activeStep;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => revealStep(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#e4b04a] border-[#e4b04a] text-[#07090d]"
                          : "bg-white/[0.04] border-white/12 text-white/80 hover:border-[#e4b04a]/60 hover:text-white"
                      }`}
                    >
                      <TabIcon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Revealed Content Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${scenario.id}-${activeStep}-${String(isRevealed)}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-2xl border border-white/10 bg-[#11161f] p-5 space-y-3"
                >
                  <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9eaab6]">
                    {activeStep === "noticed"
                      ? "Owner Observation"
                      : activeStep === "evidence"
                      ? "Supporting Logs"
                      : "Practical Takeaway"}
                  </div>
                  <h4 className="text-base font-bold text-white leading-snug">
                    {activeContent.headline}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#b7c2d0] leading-relaxed">
                    {activeContent.body}
                  </p>

                  {activeStep === "evidence" && (
                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 tabular-nums">
                      {scenario.evidence.stats.map((st) => (
                        <div key={st.label}>
                          <div className="text-xs sm:text-sm font-bold text-[#e4b04a]">
                            {st.value}
                          </div>
                          <div className="text-[10px] text-[#8d9aa9] leading-tight mt-0.5">
                            {st.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              {activeStep !== "try" ? (
                <button
                  type="button"
                  onClick={() => revealStep(activeStep === "noticed" ? "evidence" : "try")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#07090d] text-xs font-bold hover:bg-[#e4b04a] transition-colors cursor-pointer"
                >
                  <span>
                    {activeStep === "noticed"
                      ? "Reveal the evidence"
                      : "What to try on your drive"}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="text-[11px] font-mono text-emerald-400">
                  ✓ All 3 takeaways unlocked
                </span>
              )}

              {scenario.discoveryId && (
                <button
                  type="button"
                  onClick={() => onOpenDiscovery(scenario.discoveryId!)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#e4b04a] hover:underline cursor-pointer"
                >
                  <span>{scenario.linkLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
