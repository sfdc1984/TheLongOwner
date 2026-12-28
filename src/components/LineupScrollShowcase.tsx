import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  Compass,
  Fuel,
  Gauge,
  RotateCw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import type { HondaVehicleModel, VehicleColorOption } from "../data/hondaCatalogData";
import { ShowroomScoreEngine, type ScoreSection } from "../utils/showroomScore";

export interface ScrollBaySummary {
  id: string;
  bayNumber: string;
  catalogId: string;
  shortName: string;
  powerStat: string;
  efficiencyStat: string;
  efficiencyLabel: string;
  bodyLabel: string;
  defaultColorIdx: number;
}

interface LineupScrollShowcaseProps {
  bays: ScrollBaySummary[];
  lineup: HondaVehicleModel[];
  activeBayIdx: number;
  onSelectBay: (idx: number) => void;
  getFrameUrl: (carId: string, colorIdx: number, frame: number) => string | null;
  getAvailableColors: (car: HondaVehicleModel) => VehicleColorOption[];
  getSelectedColorIdx: (carId: string) => number;
  onSelectColor: (carId: string, colorIdx: number) => void;
  onOpenStudio: (bayIdx: number) => void;
  onJumpToElevateJournal: () => void;
  hideRail?: boolean;
}

/** Per-model optical zoom normalizing transparent margins so all 5 cars command the 360° turntable evenly */
const TURNTABLE_ZOOM: Record<string, { scale: number; yPct: number }> = {
  "new-amaze": { scale: 1.24, yPct: 7 },
  "new-city": { scale: 1.28, yPct: 3 },
  "new-elevate": { scale: 1.24, yPct: 2 },
  "all-new-zrv": { scale: 1.32, yPct: 4 },
  "honda-alpha": { scale: 1.04, yPct: -1 },
};

const NUMERIC_SPECS: Record<
  string,
  {
    powerPs: number;
    priceLakh: number;
    costPerKm: number;
    costCaption: string;
    effCaption: string;
    mode: "ev" | "hybrid" | "petrol";
  }
> = {
  "new-amaze": {
    powerPs: 90,
    priceLakh: 7.65,
    costPerKm: 5.4,
    costCaption: "₹5.40 / km",
    effCaption: "19.46 km/l CVT",
    mode: "petrol",
  },
  "new-city": {
    powerPs: 126,
    priceLakh: 12.0,
    costPerKm: 3.85,
    costCaption: "₹3.85 / km",
    effCaption: "27.26 km/l e:HEV",
    mode: "hybrid",
  },
  "new-elevate": {
    powerPs: 121,
    priceLakh: 11.8,
    costPerKm: 6.32,
    costCaption: "₹6.32 / km",
    effCaption: "16.61 km/l CVT",
    mode: "petrol",
  },
  "all-new-zrv": {
    powerPs: 184,
    priceLakh: 50.0,
    costPerKm: 4.61,
    costCaption: "₹4.61 / km",
    effCaption: "22.80 km/l e:HEV",
    mode: "hybrid",
  },
  "honda-alpha": {
    powerPs: 165,
    priceLakh: 18.99,
    costPerKm: 0.82,
    costCaption: "₹0.82 / km",
    effCaption: "502 km EV",
    mode: "ev",
  },
};

const RAIL_SECTIONS = [
  { id: "lineup-floor", num: "01", label: "Floor" },
  { id: "lineup-turntable", num: "02", label: "Spin" },
  { id: "lineup-compare", num: "03", label: "Compare" },
  { id: "lineup-alpha", num: "04", label: "ALPHA" },
  { id: "lineup-sheet", num: "05", label: "Specs" },
];

export function LineupScrollShowcase({
  bays,
  lineup,
  activeBayIdx,
  onSelectBay,
  getFrameUrl,
  getAvailableColors,
  getSelectedColorIdx,
  onSelectColor,
  onOpenStudio,
  onJumpToElevateJournal,
  hideRail = false,
}: LineupScrollShowcaseProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement | null>(null);
  const compareRef = useRef<HTMLDivElement | null>(null);

  const [spinFrame, setSpinFrame] = useState(0);
  const [spinProgress, setSpinProgress] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState<ScoreSection>("lineup-floor");
  const [soundOn, setSoundOn] = useState(false);
  const scoreRef = useRef<ShowroomScoreEngine | null>(null);
  const lastQuadrantRef = useRef<number>(-1);

  // 2-car head-to-head comparator defaults: Elevate (bay 2) vs ZR-V (bay 3)
  const [compareLeftIdx, setCompareLeftIdx] = useState(2);
  const [compareRightIdx, setCompareRightIdx] = useState(3);
  const [monthlyKm, setMonthlyKm] = useState(1200);

  const activeBay = bays[activeBayIdx] ?? bays[2];
  const activeCar =
    lineup.find((c) => c.id === activeBay.catalogId) ?? lineup[0];
  const activeColorIdx = getSelectedColorIdx(activeCar.id);
  const activeColors = getAvailableColors(activeCar);
  const activeColorObj = activeColors[activeColorIdx] ?? activeColors[0];

  // Scroll-scrubbed 360° turntable tracking
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const { scrollYProgress: compareScroll } = useScroll({
    target: compareRef,
    offset: ["start end", "center center"],
  });

  const carScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.94, 1.04, 0.98]);
  const carY = useTransform(scrollYProgress, [0, 0.5, 1], [22, 0, -14]);
  const spotX = useTransform(scrollYProgress, [0, 1], ["18%", "82%"]);
  const wordmarkX = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const barScale = useTransform(compareScroll, [0.15, 0.9], [0, 1]);

  useEffect(() => {
    const engine = new ShowroomScoreEngine();
    scoreRef.current = engine;
    return () => {
      engine.dispose();
      scoreRef.current = null;
    };
  }, []);

  useEffect(() => {
    scoreRef.current?.setSection(activeSectionId);
  }, [activeSectionId]);

  const toggleSound = () => {
    const engine = scoreRef.current;
    if (!engine) return;
    if (soundOn) {
      engine.stop();
      setSoundOn(false);
    } else {
      engine.setSection(activeSectionId);
      engine.start();
      setSoundOn(true);
    }
  };

  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => {
      const clamped = Math.max(0, Math.min(1, v));
      setSpinProgress(clamped);
      scoreRef.current?.setScrollProgress(clamped);
      const quad = Math.floor(clamped * 4);
      if (quad !== lastQuadrantRef.current && quad >= 0 && quad < 4) {
        if (lastQuadrantRef.current !== -1) {
          scoreRef.current?.playChime(quad);
        }
        lastQuadrantRef.current = quad;
      }
      if (!shouldReduceMotion) {
        setSpinFrame(Math.round(clamped * 35) % 36);
      }
    });
    return () => unsub();
  }, [scrollYProgress, shouldReduceMotion]);

  // Smoothly rev the i-VTEC engine when scrolling anywhere across the Lineup page
  useEffect(() => {
    if (!soundOn) return;
    const handleScroll = () => {
      scoreRef.current?.onPageScroll(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [soundOn]);

  // Preload 36 frames of the currently selected turntable model for buttery scroll scrubbing
  useEffect(() => {
    if (shouldReduceMotion) return;
    const preloaded: HTMLImageElement[] = [];
    for (let f = 0; f < 36; f += 1) {
      const url = getFrameUrl(activeCar.id, activeColorIdx, f);
      if (!url) continue;
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      preloaded.push(img);
    }
    return () => {
      preloaded.length = 0;
    };
  }, [activeCar.id, activeColorIdx, getFrameUrl, shouldReduceMotion]);

  // Track which lineup section is active for the right-side scroll HUD
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id as ScoreSection);
        }
      },
      { rootMargin: "-28% 0px -48% 0px", threshold: [0.1, 0.25, 0.5] }
    );
    for (const sec of RAIL_SECTIONS) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const currentFrameUrl = useMemo(() => {
    const frameToShow = shouldReduceMotion ? 0 : spinFrame;
    return getFrameUrl(activeCar.id, activeColorIdx, frameToShow) ?? activeCar.image;
  }, [activeCar.id, activeCar.image, activeColorIdx, getFrameUrl, shouldReduceMotion, spinFrame]);

  // Active narrative beat derived from scroll progress
  const beatIndex =
    spinProgress < 0.28 ? 0 : spinProgress < 0.58 ? 1 : spinProgress < 0.84 ? 2 : 3;

  const beatContent = [
    {
      eyebrow: `Bay ${activeBay.bayNumber} • Front Stance`,
      title: activeCar.name,
      detail: activeCar.tagline,
    },
    {
      eyebrow: "Powertrain & Architecture",
      title: activeBay.powerStat,
      detail: `${activeCar.engineSummary} · ${activeCar.transmissionSummary}`,
    },
    {
      eyebrow: activeBay.efficiencyLabel,
      title: activeBay.efficiencyStat,
      detail: activeCar.mileageOrRange,
    },
    {
      eyebrow: "360° Complete • Ready to Inspect",
      title: activeCar.startingPrice,
      detail: activeCar.priceSubtext,
    },
  ][beatIndex];

  const leftBay = bays[compareLeftIdx] ?? bays[2];
  const rightBay = bays[compareRightIdx] ?? bays[3];
  const leftCar = lineup.find((c) => c.id === leftBay.catalogId) ?? lineup[0];
  const rightCar = lineup.find((c) => c.id === rightBay.catalogId) ?? lineup[0];
  const leftSpec = NUMERIC_SPECS[leftCar.id];
  const rightSpec = NUMERIC_SPECS[rightCar.id];

  const maxPower = Math.max(leftSpec.powerPs, rightSpec.powerPs, 184);
  const maxPrice = Math.max(leftSpec.priceLakh, rightSpec.priceLakh, 50);
  const maxCostPerKm = 6.5;

  // Running cost comparison (transparent benchmarks: ₹105/L petrol, ₹8/kWh home charge)
  const costPetrol = Math.round((monthlyKm / 16.61) * 105);
  const costHybrid = Math.round((monthlyKm / 27.26) * 105);
  const costEv = Math.round((monthlyKm / 502) * 51.3 * 8);

  return (
    <>
      {/* Floating Ambient Scroll-Score Toggle (always opt-in, stops cleanly on exit) */}
      {!hideRail && (
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? "Mute scroll-driven 1.5L i-VTEC engine sound" : "Enable scroll-driven 1.5L i-VTEC engine sound"}
          className={`fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-full border backdrop-blur-md text-[11px] font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer shadow-lg ${
            soundOn
              ? "bg-[#e4b04a] border-[#e4b04a] text-[#07090d] font-bold"
              : "bg-[#07090d]/82 border-white/15 text-white/80 hover:border-[#e4b04a]/60 hover:text-white"
          }`}
        >
          {soundOn ? (
            <>
              <Volume2 className="w-3.5 h-3.5" />
              <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                <span className="w-[2px] h-2 bg-[#07090d] rounded-full animate-pulse" />
                <span className="w-[2px] h-3 bg-[#07090d] rounded-full animate-pulse [animation-delay:150ms]" />
                <span className="w-[2px] h-1.5 bg-[#07090d] rounded-full animate-pulse [animation-delay:300ms]" />
              </span>
              <span>i-VTEC On</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-[#e4b04a]" />
              <span>i-VTEC Sound</span>
            </>
          )}
        </button>
      )}

      {/* Subtle Right-Edge Floating Scroll Progress Rail (xl+ screens) */}
      {!hideRail && (
      <nav
        aria-label="Lineup section progress"
        className="hidden xl:flex fixed right-4 top-[30%] -translate-y-1/2 z-40 flex-col gap-2.5 px-2.5 py-3 rounded-full bg-[#07090d]/72 border border-white/10 backdrop-blur-md"
      >
        {RAIL_SECTIONS.map((sec) => {
          const isActive = activeSectionId === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() =>
                document.getElementById(sec.id)?.scrollIntoView({ behavior: "smooth" })
              }
              className="group flex items-center justify-end gap-2 cursor-pointer"
              title={sec.label}
            >
              <span
                className={`text-[9px] font-mono uppercase tracking-[0.14em] transition-colors ${
                  isActive ? "text-[#e4b04a]" : "text-white/35 group-hover:text-white/80"
                }`}
              >
                {sec.label}
              </span>
              <span
                className={`h-1.5 rounded-full transition-colors ${
                  isActive ? "w-5 bg-[#e4b04a]" : "w-1.5 bg-white/25 group-hover:bg-white/60"
                }`}
              />
            </button>
          );
        })}
      </nav>
      )}

      {/* =====================================================================
          SCROLL-DRIVEN 360° TURNTABLE CHAPTER (Crisp 180vh sticky track!)
         ===================================================================== */}
      <section
        id="lineup-turntable"
        ref={trackRef}
        className={`relative border-t border-white/10 ${
          shouldReduceMotion ? "py-16" : "min-h-[180vh]"
        }`}
      >
        <div
          className={`${
            shouldReduceMotion ? "" : "sticky top-16 h-[calc(100vh-4rem)]"
          } w-full flex flex-col justify-between overflow-hidden bg-[#07090d]`}
        >
          {/* Clean Slate-Navy Studio Back Wall (no ceiling hexes crowding the turntable labels & selector pills) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 72% 52% at 50% 8%, rgba(205,222,255,0.16) 0%, rgba(22,42,76,0.74) 40%, rgba(9,15,28,0.96) 72%, #04070e 100%)",
            }}
          />
          {/* Top bar: Chapter label + Bay 01–05 selector pills */}
          <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#e4b04a]">
                Scroll-Driven 360° Turntable
              </span>
              <p className="text-xs text-white/55 mt-0.5">
                {shouldReduceMotion
                  ? "Select a model to inspect its showroom stance."
                  : "Keep scrolling to rotate the car smoothly through all 36 angles."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {bays.map((bay, idx) => {
                const selected = idx === activeBayIdx;
                return (
                  <button
                    key={bay.id}
                    type="button"
                    onClick={() => {
                      onSelectBay(idx);
                      scoreRef.current?.playChime(idx);
                    }}
                    className={`min-h-[34px] px-3 rounded-full text-[11px] font-mono border transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#e4b04a] border-[#e4b04a] text-[#07090d] font-bold"
                        : "bg-white/[0.03] border-white/15 text-white/70 hover:text-white hover:border-white/35"
                    }`}
                  >
                    {bay.bayNumber} · {bay.shortName.replace("Honda ", "").replace("New ", "")}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center Pinned Car Turntable + Grounded Glossy Hex-Floor Stage (isolated ABOVE the text dock!) */}
          <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 pt-2 pb-0 min-h-0 overflow-hidden">
            {!shouldReduceMotion && (
              <motion.div
                aria-hidden="true"
                style={{ left: spotX }}
                className="pointer-events-none absolute top-[10%] -translate-x-1/2 w-[36vw] h-[36vw] max-w-[460px] max-h-[460px] rounded-full blur-[90px] bg-[#e4b04a]/[0.09]"
              />
            )}
            {!shouldReduceMotion && (
              <motion.div
                aria-hidden="true"
                style={{ x: wordmarkX }}
                className="pointer-events-none absolute inset-x-0 top-[14%] flex justify-center overflow-hidden select-none"
              >
                <span className="font-serif text-[clamp(4.2rem,14vw,12rem)] font-semibold tracking-tight text-white/[0.035] whitespace-nowrap uppercase leading-none">
                  {activeBay.shortName}
                </span>
              </motion.div>
            )}

            {/* Dedicated Hex Floor Plane seated behind wheels & reflection ONLY — never under the text dock */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[-34%] bottom-0 h-[44%] overflow-hidden"
              style={{
                backgroundColor: "#020306",
                transform: "perspective(540px) rotateX(62deg)",
                transformOrigin: "center bottom",
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='110.85'%3E%3Cpath d='M32 0l32 18.47v36.95L32 73.9 0 55.42V18.47zM32 73.9v36.95M0 55.42L-32 73.9M64 55.42l32 18.47' fill='none' stroke='%23d4d8e2' stroke-opacity='.5' stroke-width='2.1'/%3E%3C/svg%3E")`,
                  backgroundSize: "108px 186px",
                  backgroundPosition: "center bottom",
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='110.85'%3E%3Cpath d='M32 0l32 18.47v36.95L32 73.9 0 55.42V18.47zM32 73.9v36.95' fill='none' stroke='%23e4b04a' stroke-opacity='.26' stroke-width='1.1'/%3E%3C/svg%3E")`,
                  backgroundSize: "108px 186px",
                  backgroundPosition: "center bottom",
                }}
              />
            </div>

            <motion.div
              style={shouldReduceMotion ? undefined : { scale: carScale, y: carY }}
              className="relative z-10 w-full max-w-5xl aspect-[16/7.2] flex flex-col items-center justify-center -translate-y-1 sm:-translate-y-2"
            >
              {(() => {
                const zoom = TURNTABLE_ZOOM[activeCar.id] ?? { scale: 1.15, yPct: 0 };
                return (
                  <div
                    className="relative w-full h-full flex items-center justify-center transition-transform duration-300"
                    style={{ transform: `translateY(${zoom.yPct}%) scale(${zoom.scale})` }}
                  >
                    <div
                      aria-hidden="true"
                      className="absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[68%] h-10 rounded-[100%] bg-black/80 blur-2xl"
                    />
                    <img
                      src={currentFrameUrl}
                      alt={`${activeCar.name} — angle ${spinFrame * 10}°`}
                      className="relative z-10 w-full h-full object-contain drop-shadow-[0_26px_44px_rgba(0,0,0,0.6)]"
                      draggable={false}
                    />
                    {/* Live mirrored floor reflection sitting right ON the hex tiles */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-[82%] h-[36%] overflow-hidden opacity-30"
                      style={{
                        maskImage:
                          "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 50%, transparent 96%)",
                        WebkitMaskImage:
                          "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 50%, transparent 96%)",
                      }}
                    >
                      <img
                        src={currentFrameUrl}
                        alt=""
                        draggable={false}
                        className="w-full h-full object-contain origin-center scale-y-[-1] blur-[1px]"
                      />
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </div>

          {/* Solid Obsidian Narrative Dock — ZERO hex tile overlap behind text, swatches, or buttons! */}
          <div className="relative z-20 w-full bg-[#04070e] border-t border-white/12">
            <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 pb-5 sm:pb-6 space-y-3">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-xl">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
                  {beatContent.eyebrow}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white tracking-tight mt-0.5 leading-tight">
                  {beatContent.title}
                </h2>
                <p className="text-xs sm:text-sm text-white/65 mt-1 leading-relaxed">
                  {beatContent.detail}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {/* Inline Paint Swatches so users can swap finishes while scroll-spinning */}
                <div
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/[0.04] border border-white/12"
                  title={activeColorObj?.name ?? "Exterior Finish"}
                >
                  {activeColors.map((col, idx) => {
                    const chosen = idx === activeColorIdx;
                    return (
                      <button
                        key={`${activeCar.id}-${col.name}`}
                        type="button"
                        onClick={() => {
                          onSelectColor(activeCar.id, idx);
                          scoreRef.current?.playChime(idx + 2);
                        }}
                        aria-label={`Switch ${activeCar.name} paint to ${col.name}`}
                        aria-pressed={chosen}
                        className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                          chosen
                            ? "scale-115 border-[#e4b04a] ring-2 ring-[#e4b04a]/40"
                            : "border-white/30 hover:scale-110"
                        }`}
                        style={{
                          background: col.roofHex
                            ? `linear-gradient(135deg, ${col.roofHex} 50%, ${col.hex} 50%)`
                            : col.hex,
                        }}
                      />
                    );
                  })}
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/[0.04] border border-white/12 text-[11px] font-mono text-white/75">
                  <RotateCw className="w-3.5 h-3.5 text-[#e4b04a]" />
                  <span>{String(spinFrame * 10).padStart(3, "0")}°</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById("lineup-compare")?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 rounded-full border border-white/15 bg-white/[0.04] text-[11px] font-medium text-white/80 hover:text-white hover:border-white/35 transition-colors cursor-pointer"
                >
                  <span>Skip to Compare</span>
                  <ArrowDown className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStudio(activeBayIdx)}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-full bg-[#e4b04a] text-[#07090d] text-xs font-bold hover:bg-[#f2c464] transition-colors cursor-pointer"
                >
                  <span>Open 360° Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Thin Gold Scroll Progress Track */}
            <div className="h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#e4b04a] transition-[width] duration-75"
                style={{ width: `${Math.max(4, Math.round(spinProgress * 100))}%` }}
              />
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          HEAD-TO-HEAD 2-CAR COMPARATOR + RUNNING COST + OWNER BRIDGE
         ===================================================================== */}
      <section
        id="lineup-compare"
        ref={compareRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-12 border-t border-white/10"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#e4b04a]">
              Side-by-Side Showroom Matchup
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-white tracking-tight">
              Compare Any Two Hondas Live
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="relative">
              <select
                aria-label="Choose first model to compare"
                value={compareLeftIdx}
                onChange={(e) => setCompareLeftIdx(Number(e.target.value))}
                className="appearance-none min-h-[40px] pl-4 pr-9 rounded-full bg-[#11161f] border border-white/15 hover:border-[#e4b04a]/50 text-white font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a]"
              >
                {bays.map((b, i) => (
                  <option key={b.id} value={i}>
                    {b.shortName}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#e4b04a]" />
            </div>
            <span className="font-mono text-[11px] text-white/40 uppercase">vs</span>
            <div className="relative">
              <select
                aria-label="Choose second model to compare"
                value={compareRightIdx}
                onChange={(e) => setCompareRightIdx(Number(e.target.value))}
                className="appearance-none min-h-[40px] pl-4 pr-9 rounded-full bg-[#11161f] border border-white/15 hover:border-[#e4b04a]/50 text-white font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a]"
              >
                {bays.map((b, i) => (
                  <option key={b.id} value={i}>
                    {b.shortName}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#e4b04a]" />
            </div>
          </div>
        </div>

        {/* Two-Car Visual Cards + Scroll-Animated Metric Bars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { idx: compareLeftIdx, bay: leftBay, car: leftCar, spec: leftSpec },
            { idx: compareRightIdx, bay: rightBay, car: rightCar, spec: rightSpec },
          ].map(({ idx, bay, car, spec }, cardPos) => (
            <motion.div
              key={`${car.id}-${cardPos}`}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: cardPos * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl border border-white/10 bg-[#11161f]/90 p-5 sm:p-6 flex flex-col gap-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#e4b04a]">
                    Bay {bay.bayNumber} • {bay.bodyLabel}
                  </span>
                  <h3 className="text-2xl font-bold text-white mt-0.5">{car.name}</h3>
                </div>
                <span className="text-sm font-mono font-semibold text-white/90">
                  {car.startingPrice}
                </span>
              </div>

              <div className="h-44 sm:h-52 rounded-2xl bg-gradient-to-b from-white/[0.04] to-transparent flex items-center justify-center p-3">
                <img
                  src={getFrameUrl(car.id, getSelectedColorIdx(car.id), 0) ?? car.image}
                  alt={car.name}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)]"
                />
              </div>

              {/* Scroll-animated bars */}
              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between font-mono text-[11px] mb-1">
                    <span className="text-white/55 inline-flex items-center gap-1.5">
                      <Gauge className="w-3 h-3 text-[#e4b04a]" /> Output
                    </span>
                    <span className="text-white font-semibold">{spec.powerPs} PS</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <motion.div
                      style={
                        shouldReduceMotion
                          ? { scaleX: spec.powerPs / maxPower }
                          : { scaleX: barScale, width: `${(spec.powerPs / maxPower) * 100}%` }
                      }
                      className="h-full origin-left rounded-full bg-[#e4b04a]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-mono text-[11px] mb-1 gap-2">
                    <span className="text-white/55 inline-flex items-center gap-1.5">
                      {spec.mode === "ev" ? (
                        <Zap className="w-3 h-3 text-sky-400" />
                      ) : (
                        <Fuel className="w-3 h-3 text-emerald-400" />
                      )}
                      Running Cost ({spec.effCaption})
                    </span>
                    <span className="text-white font-semibold whitespace-nowrap">
                      {spec.costCaption}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <motion.div
                      style={
                        shouldReduceMotion
                          ? { scaleX: Math.max(0.08, spec.costPerKm / maxCostPerKm) }
                          : {
                              scaleX: barScale,
                              width: `${Math.max(8, (spec.costPerKm / maxCostPerKm) * 100)}%`,
                            }
                      }
                      className={`h-full origin-left rounded-full ${
                        spec.mode === "ev" ? "bg-sky-400" : spec.mode === "hybrid" ? "bg-emerald-400" : "bg-amber-400/85"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-mono text-[11px] mb-1">
                    <span className="text-white/55">Entry Ex-Showroom</span>
                    <span className="text-white font-semibold">₹ {spec.priceLakh.toFixed(2)} L</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <motion.div
                      style={
                        shouldReduceMotion
                          ? { scaleX: spec.priceLakh / maxPrice }
                          : { scaleX: barScale, width: `${(spec.priceLakh / maxPrice) * 100}%` }
                      }
                      className="h-full origin-left rounded-full bg-white/55"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-white/50 truncate pr-2">
                  {car.transmissionSummary}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenStudio(idx)}
                  className="shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold text-[#e4b04a] hover:text-[#f2c464] transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>360° Studio</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Running Cost Mini-Slider + Owner's Elevate Bridge */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#11161f]/90 p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
                  <SlidersHorizontal className="w-3 h-3" /> Monthly Running Cost Snapshot
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  Petrol vs Hybrid vs Pure EV
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 font-mono text-xs text-white">
                {monthlyKm.toLocaleString("en-IN")} km / mo
              </span>
            </div>

            <input
              type="range"
              min={500}
              max={3000}
              step={100}
              value={monthlyKm}
              onChange={(e) => setMonthlyKm(Number(e.target.value))}
              aria-label="Monthly driving distance in kilometres"
              className="w-full h-2 accent-[#e4b04a] cursor-pointer"
            />

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Elevate i-VTEC", note: "16.61 km/l", cost: costPetrol, color: "text-white" },
                { label: "City e:HEV", note: "27.26 km/l", cost: costHybrid, color: "text-emerald-400" },
                { label: "ALPHA LFP EV", note: "51.3 kWh home", cost: costEv, color: "text-sky-400" },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-2xl border border-white/10 bg-black/30 p-3 sm:p-4"
                >
                  <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-white/50 truncate">
                    {row.label}
                  </div>
                  <div className={`text-lg sm:text-xl font-bold font-mono mt-1 ${row.color}`}>
                    ₹{row.cost.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-white/40 mt-0.5">{row.note}</div>
                </div>
              ))}
            </div>
            <p className="text-[10px] font-mono text-white/35">
              Illustrative estimate using ₹105/L petrol & ₹8/kWh home charging on claimed ARAI/MIDC figures.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-[#e4b04a]/30 bg-gradient-to-br from-[#19150c] via-[#11161f] to-[#0b0f17] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
                <Compass className="w-3.5 h-3.5" /> Owner&apos;s Real-World Bridge
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white leading-tight">
                Specs are the brochure.{" "}
                <span className="text-[#e4b04a]">25,249 km</span> is the truth.
              </h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                Before choosing from the showroom floor, read the unedited DriveLab discoveries
                from living with a Platinum White Elevate ZX CVT across NH 44.
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToElevateJournal}
              className="min-h-[44px] self-start inline-flex items-center gap-2 px-5 rounded-full bg-[#e4b04a] text-[#07090d] text-xs font-bold hover:bg-[#f2c464] transition-colors cursor-pointer"
            >
              <span>Read Elevate DriveLab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
