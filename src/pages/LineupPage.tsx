import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  Fuel,
  Zap,
  Leaf,
  Gauge,
  ExternalLink,
  X,
  Car,
  Award,
  ArrowUpRight,
  Compass,
} from "lucide-react";
import { HONDA_INDIA_LINEUP, type HondaVehicleModel } from "../data/hondaCatalogData";
import { AlphaThreeShowcase } from "../components/AlphaThreeShowcase";

interface ParcmoorBaySpec {
  id: string;
  bayCode: string;
  catalogId: string;
  name: string;
  subtitle: string;
  sideImage: string;
  imageAlt: string;
  featuredBadge?: string;
  accentHex: string;
  variants: {
    label: string;
    powertrain: string;
    power: string;
    mileage: string;
    exShowroom: string;
  }[];
}

const PARCMOOR_SHOWROOM_BAYS: ParcmoorBaySpec[] = [
  {
    id: "bay-elevate",
    bayCode: "BAY 01",
    catalogId: "new-elevate",
    name: "Honda Elevate ZX CVT",
    subtitle: "Platinum White Pearl • 220 mm Clearance Tourer",
    sideImage: "images/lineup/elevate-side-parcmoor.png",
    imageAlt: "Honda Elevate ZX right-facing architectural studio side profile",
    featuredBadge: "Featured Garage • 25,249+ km Ownership Log",
    accentHex: "#ef4444",
    variants: [
      {
        label: "ZX CVT",
        powertrain: "1,498 cc 4-Cyl i-VTEC",
        power: "121 PS / 145 Nm",
        mileage: "16.61 km/l (ARA)",
        exShowroom: "₹ 15,21,000*",
      },
      {
        label: "Range Start",
        powertrain: "1,498 cc 6MT Petrol",
        power: "121 PS / 145 Nm",
        mileage: "15.31 km/l (ARA)",
        exShowroom: "₹ 11,80,000*",
      },
    ],
  },
  {
    id: "bay-city",
    bayCode: "BAY 02",
    catalogId: "new-city",
    name: "Honda City / City e:HEV",
    subtitle: "Radiant Red Metallic • Strong Hybrid & i-VTEC Executive",
    sideImage: "images/lineup/city-side-parcmoor.png",
    imageAlt: "Honda City e:HEV right-facing architectural studio side profile",
    accentHex: "#f43f5e",
    variants: [
      {
        label: "City e:HEV",
        powertrain: "1.5L Atkinson Hybrid",
        power: "126 PS / 253 Nm",
        mileage: "27.26 km/l (e-CVT)",
        exShowroom: "₹ 19,99,900*",
      },
      {
        label: "City i-VTEC",
        powertrain: "1,498 cc DOHC Petrol",
        power: "121 PS / 145 Nm",
        mileage: "17.77 km/l (6MT)",
        exShowroom: "₹ 11,99,900*",
      },
    ],
  },
  {
    id: "bay-amaze",
    bayCode: "BAY 03",
    catalogId: "new-amaze",
    name: "Honda Amaze 3rd Gen",
    subtitle: "Meteoroid Grey Metallic • Compact ADAS Sedan",
    sideImage: "images/lineup/amaze-side-parcmoor.png",
    imageAlt: "Honda Amaze 3rd Gen right-facing architectural studio side profile",
    accentHex: "#38bdf8",
    variants: [
      {
        label: "ZX CVT ADAS",
        powertrain: "1,199 cc 4-Cyl i-VTEC",
        power: "90 PS / 110 Nm",
        mileage: "19.46 km/l (CVT)",
        exShowroom: "₹ 10,89,900*",
      },
      {
        label: "Range Start",
        powertrain: "1,199 cc 5MT Petrol",
        power: "90 PS / 110 Nm",
        mileage: "18.65 km/l (MT)",
        exShowroom: "₹ 7,65,400*",
      },
    ],
  },
];

type FuelFilter = "All" | "Electric" | "Hybrid" | "Petrol";
type BodyFilter = "All" | "SUV" | "Sedan";

interface LineupPageProps {
  onNavigateHome: () => void;
  onJumpToElevateJournal: () => void;
}

export function LineupPage({ onNavigateHome, onJumpToElevateJournal }: LineupPageProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [fuelFilter, setFuelFilter] = useState<FuelFilter>("All");
  const [bodyFilter, setBodyFilter] = useState<BodyFilter>("All");
  const [focusedVehicle, setFocusedVehicle] = useState<HondaVehicleModel | null>(null);
  const [studioViewMode, setStudioViewMode] = useState<"side" | "34">("side");
  const [alphaStudioFrame, setAlphaStudioFrame] = useState<number>(0);
  const [compareIds, setCompareIds] = useState<string[]>(["honda-alpha", "new-elevate"]);
  const [showCompareMatrix, setShowCompareMatrix] = useState(false);
  const [activeBayId, setActiveBayId] = useState<string>("bay-elevate");
  const [bayVariantIdx, setBayVariantIdx] = useState<Record<string, number>>({
    "bay-elevate": 0,
    "bay-city": 0,
    "bay-amaze": 0,
  });

  const activeBay =
    PARCMOOR_SHOWROOM_BAYS.find((b) => b.id === activeBayId) ?? PARCMOOR_SHOWROOM_BAYS[0];
  const activeBayVariant =
    activeBay.variants[bayVariantIdx[activeBay.id] ?? 0] ?? activeBay.variants[0];
  const activeBayCatalog = HONDA_INDIA_LINEUP.find((v) => v.id === activeBay.catalogId);
  const sideRenderByCatalogId: Record<string, string> = {
    "new-elevate": "images/lineup/elevate-side-parcmoor.png",
    "new-city": "images/lineup/city-side-parcmoor.png",
    "new-amaze": "images/lineup/amaze-side-parcmoor.png",
  };
  const [selectedColorByCar, setSelectedColorByCar] = useState<Record<string, number>>({
    "honda-alpha": 0, // Moonlit White Pearl Dual-Tone
    "new-elevate": 0, // Nordic Forest Pearl Dual-Tone
    "new-city": 2, // Radiant Red Metallic
    "all-new-zrv": 0, // Twilight Mist Black Pearl
    "new-amaze": 1, // Obsidian Blue Pearl
    "amaze-2g": 3, // Golden Brown Metallic
  });

  const getActiveColor = (car: HondaVehicleModel) => {
    const idx = selectedColorByCar[car.id] ?? 0;
    return car.colors[idx] ?? car.colors[0];
  };

  const setCarColor = (carId: string, colorIdx: number) => {
    setSelectedColorByCar((prev) => ({ ...prev, [carId]: colorIdx }));
  };

  const filteredLineup = useMemo(() => {
    return HONDA_INDIA_LINEUP.filter((car) => {
      const matchFuel =
        fuelFilter === "All" || car.fuelTypes.includes(fuelFilter);
      const matchBody = bodyFilter === "All" || car.bodyType === bodyFilter;
      return matchFuel && matchBody;
    });
  }, [fuelFilter, bodyFilter]);

  const compareCars = useMemo(() => {
    return HONDA_INDIA_LINEUP.filter((c) => compareIds.includes(c.id));
  }, [compareIds]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (focusedVehicle) setFocusedVehicle(null);
      else if (showCompareMatrix) setShowCompareMatrix(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusedVehicle, showCompareMatrix]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#090A0C] via-[#0D0F13] to-[#121418] text-[#eef2f7] pt-16 pb-20">
      {/* Top Breadcrumb + Parcmoor Editorial Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-mono uppercase tracking-[0.18em] text-white/65 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Elevate Journal</span>
            </button>
            <span className="text-white/20">/</span>
            <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#e4b04a]">
              TheLongOwner • Architectural Studio
            </span>
          </div>

          <a
            href="https://www.hondacarindia.com/virtual-showroom"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 bg-white/[0.04] text-xs text-white/75 hover:text-white hover:border-white/30 transition-colors"
          >
            <span>Source: hondacarindia.com/virtual-showroom</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10"
        >
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/15 text-white/75 text-[11px] font-mono uppercase tracking-[0.22em] mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#e4b04a]" />
              TheLongOwner Architectural Showroom • 25,249+ km Curated Garage
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.06]">
              Honda India Lineup.{" "}
              <span className="text-white/45 font-medium">Pick your drive.</span>
            </h1>
            <p className="text-sm sm:text-base text-white/60 mt-3 leading-relaxed max-w-2xl">
              Side-profile studio perspective bays featuring Honda’s Indian petrol, strong-hybrid
              e:HEV, and flagship electric architecture—anchored to our lived 25,249+ km Elevate
              ownership journal.
            </p>
          </div>

          <button
            type="button"
            onClick={onJumpToElevateJournal}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-mono uppercase tracking-[0.14em] hover:bg-emerald-500/25 transition-colors cursor-pointer self-start lg:self-auto shrink-0"
          >
            <Award className="w-4 h-4" />
            <span>Open 25,249+ km Elevate Log</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      </div>

      {/* SECTION 0: PARCMOOR DARK ARCHITECTURAL SHOWROOM FLOOR BAYS */}
      <section aria-label="Honda India Architectural Showroom Bays" className="max-w-7xl mx-auto px-4 sm:px-6 mb-16">
        <div className="relative rounded-3xl border border-white/12 bg-gradient-to-b from-[#090A0C] via-[#0E1015] to-[#121418] overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
          {/* Overhead Parcmoor Architectural Studio Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[520px] h-[220px] rounded-full border border-white/15 bg-gradient-to-b from-white/[0.11] via-white/[0.02] to-transparent blur-md"
          />

          {/* Subtle Architectural Depth & Continuous Hexagonal Floor Grid SVG */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] opacity-95"
            style={{
              background:
                "linear-gradient(180deg, rgba(9,10,12,0) 0%, rgba(16,18,23,0.9) 40%, rgba(9,10,12,0.98) 100%)",
            }}
          >
            <svg
              className="w-full h-full opacity-[0.46]"
              style={{
                maskImage: "linear-gradient(to bottom, transparent 0%, black 24%, black 90%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, black 24%, black 90%, transparent 100%)",
              }}
            >
              <defs>
                <pattern
                  id="parcmoorHexFloorPattern"
                  width="48"
                  height="41.57"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M24 0 L48 13.86 L48 27.71 L24 41.57 L0 27.71 L0 13.86 Z"
                    fill="none"
                    stroke="rgba(255,255,255,0.095)"
                    strokeWidth="0.9"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#parcmoorHexFloorPattern)" />
            </svg>
          </div>

          {/* Bay Control Header */}
          <div className="relative z-10 px-5 sm:px-8 pt-6 pb-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.2em] text-white/60">
              <span className="w-2 h-2 rounded-full bg-white/85" />
              <span>Parcmoor Showroom Bays • Hover to Spotlight, Click Any Bay for Ivory Studio</span>
            </div>
            <span className="text-[11px] font-mono text-white/40 hidden sm:inline">
              90° Orthographic Side Profiles • Mirror Hex Floor
            </span>
          </div>

          {/* Desktop Side-by-Side 3-Bay Row / Mobile Horizontal Scroll Snap Carousel */}
          <div className="relative z-10 px-4 sm:px-8 pt-4 pb-6 flex lg:grid lg:grid-cols-3 gap-0 overflow-x-auto snap-x snap-mandatory lg:overflow-visible">
            {PARCMOOR_SHOWROOM_BAYS.map((bay, bayIdx) => {
              const isLit = activeBayId === bay.id;
              const vIdx = bayVariantIdx[bay.id] ?? 0;
              const activeSpec = bay.variants[vIdx] ?? bay.variants[0];
              const catalogVehicle = HONDA_INDIA_LINEUP.find((v) => v.id === bay.catalogId);

              return (
                <article
                  key={bay.id}
                  tabIndex={0}
                  onMouseEnter={() => setActiveBayId(bay.id)}
                  onFocus={() => setActiveBayId(bay.id)}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && catalogVehicle) {
                      e.preventDefault();
                      setStudioViewMode("side");
                      setFocusedVehicle(catalogVehicle);
                    }
                  }}
                  onClick={() => {
                    setActiveBayId(bay.id);
                    if (catalogVehicle) {
                      setStudioViewMode("side");
                      setFocusedVehicle(catalogVehicle);
                    }
                  }}
                  className={`group relative snap-center min-w-[86vw] sm:min-w-[440px] lg:min-w-0 transition-all duration-500 flex flex-col justify-between cursor-pointer overflow-hidden border-r border-white/15 last:border-r-0 px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    isLit
                      ? "bg-white/[0.025]"
                      : "bg-transparent hover:bg-white/[0.015]"
                  }`}
                >
                  {/* Overhead LED Ceiling Light Strip + Hover Tag Pill */}
                  <div className="relative pt-4 px-4 flex flex-col items-center">
                    <div
                      className="h-[3px] rounded-full transition-all duration-300"
                      style={{
                        width: isLit ? "76%" : "46%",
                        background: isLit
                          ? "linear-gradient(90deg, transparent, #ffffff 20%, #ffffff 80%, transparent)"
                          : "linear-gradient(90deg, transparent, rgba(255,255,255,0.4) 30%, rgba(255,255,255,0.4) 70%, transparent)",
                        boxShadow: isLit
                          ? `0 0 24px 5px rgba(255,255,255,0.4), 0 4px 30px ${bay.accentHex}70`
                          : "0 0 10px rgba(255,255,255,0.12)",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none w-full h-24 -mt-0.5 transition-opacity duration-300"
                      style={{
                        opacity: isLit ? 0.95 : 0.25,
                        background: `radial-gradient(ellipse 75% 95% at 50% 0%, rgba(255,255,255,0.18) 0%, ${bay.accentHex}1A 45%, transparent 82%)`,
                      }}
                    />

                    {/* Bay Top Pill & Hover Studio Action Hint */}
                    <div className="w-full -mt-20 flex flex-wrap items-center justify-between gap-2 z-20">
                      <span className="text-[10px] font-mono tracking-[0.22em] text-white/55">
                        {bay.bayCode}
                      </span>
                      {bay.featuredBadge ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-[10px] font-mono font-medium">
                          <Compass className="w-3 h-3" />
                          <span>{bay.featuredBadge}</span>
                        </span>
                      ) : (
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[10px] font-mono transition-opacity ${
                            isLit
                              ? "bg-white/15 border-white/30 text-white opacity-100"
                              : "bg-black/40 border-white/10 text-white/55 opacity-80"
                          }`}
                        >
                          Click to Enter Studio →
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Vehicle Grounded on Unified Horizontal Floor Plane + Glossy Inverted Floor Reflection */}
                  <div className="relative px-3 pt-6 pb-8 flex flex-col justify-end">
                    {/* Hex Floor Illumination Spot */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 bottom-4 h-16 transition-opacity duration-300"
                      style={{
                        opacity: isLit ? 1 : 0.22,
                        background: `radial-gradient(ellipse 70% 58% at 50% 72%, ${bay.accentHex}34 0%, rgba(255,255,255,0.1) 48%, transparent 80%)`,
                      }}
                    />

                    {/* Exact Unified Baseline Image Container (all 3 PNGs have tires flush at y=508/520) */}
                    <div className="relative h-44 sm:h-48 lg:h-52 w-full flex items-end justify-center">
                      <img
                        src={bay.sideImage}
                        alt={bay.imageAlt}
                        className={`relative z-20 w-full max-w-[395px] h-auto max-h-full object-contain object-bottom transition-transform duration-500 ${
                          isLit && !shouldReduceMotion ? "scale-[1.045]" : "scale-100"
                        }`}
                      />

                      {/* Glossy Obsidian Floor Inverted Reflection (matches Parcmoor screen recording) */}
                      <img
                        src={bay.sideImage}
                        alt=""
                        aria-hidden="true"
                        className={`pointer-events-none select-none absolute left-1/2 -translate-x-1/2 top-[96%] w-full max-w-[395px] h-auto max-h-full object-contain object-bottom z-[5] origin-top transition-transform duration-500 ${
                          isLit && !shouldReduceMotion ? "scale-[1.045]" : "scale-100"
                        }`}
                        style={{
                          transform: "scaleY(-0.38)",
                          opacity: isLit ? 0.26 : 0.14,
                          filter: "blur(1.2px)",
                          maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 72%)",
                          WebkitMaskImage:
                            "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 72%)",
                        }}
                      />

                      {/* Multi-layered CSS Ground-Contact Shadows directly under tires & chassis */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-[11%] right-[11%] bottom-[2px] h-4 z-10"
                        style={{
                          background:
                            "radial-gradient(ellipse 64% 55% at 50% 50%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.52) 55%, transparent 80%)",
                          filter: "blur(3px)",
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-[20%] bottom-[1px] w-[20%] h-2.5 z-10"
                        style={{
                          background:
                            "radial-gradient(ellipse at center, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.55) 55%, transparent 78%)",
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute right-[20%] bottom-[1px] w-[20%] h-2.5 z-10"
                        style={{
                          background:
                            "radial-gradient(ellipse at center, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.55) 55%, transparent 78%)",
                        }}
                      />
                      {/* White Architectural Bay Stall Baseline + Oversized Floor Number */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-[2px] h-px bg-gradient-to-r from-white/10 via-white/30 to-white/10"
                      />
                    </div>

                    {/* Painted Oversized Floor Number (`01`, `02`, `03`) */}
                    <div
                      aria-hidden="true"
                      className={`mt-2 text-center font-mono text-2xl sm:text-3xl font-bold tracking-[0.25em] transition-colors duration-300 ${
                        isLit ? "text-white/35" : "text-white/12"
                      }`}
                    >
                      0{bayIdx + 1}
                    </div>
                  </div>

                  {/* Compact Tabular Bay Footer Strip */}
                  <div className="px-4 py-3.5 space-y-2.5 border-t border-white/[0.08] bg-[#0B0D11]/90 relative z-20">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                          {bay.name}
                        </h2>
                        <p className="text-[11px] text-white/50 mt-0.5 truncate max-w-[230px]">
                          {bay.subtitle}
                        </p>
                      </div>

                      {bay.variants.length > 1 && (
                        <div className="flex rounded-full bg-white/[0.05] p-0.5 border border-white/10 shrink-0">
                          {bay.variants.map((v, idx) => (
                            <button
                              key={v.label}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setBayVariantIdx((prev) => ({ ...prev, [bay.id]: idx }));
                              }}
                              className={`px-2 py-1 rounded-full text-[10px] font-mono transition-colors cursor-pointer ${
                                vIdx === idx
                                  ? "bg-white text-[#090A0C] font-bold"
                                  : "text-white/60 hover:text-white"
                              }`}
                            >
                              {v.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <dl className="grid grid-cols-2 gap-x-2.5 gap-y-1.5 pt-1.5 border-t border-white/[0.06] text-[10.5px] font-mono tabular-nums">
                      <div>
                        <dt className="text-[9px] uppercase text-white/40">Powertrain</dt>
                        <dd className="text-white/90 truncate">{activeSpec.powertrain}</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase text-white/40">Power</dt>
                        <dd className="text-white/90 truncate">{activeSpec.power}</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase text-white/40">Mileage</dt>
                        <dd className="text-emerald-400 font-semibold truncate">{activeSpec.mileage}</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase text-white/40">Ex-Showroom</dt>
                        <dd className="text-[#e4b04a] font-bold truncate">{activeSpec.exShowroom}</dd>
                      </div>
                    </dl>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Parcmoor Floating Bottom-Left Active Bay Inspector Bar (updates dynamically on hover/tap!) */}
          <div className="relative z-20 px-4 sm:px-8 pb-6 pt-2 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-t border-white/[0.08] bg-black/45 backdrop-blur-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeBay.id}-${activeBayVariant.label}`}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="flex flex-wrap items-center gap-4"
              >
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45">
                    {activeBay.bayCode} • Active Floor Spotlight
                  </div>
                  <div className="text-xl font-bold text-white flex flex-wrap items-center gap-2">
                    <span>{activeBay.name}</span>
                    {activeBay.catalogId === "new-elevate" && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono">
                        25,249+ km Proven
                      </span>
                    )}
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-5 pl-4 border-l border-white/15 font-mono text-xs tabular-nums">
                  <div>
                    <div className="text-[10px] text-white/40">Ex-Showroom</div>
                    <div className="font-bold text-[#e4b04a]">{activeBayVariant.exShowroom}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/40">Powertrain</div>
                    <div className="text-white/90">{activeBayVariant.powertrain}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-white/40">Claimed Mileage</div>
                    <div className="font-semibold text-emerald-400">{activeBayVariant.mileage}</div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeBay.catalogId === "new-elevate" && (
                <button
                  type="button"
                  onClick={onJumpToElevateJournal}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-emerald-400/45 bg-emerald-500/10 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>Read Ownership Log</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
              {activeBayCatalog && (
                <button
                  type="button"
                  onClick={() => {
                    setStudioViewMode("side");
                    setFocusedVehicle(activeBayCatalog);
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-white text-[#090A0C] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#e4b04a] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>Inspect in Ivory Studio</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: TRANSFORMED HONDA ALPHA 3D SPATIAL STAGE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-16">
        <AlphaThreeShowcase />
      </div>

      {/* SECTION 2: COMPLETE 6-MODEL HONDA INDIA RANGE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 pb-6 border-b border-white/10">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#e4b04a]">
              Complete 2026 Portfolio • Electric, Hybrid & i-VTEC
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
              Explore Every Honda Sold in India
            </h2>
          </div>

          {/* Interactive Fuel & Body Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(["All", "Electric", "Hybrid", "Petrol"] as FuelFilter[]).map((fuel) => {
              const Icon =
                fuel === "Electric"
                  ? Zap
                  : fuel === "Hybrid"
                  ? Leaf
                  : fuel === "Petrol"
                  ? Fuel
                  : Car;
              return (
                <button
                  key={fuel}
                  type="button"
                  onClick={() => setFuelFilter(fuel)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    fuelFilter === fuel
                      ? "bg-[#e4b04a] text-[#07090d] border-[#e4b04a]"
                      : "bg-white/5 text-white/70 border-white/10 hover:text-white hover:border-white/25"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{fuel}</span>
                </button>
              );
            })}

            <span className="hidden sm:inline-block w-px h-5 bg-white/15 mx-1" />

            {(["All", "SUV", "Sedan"] as BodyFilter[]).map((body) => (
              <button
                key={body}
                type="button"
                onClick={() => setBodyFilter(body)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer border ${
                  bodyFilter === body
                    ? "bg-white text-[#07090d] border-white font-bold"
                    : "border-white/15 text-white/60 hover:text-white"
                }`}
              >
                {body === "All" ? "All Bodies" : `${body}s`}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowCompareMatrix((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                showCompareMatrix
                  ? "bg-sky-400 text-[#07090d] border-sky-400"
                  : "border-sky-400/40 bg-sky-400/10 text-sky-300 hover:bg-sky-400/20"
              }`}
            >
              {showCompareMatrix
                ? "Hide Comparison"
                : `Compare (${compareIds.length})`}
            </button>
          </div>
        </div>

        {/* Showroom Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredLineup.map((car, idx) => (
              <LineupShowroomCard
                key={car.id}
                car={car}
                index={idx}
                selectedColorIdx={selectedColorByCar[car.id] ?? 0}
                onSelectColor={(colorIdx) => setCarColor(car.id, colorIdx)}
                isComparing={compareIds.includes(car.id)}
                onToggleCompare={() => toggleCompare(car.id)}
                onOpenBay={() => {
                  setStudioViewMode(sideRenderByCatalogId[car.id] ? "side" : "34");
                  setAlphaStudioFrame(0);
                  setFocusedVehicle(car);
                }}
                onJumpElevate={
                  car.id === "new-elevate" ? onJumpToElevateJournal : undefined
                }
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* SECTION 3: COLLAPSIBLE SIDE-BY-SIDE COMPARISON DESK */}
      <AnimatePresence>
        {showCompareMatrix && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 mb-10"
          >
            <div className="rounded-3xl border border-white/12 bg-white/[0.03] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-sky-400">
                    Showroom Advisor Desk
                  </span>
                  <h3 className="text-2xl font-bold text-white mt-0.5">
                    Instant Model Comparison Matrix
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCompareMatrix(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 text-xs text-white/75 hover:text-white cursor-pointer self-start sm:self-auto"
                >
                  <span>Close Desk</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {compareCars.map((car) => (
                  <div
                    key={car.id}
                    className="rounded-2xl border border-white/10 bg-[#0b0f18] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className="text-[10px] font-mono uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full border"
                          style={{
                            borderColor: `${car.accentHex}55`,
                            color: car.accentHex,
                            backgroundColor: `${car.accentHex}15`,
                          }}
                        >
                          {car.fuelTypes.join(" / ")} • {car.bodyType}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleCompare(car.id)}
                          className="text-white/40 hover:text-white cursor-pointer"
                          aria-label={`Remove ${car.name} from comparison`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="h-32 flex items-center justify-center mb-3 bg-gradient-to-b from-white/[0.04] to-transparent rounded-xl p-2">
                        <img
                          src={getActiveColor(car)?.image ?? car.image}
                          alt={`${car.name} — ${getActiveColor(car)?.name ?? ""}`}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>

                      <h4 className="text-lg font-bold text-white">{car.name}</h4>
                      <p className="text-xs text-white/55">{getActiveColor(car)?.name}</p>
                      <p className="text-xl font-mono font-bold text-[#e4b04a] mt-0.5">
                        {car.startingPrice}
                      </p>
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/10 space-y-2 text-xs">
                      <div>
                        <span className="text-white/45 block text-[10px] font-mono uppercase">
                          Powertrain
                        </span>
                        <span className="text-white/90">{car.engineSummary}</span>
                      </div>
                      <div>
                        <span className="text-white/45 block text-[10px] font-mono uppercase">
                          Transmission
                        </span>
                        <span className="text-white/90">{car.transmissionSummary}</span>
                      </div>
                      <div>
                        <span className="text-white/45 block text-[10px] font-mono uppercase">
                          Claimed Efficiency / Range
                        </span>
                        <span className="text-emerald-400 font-semibold">{car.mileageOrRange}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* PARCMOOR WARM-IVORY ARCHITECTURAL CONFIGURATOR STUDIO (opens when clicking any bay or car) */}
      <AnimatePresence>
        {focusedVehicle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.25 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-[#F7F3EC] text-[#141210]"
          >
            {/* Studio Top Bar */}
            <div className="sticky top-0 z-30 border-b border-[#141210]/10 bg-[#F7F3EC]/90 backdrop-blur-md">
              <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold tracking-tight text-[#141210]">
                    Honda Studio
                  </span>
                  <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-[#EFEBE4] text-[11px] font-mono text-[#5A5148]">
                    {focusedVehicle.fuelTypes.join(" / ")} • {focusedVehicle.bodyType}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setFocusedVehicle(null)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#2c2824] transition-colors cursor-pointer inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to the cars</span>
                </button>
              </div>
            </div>

            {/* Parcmoor 2-Column Warm-Ivory Architectural Stage */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.28 }}
              className="max-w-7xl mx-auto px-4 sm:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
            >
              {/* Left Column: Specs, Switcher, Summary Cards & Highlights */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <button
                    type="button"
                    onClick={() => setFocusedVehicle(null)}
                    className="text-xs font-medium text-[#A16207] hover:text-[#78350F] transition-colors cursor-pointer inline-flex items-center gap-1 mb-2"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>To the showroom</span>
                  </button>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#141210]">
                    {focusedVehicle.name}
                  </h2>
                  <p className="text-sm text-[#6B655D] mt-1">{focusedVehicle.tagline}</p>

                  {/* 4 Crisp Metadata Pills matching Parcmoor layout */}
                  <div className="flex flex-wrap gap-2 mt-3.5 text-[11px] font-mono text-[#3F3A34]">
                    <span className="px-2.5 py-1 rounded-full bg-[#EBE5DA] border border-black/8">
                      {focusedVehicle.fuelTypes.join(" / ")}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#EBE5DA] border border-black/8">
                      {focusedVehicle.bodyType}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#EBE5DA] border border-black/8">
                      {focusedVehicle.colors.length} Colors
                    </span>
                    {focusedVehicle.id === "new-elevate" && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-600/15 border border-emerald-700/25 text-emerald-900 font-semibold">
                        25,249+ km Proven
                      </span>
                    )}
                  </div>
                </div>

                {/* Switch Car Dropdown */}
                <div>
                  <label
                    htmlFor="parcmoor-switch-car"
                    className="block text-[11px] font-mono uppercase tracking-[0.16em] text-[#746A5E] mb-1.5"
                  >
                    Switch car
                  </label>
                  <select
                    id="parcmoor-switch-car"
                    value={focusedVehicle.id}
                    onChange={(e) => {
                      const next = HONDA_INDIA_LINEUP.find((c) => c.id === e.target.value);
                      if (next) {
                        setFocusedVehicle(next);
                        setStudioViewMode(sideRenderByCatalogId[next.id] ? "side" : "34");
                        setAlphaStudioFrame(0);
                      }
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#DCD5C9] text-sm font-medium text-[#141210] shadow-xs focus:outline-none focus:ring-2 focus:ring-amber-600 cursor-pointer"
                  >
                    {HONDA_INDIA_LINEUP.map((car) => (
                      <option key={car.id} value={car.id}>
                        {car.name} — {car.startingPrice}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dual Summary Action Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-2xl bg-white border border-[#E5DFD3] p-4 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#746A5E]">
                        Ex-Showroom
                      </span>
                      <div className="text-2xl font-bold text-[#141210] mt-1">
                        {focusedVehicle.startingPrice}
                      </div>
                      <p className="text-[11px] text-[#746A5E] mt-1 leading-snug">
                        {focusedVehicle.priceSubtext}
                      </p>
                    </div>
                    <a
                      href={focusedVehicle.virtualShowroomUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 min-h-[44px] px-4 py-2 rounded-full bg-[#0E0D0C] text-white text-xs font-semibold hover:bg-[#2a2724] transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <span>Official Honda VR</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E5DFD3] p-4 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#746A5E]">
                        {focusedVehicle.id === "new-elevate"
                          ? "Ownership Record"
                          : "Efficiency / Range"}
                      </span>
                      <div className="text-base font-bold text-[#141210] mt-1 leading-snug">
                        {focusedVehicle.id === "new-elevate"
                          ? "25,249+ km Logged"
                          : focusedVehicle.mileageOrRange}
                      </div>
                      <p className="text-[11px] text-[#746A5E] mt-1 leading-snug">
                        {focusedVehicle.engineSummary}
                      </p>
                    </div>
                    {focusedVehicle.id === "new-elevate" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setFocusedVehicle(null);
                          onJumpToElevateJournal();
                        }}
                        className="mt-4 min-h-[44px] px-4 py-2 rounded-full bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <span>Read Journal</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <a
                        href={focusedVehicle.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 min-h-[44px] px-4 py-2 rounded-full bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <span>Official Specs</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Clickable Exterior Paint Finish Picker */}
                <div className="rounded-2xl bg-white border border-[#E5DFD3] p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#746A5E]">
                      Finish:{" "}
                      <strong className="text-[#141210]">
                        {getActiveColor(focusedVehicle)?.name}
                      </strong>
                    </span>
                    <span className="text-[11px] font-mono text-[#746A5E]">
                      {focusedVehicle.colors.length} Finishes
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {focusedVehicle.colors.map((col, idx) => {
                      const active = (selectedColorByCar[focusedVehicle.id] ?? 0) === idx;
                      return (
                        <button
                          key={col.name}
                          type="button"
                          onClick={() => {
                            setCarColor(focusedVehicle.id, idx);
                            if (focusedVehicle.id !== "honda-alpha") {
                              setStudioViewMode("34");
                            }
                          }}
                          title={col.name}
                          aria-label={`Select ${col.name}`}
                          className={`min-h-[44px] px-2.5 py-1.5 rounded-full text-[11px] transition-all cursor-pointer border inline-flex items-center gap-1.5 ${
                            active
                              ? "bg-[#0E0D0C] text-white border-[#0E0D0C] font-semibold"
                              : "bg-[#FAF7F2] border-[#DDD5C9] text-[#3F3A34] hover:border-[#141210]"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                            style={{
                              background: col.roofHex
                                ? `linear-gradient(135deg, ${col.roofHex} 45%, ${col.hex} 48%)`
                                : col.hex,
                            }}
                          />
                          <span className="max-w-[140px] truncate">{col.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Highlights 2x2 Architectural Grid */}
                <div>
                  <h3 className="text-sm font-bold text-[#141210] mb-2.5">Engineering Notes</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {focusedVehicle.highlights.slice(0, 4).map((hl, i) => (
                      <div
                        key={hl}
                        className="rounded-xl bg-white border border-[#E5DFD3] p-3 text-xs text-[#3F3A34] leading-snug"
                      >
                        <div className="text-[10px] font-mono uppercase text-[#A16207] mb-1">
                          Spec 0{i + 1}
                        </div>
                        {hl}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Large Warm-Ivory Studio Vehicle Display & View Switcher Pills */}
              <div className="lg:col-span-7 lg:sticky lg:top-24 flex flex-col items-center justify-center rounded-3xl bg-[#F3EEE4] border border-[#E5DFD3] p-6 sm:p-10 min-h-[380px] sm:min-h-[500px]">
                <div className="relative w-full flex-1 flex items-center justify-center py-6">
                  <AnimatePresence mode="wait">
                    {focusedVehicle.id === "honda-alpha" ? (
                      <motion.img
                        key={`alpha-${getActiveColor(focusedVehicle)?.slug}-${alphaStudioFrame}`}
                        src={`media/alpha360/${
                          getActiveColor(focusedVehicle)?.slug ?? "moonlit-white-black-roof"
                        }/${String(alphaStudioFrame).padStart(2, "0")}.webp`}
                        alt={`${focusedVehicle.name} in ${getActiveColor(focusedVehicle)?.name ?? ""}`}
                        initial={{ opacity: 0.35, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.35 }}
                        transition={{ duration: shouldReduceMotion ? 0.01 : 0.22 }}
                        className="relative z-10 w-full max-w-[640px] max-h-[360px] object-contain"
                      />
                    ) : (
                      <motion.img
                        key={
                          studioViewMode === "side" && sideRenderByCatalogId[focusedVehicle.id]
                            ? sideRenderByCatalogId[focusedVehicle.id]
                            : getActiveColor(focusedVehicle)?.image ?? focusedVehicle.image
                        }
                        src={
                          studioViewMode === "side" && sideRenderByCatalogId[focusedVehicle.id]
                            ? sideRenderByCatalogId[focusedVehicle.id]
                            : getActiveColor(focusedVehicle)?.image ?? focusedVehicle.image
                        }
                        alt={`${focusedVehicle.name} in ${getActiveColor(focusedVehicle)?.name ?? ""}`}
                        initial={{ opacity: 0.35, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.35 }}
                        transition={{ duration: shouldReduceMotion ? 0.01 : 0.22 }}
                        className="relative z-10 w-full max-w-[640px] max-h-[340px] object-contain"
                      />
                    )}
                  </AnimatePresence>

                  {/* Soft Warm-Studio Ground Shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[12%] right-[12%] bottom-5 h-7"
                    style={{
                      background:
                        "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(20,18,16,0.28) 0%, rgba(20,18,16,0.08) 55%, transparent 78%)",
                      filter: "blur(5px)",
                    }}
                  />
                </div>

                {/* Bottom Studio Camera Angle Pill Bar (matching Parcmoor UI) */}
                <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-white border border-[#DDD5C9] p-1.5 shadow-sm">
                  {focusedVehicle.id === "honda-alpha" ? (
                    [
                      { label: "Three quarter", frame: 0 },
                      { label: "Front", frame: 33 },
                      { label: "Side", frame: 5 },
                      { label: "Rear", frame: 18 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setAlphaStudioFrame(preset.frame)}
                        className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                          alphaStudioFrame === preset.frame
                            ? "bg-[#0E0D0C] text-white"
                            : "text-[#5A5148] hover:text-[#141210]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))
                  ) : (
                    <>
                      {sideRenderByCatalogId[focusedVehicle.id] && (
                        <button
                          type="button"
                          onClick={() => setStudioViewMode("side")}
                          className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                            studioViewMode === "side"
                              ? "bg-[#0E0D0C] text-white"
                              : "text-[#5A5148] hover:text-[#141210]"
                          }`}
                        >
                          Side Studio
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setStudioViewMode("34")}
                        className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                          studioViewMode === "34" || !sideRenderByCatalogId[focusedVehicle.id]
                            ? "bg-[#0E0D0C] text-white"
                            : "text-[#5A5148] hover:text-[#141210]"
                        }`}
                      >
                        Three quarter ({getActiveColor(focusedVehicle)?.name?.split(" ")[0]})
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LineupShowroomCard({
  car,
  index,
  selectedColorIdx,
  onSelectColor,
  isComparing,
  onToggleCompare,
  onOpenBay,
  onJumpElevate,
}: {
  car: HondaVehicleModel;
  index: number;
  selectedColorIdx: number;
  onSelectColor: (colorIdx: number) => void;
  isComparing: boolean;
  onToggleCompare: () => void;
  onOpenBay: () => void;
  onJumpElevate?: () => void;
}) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const activeColor = car.colors[selectedColorIdx] ?? car.colors[0];
  const displayImage = activeColor?.image ?? car.image;

  return (
    <motion.article
      layout
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
      transition={{ delay: shouldReduceMotion ? 0 : index * 0.05, duration: shouldReduceMotion ? 0.01 : 0.35 }}
      whileHover={shouldReduceMotion ? undefined : { y: -6 }}
      className="group relative rounded-3xl border border-white/12 bg-[#0c1018] overflow-hidden flex flex-col justify-between hover:border-white/30 transition-all shadow-[0_16px_45px_rgba(0,0,0,0.45)]"
    >
      {/* Dynamic Sweep Light Accent on Hover */}
      <div
        className="h-1 w-full opacity-80"
        style={{ background: `linear-gradient(90deg, ${car.accentHex}, transparent)` }}
      />

      <div className="p-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {car.badge && (
              <span
                className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-[0.16em] font-semibold"
                style={{
                  backgroundColor: `${car.accentHex}20`,
                  color: car.accentHex,
                  border: `1px solid ${car.accentHex}45`,
                }}
              >
                {car.badge}
              </span>
            )}
            {onJumpElevate && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono">
                <Award className="w-3 h-3" />
                25,249+ km Owner Log
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono text-white/45">{car.bodyType}</span>
        </div>

        {/* Official Model Vehicle Image on Lit Stage */}
        <div
          onClick={onOpenBay}
          className="relative h-48 rounded-2xl overflow-hidden flex items-center justify-center p-3 cursor-pointer"
          style={{
            background: `radial-gradient(ellipse at 50% 65%, ${(activeColor?.hex ?? car.accentHex)}38 0%, #070a10 74%)`,
          }}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={displayImage}
              src={displayImage}
              alt={`${car.name} in ${activeColor?.name ?? ""}`}
              initial={{ opacity: 0.45, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.45 }}
              transition={{ duration: 0.18 }}
              loading="lazy"
              className="max-h-full max-w-full object-contain group-hover:scale-108 transition-transform duration-500 drop-shadow-[0_18px_30px_rgba(0,0,0,0.8)]"
            />
          </AnimatePresence>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <h3 className="text-2xl font-bold text-white">{car.name}</h3>
          <span className="text-lg font-mono font-bold text-[#e4b04a]">
            {car.startingPrice}
          </span>
        </div>
        <p className="text-xs text-white/60 mt-1">{car.tagline}</p>

        {/* Key Metrics */}
        <div className="mt-4 space-y-2 text-xs">
          <div className="flex items-start justify-between gap-3 py-1.5 border-b border-white/8">
            <span className="text-white/45 font-mono flex items-center gap-1.5 shrink-0">
              <Gauge className="w-3.5 h-3.5" />
              Engine
            </span>
            <span className="text-white/90 text-right leading-snug">
              {car.engineSummary}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 py-1.5 border-b border-white/8">
            <span className="text-white/45 font-mono">Mileage / Range</span>
            <span className="text-emerald-400 font-semibold text-right">
              {car.mileageOrRange}
            </span>
          </div>
        </div>

        {/* Interactive Clickable Color Swatches */}
        <div className="mt-4 pt-3 border-t border-white/8">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-medium text-white/85 truncate">
              {activeColor?.name}
            </span>
            <span className="text-[10px] font-mono text-white/45 shrink-0">
              {car.colors.length} Colors
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-0.5">
            {car.colors.map((col, colorIdx) => {
              const isSelected = selectedColorIdx === colorIdx;
              return (
                <button
                  key={col.name}
                  type="button"
                  onClick={() => onSelectColor(colorIdx)}
                  title={`Switch ${car.name} to ${col.name}`}
                  aria-label={`Select ${col.name} for ${car.name}`}
                  aria-pressed={isSelected}
                  className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <span
                    className={`w-5 h-5 rounded-full border transition-all block ${
                      isSelected
                        ? "border-white ring-2 ring-white/45 scale-115 shadow-md"
                        : "border-white/30 hover:scale-110 hover:border-white/75"
                    }`}
                    style={{
                      background: col.roofHex
                        ? `linear-gradient(135deg, ${col.roofHex} 45%, ${col.hex} 48%)`
                        : col.hex,
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 bg-white/[0.02] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenBay}
          className="px-4 py-2 rounded-full bg-white text-[#07090d] text-xs font-bold uppercase tracking-[0.12em] hover:bg-[#e4b04a] transition-colors cursor-pointer"
        >
          Inspect Bay
        </button>

        <div className="flex items-center gap-1.5">
          {onJumpElevate && (
            <button
              type="button"
              onClick={onJumpElevate}
              className="px-3 py-2 rounded-full border border-emerald-400/35 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/15 transition-colors cursor-pointer"
            >
              Read Log
            </button>
          )}
          <button
            type="button"
            onClick={onToggleCompare}
            className={`px-3 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
              isComparing
                ? "bg-sky-400/20 border-sky-400 text-sky-300"
                : "border-white/15 text-white/70 hover:text-white"
            }`}
          >
            {isComparing ? "Comparing ✓" : "+ Compare"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
