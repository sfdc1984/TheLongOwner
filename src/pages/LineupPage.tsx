import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  Fuel,
  Leaf,
  ExternalLink,
  X,
  Car,
  Award,
  ArrowUpRight,
  Compass,
  RotateCw,
  Pause,
  MoveHorizontal,
} from "lucide-react";
import { HONDA_INDIA_LINEUP, type HondaVehicleModel } from "../data/hondaCatalogData";
import { AlphaThreeShowcase } from "../components/AlphaThreeShowcase";

type FuelFilter = "All" | "Hybrid" | "Petrol";
type BodyFilter = "All" | "SUV" | "Sedan";
type StudioAngleKey = "side" | "front34" | "rear34";

interface ParcmoorBaySpec {
  id: string;
  bayCode: string;
  catalogId: string;
  name: string;
  subtitle: string;
  bodyType: "SUV" | "Sedan";
  fuelTags: ("Hybrid" | "Petrol")[];
  sideImage: string;
  rearImage: string;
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
    bodyType: "SUV",
    fuelTags: ["Petrol"],
    sideImage: "images/lineup/elevate-side-parcmoor.png",
    rearImage: "media/photos/elevate-rear34-studio.jpg",
    imageAlt: "Honda Elevate ZX architectural studio model",
    featuredBadge: "Featured Garage • 25,249+ km Log",
    accentHex: "#ef4444",
    variants: [
      {
        label: "ZX CVT",
        powertrain: "1,498 cc 4-Cyl i-VTEC",
        power: "121 PS / 145 Nm",
        mileage: "16.61 km/l (CVT)",
        exShowroom: "₹ 15,21,000*",
      },
      {
        label: "Range Start",
        powertrain: "1,498 cc 6MT Petrol",
        power: "121 PS / 145 Nm",
        mileage: "15.31 km/l (MT)",
        exShowroom: "₹ 11,80,000*",
      },
    ],
  },
  {
    id: "bay-city",
    bayCode: "BAY 02",
    catalogId: "new-city",
    name: "Honda City / City e:HEV",
    subtitle: "Radiant Red Metallic • Strong Hybrid & i-VTEC Icon",
    bodyType: "Sedan",
    fuelTags: ["Hybrid", "Petrol"],
    sideImage: "images/lineup/city-side-parcmoor.png",
    rearImage: "images/lineup/city-rear34-parcmoor.png",
    imageAlt: "Honda City e:HEV architectural studio model",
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
    bodyType: "Sedan",
    fuelTags: ["Petrol"],
    sideImage: "images/lineup/amaze-side-parcmoor.png",
    rearImage: "images/lineup/amaze-rear34-parcmoor.png",
    imageAlt: "Honda Amaze 3rd Gen architectural studio model",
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
  {
    id: "bay-zrv",
    bayCode: "BAY 04",
    catalogId: "all-new-zrv",
    name: "All New Honda ZR-V",
    subtitle: "Platinum White Pearl • Sports e:HEV Global C-SUV",
    bodyType: "SUV",
    fuelTags: ["Hybrid"],
    sideImage: "images/lineup/zrv-side-parcmoor.png",
    rearImage: "images/lineup/zrv-rear34-parcmoor.png",
    imageAlt: "Honda ZR-V e:HEV architectural studio model",
    accentHex: "#f59e0b",
    variants: [
      {
        label: "Sports e:HEV",
        powertrain: "2.0L DI Atkinson Hybrid",
        power: "184 PS / 315 Nm",
        mileage: "22.80 km/l (e-CVT)",
        exShowroom: "₹ 49,99,900*",
      },
    ],
  },
];

const TURNTABLE_ANGLE_SEQ: StudioAngleKey[] = ["side", "front34", "rear34"];

interface LineupPageProps {
  onNavigateHome: () => void;
  onJumpToElevateJournal: () => void;
}

export function LineupPage({ onNavigateHome, onJumpToElevateJournal }: LineupPageProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [fuelFilter, setFuelFilter] = useState<FuelFilter>("All");
  const [bodyFilter, setBodyFilter] = useState<BodyFilter>("All");
  const [activeBayId, setActiveBayId] = useState<string>("bay-elevate");
  const [bayAutoSpin, setBayAutoSpin] = useState<boolean>(() => !shouldReduceMotion);
  const [bayAngleStep, setBayAngleStep] = useState<number>(0);

  const [focusedVehicle, setFocusedVehicle] = useState<HondaVehicleModel | null>(null);
  const [studioAngle, setStudioAngle] = useState<StudioAngleKey>("front34");
  const [studioAutoSpin, setStudioAutoSpin] = useState<boolean>(true);
  const [alphaStudioFrame, setAlphaStudioFrame] = useState<number>(0);

  const [compareIds, setCompareIds] = useState<string[]>(["new-elevate", "new-city", "all-new-zrv"]);
  const [showCompareMatrix, setShowCompareMatrix] = useState<boolean>(false);
  const [bayVariantIdx, setBayVariantIdx] = useState<Record<string, number>>({
    "bay-elevate": 0,
    "bay-city": 0,
    "bay-amaze": 0,
    "bay-zrv": 0,
  });
  const [selectedColorByCar, setSelectedColorByCar] = useState<Record<string, number>>({
    "honda-alpha": 0,
    "new-elevate": 9, // Platinum White Pearl matching studio profile
    "new-city": 2, // Radiant Red Metallic matching studio profile
    "all-new-zrv": 1, // Platinum White Pearl matching studio profile
    "new-amaze": 5, // Meteoroid Grey Metallic matching studio profile
    "amaze-2g": 3,
  });

  const dragStartRef = useRef<number | null>(null);

  // Respect prefers-reduced-motion automatically
  useEffect(() => {
    if (shouldReduceMotion) {
      setBayAutoSpin(false);
      setStudioAutoSpin(false);
    }
  }, [shouldReduceMotion]);

  // Obsidian showroom gentle rotating turntable cadence across all 4 cars
  useEffect(() => {
    if (!bayAutoSpin || shouldReduceMotion || focusedVehicle) return;
    const id = window.setInterval(() => {
      setBayAngleStep((s) => (s + 1) % TURNTABLE_ANGLE_SEQ.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [bayAutoSpin, shouldReduceMotion, focusedVehicle]);

  // Ivory studio modal auto-spin turntable (36 frames for ALPHA; 3 real studio angles for Elevate/City/Amaze/ZR-V)
  useEffect(() => {
    if (!focusedVehicle || !studioAutoSpin || shouldReduceMotion) return;
    if (focusedVehicle.id === "honda-alpha") {
      const id = window.setInterval(() => {
        setAlphaStudioFrame((f) => (f + 1) % 36);
      }, 150);
      return () => window.clearInterval(id);
    }
    const id = window.setInterval(() => {
      setStudioAngle((prev) => {
        const i = TURNTABLE_ANGLE_SEQ.indexOf(prev);
        return TURNTABLE_ANGLE_SEQ[(i + 1) % TURNTABLE_ANGLE_SEQ.length];
      });
    }, 2200);
    return () => window.clearInterval(id);
  }, [focusedVehicle, studioAutoSpin, shouldReduceMotion]);

  // Escape key closes Ivory studio or Compare desk
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (focusedVehicle) setFocusedVehicle(null);
      else if (showCompareMatrix) setShowCompareMatrix(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusedVehicle, showCompareMatrix]);

  const filteredBays = useMemo(() => {
    return PARCMOOR_SHOWROOM_BAYS.filter((bay) => {
      const matchFuel = fuelFilter === "All" || bay.fuelTags.includes(fuelFilter);
      const matchBody = bodyFilter === "All" || bay.bodyType === bodyFilter;
      return matchFuel && matchBody;
    });
  }, [fuelFilter, bodyFilter]);

  useEffect(() => {
    if (filteredBays.length > 0 && !filteredBays.some((b) => b.id === activeBayId)) {
      setActiveBayId(filteredBays[0].id);
    }
  }, [filteredBays, activeBayId]);

  const activeBay =
    filteredBays.find((b) => b.id === activeBayId) ??
    filteredBays[0] ??
    PARCMOOR_SHOWROOM_BAYS[0];
  const activeBayVariant =
    activeBay.variants[bayVariantIdx[activeBay.id] ?? 0] ?? activeBay.variants[0];
  const activeBayCatalog = HONDA_INDIA_LINEUP.find((v) => v.id === activeBay.catalogId);

  const compareCars = useMemo(() => {
    return HONDA_INDIA_LINEUP.filter((c) => compareIds.includes(c.id));
  }, [compareIds]);

  const getActiveColor = (car: HondaVehicleModel) => {
    const idx = selectedColorByCar[car.id] ?? 0;
    return car.colors[idx] ?? car.colors[0];
  };

  const setCarColor = (carId: string, colorIdx: number) => {
    setSelectedColorByCar((prev) => ({ ...prev, [carId]: colorIdx }));
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const getBayTurntableSrc = (bay: ParcmoorBaySpec, bayIndex: number): string => {
    if (!bayAutoSpin) return bay.sideImage;
    // Offset phase subtly by bay index so bays gently showcase staggered studio perspectives
    const step = TURNTABLE_ANGLE_SEQ[(bayAngleStep + bayIndex) % TURNTABLE_ANGLE_SEQ.length];
    if (step === "side") return bay.sideImage;
    if (step === "rear34") return bay.rearImage;
    const cat = HONDA_INDIA_LINEUP.find((v) => v.id === bay.catalogId);
    return (cat ? getActiveColor(cat)?.image ?? cat.image : null) ?? bay.sideImage;
  };

  const handleStudioDragStart = (clientX: number) => {
    dragStartRef.current = clientX;
    setStudioAutoSpin(false);
  };

  const handleStudioDragMove = (clientX: number) => {
    if (dragStartRef.current === null || !focusedVehicle) return;
    const dx = clientX - dragStartRef.current;
    if (focusedVehicle.id === "honda-alpha") {
      if (Math.abs(dx) >= 16) {
        const delta = dx > 0 ? 1 : -1;
        setAlphaStudioFrame((f) => (f + delta + 36) % 36);
        dragStartRef.current = clientX;
      }
      return;
    }
    if (Math.abs(dx) >= 48) {
      const dir = dx > 0 ? 1 : -1;
      setStudioAngle((prev) => {
        const idx = TURNTABLE_ANGLE_SEQ.indexOf(prev);
        return TURNTABLE_ANGLE_SEQ[(idx + dir + TURNTABLE_ANGLE_SEQ.length) % TURNTABLE_ANGLE_SEQ.length];
      });
      dragStartRef.current = clientX;
    }
  };

  const handleStudioDragEnd = () => {
    dragStartRef.current = null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#090A0C] via-[#0D0F13] to-[#121418] text-[#eef2f7] pt-16 pb-20">
      {/* Top Breadcrumb + Unified Parcmoor Header + Filter Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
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
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10"
        >
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/15 text-white/75 text-[11px] font-mono uppercase tracking-[0.22em] mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#e4b04a]" />
              Parcmoor Architectural Showroom • 4 Rotating Models
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.06]">
              Honda India Lineup.{" "}
              <span className="text-white/45 font-medium">Pick your drive.</span>
            </h1>
            <p className="text-sm sm:text-base text-white/60 mt-2.5 leading-relaxed max-w-2xl">
              Elevate ZX CVT, City / City e:HEV, Amaze 3rd Gen, and All-New ZR-V e:HEV presented in
              one unified obsidian hexagonal showroom—click any bay for the rotating warm-ivory studio.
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

        {/* Single Unified Showroom Toolbar (No Duplicate Bottom Card Grid!) */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(["All", "Hybrid", "Petrol"] as FuelFilter[]).map((fuel) => {
              const Icon = fuel === "Hybrid" ? Leaf : fuel === "Petrol" ? Fuel : Car;
              return (
                <button
                  key={fuel}
                  type="button"
                  onClick={() => setFuelFilter(fuel)}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    fuelFilter === fuel
                      ? "bg-[#e4b04a] text-[#090A0C] border-[#e4b04a]"
                      : "bg-white/[0.04] text-white/75 border-white/12 hover:text-white hover:border-white/30"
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
                className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer border ${
                  bodyFilter === body
                    ? "bg-white text-[#090A0C] border-white font-bold"
                    : "border-white/15 text-white/65 hover:text-white"
                }`}
              >
                {body === "All" ? "All Bodies" : `${body}s`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBayAutoSpin((v) => !v)}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer border ${
                bayAutoSpin
                  ? "bg-white/12 text-white border-white/30"
                  : "bg-white/[0.03] text-white/60 border-white/12 hover:text-white"
              }`}
            >
              {bayAutoSpin ? <Pause className="w-3.5 h-3.5 text-[#e4b04a]" /> : <RotateCw className="w-3.5 h-3.5" />}
              <span>{bayAutoSpin ? "Rotating Turntables: ON" : "Aligned Side Profiles"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCompareMatrix((v) => !v)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                showCompareMatrix
                  ? "bg-sky-400 text-[#090A0C] border-sky-400"
                  : "border-sky-400/40 bg-sky-400/10 text-sky-300 hover:bg-sky-400/20"
              }`}
            >
              {showCompareMatrix ? "Hide Compare" : `Compare (${compareIds.length})`}
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: PARCMOOR DARK ARCHITECTURAL SHOWROOM WITH 3D PERSPECTIVE HEXAGON FLOOR */}
      <section aria-label="Parcmoor Architectural Showroom" className="max-w-7xl mx-auto px-4 sm:px-6 mb-14">
        <div className="relative rounded-3xl border border-white/14 bg-[#090A0C] overflow-hidden shadow-[0_36px_100px_rgba(0,0,0,0.85)]">
          {/* Top Overhead Circular Architectural Studio Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[210px] rounded-full border border-white/15 bg-gradient-to-b from-white/[0.12] via-white/[0.025] to-transparent blur-md"
          />

          {/* 3D PERSPECTIVE HEXAGONAL SHOWROOM FLOOR (tilted architectural plane) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] overflow-hidden"
          >
            <div
              className="absolute inset-x-[-20%] -top-[10%] bottom-[-35%]"
              style={{
                transform: "perspective(640px) rotateX(62deg)",
                transformOrigin: "center bottom",
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.95) 26%, rgba(0,0,0,1) 82%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.95) 26%, rgba(0,0,0,1) 82%, transparent 100%)",
              }}
            >
              <svg className="w-full h-full">
                <defs>
                  <pattern
                    id="parcmoor3DHexFloor"
                    width="58"
                    height="50.23"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M29 0 L58 16.74 L58 33.49 L29 50.23 L0 33.49 L0 16.74 Z"
                      fill="rgba(255,255,255,0.015)"
                      stroke="rgba(226,232,240,0.22)"
                      strokeWidth="1.25"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#parcmoor3DHexFloor)" />
              </svg>
            </div>
            {/* Architectural Horizon Blend Shadow */}
            <div
              className="absolute inset-x-0 top-0 h-20"
              style={{
                background: "linear-gradient(180deg, #090A0C 0%, rgba(9,10,12,0) 100%)",
              }}
            />
          </div>

          {/* Side-by-Side 4 Bays on Desktop / Smooth Horizontal Snap Carousel on Mobile */}
          <div className="relative z-10 px-4 sm:px-6 pt-5 pb-4 flex md:grid md:grid-cols-2 xl:grid-cols-4 gap-0 overflow-x-auto snap-x snap-mandatory md:overflow-visible">
            <AnimatePresence mode="popLayout">
              {filteredBays.map((bay, bayIdx) => {
                const isLit = activeBayId === bay.id;
                const vIdx = bayVariantIdx[bay.id] ?? 0;
                const activeSpec = bay.variants[vIdx] ?? bay.variants[0];
                const catalogVehicle = HONDA_INDIA_LINEUP.find((v) => v.id === bay.catalogId);
                const turntableSrc = getBayTurntableSrc(bay, bayIdx);
                const floorCode = `0${PARCMOOR_SHOWROOM_BAYS.findIndex((b) => b.id === bay.id) + 1}`;

                return (
                  <motion.article
                    key={bay.id}
                    layout
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    tabIndex={0}
                    onMouseEnter={() => setActiveBayId(bay.id)}
                    onFocus={() => setActiveBayId(bay.id)}
                    onKeyDown={(e) => {
                      if ((e.key === "Enter" || e.key === " ") && catalogVehicle) {
                        e.preventDefault();
                        setStudioAngle(bayAutoSpin ? "front34" : "side");
                        setStudioAutoSpin(true);
                        setFocusedVehicle(catalogVehicle);
                      }
                    }}
                    onClick={() => {
                      setActiveBayId(bay.id);
                      if (catalogVehicle) {
                        setStudioAngle(bayAutoSpin ? "front34" : "side");
                        setStudioAutoSpin(true);
                        setFocusedVehicle(catalogVehicle);
                      }
                    }}
                    className={`group relative snap-center min-w-[82vw] sm:min-w-[330px] md:min-w-0 flex flex-col justify-between cursor-pointer border-r border-white/20 last:border-r-0 px-3 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      isLit ? "bg-white/[0.025]" : "bg-transparent hover:bg-white/[0.015]"
                    }`}
                  >
                    {/* Overhead LED Diffuser Bar + Cone Spotlight */}
                    <div className="relative pt-3 px-4 flex flex-col items-center">
                      <div
                        className="h-[3px] rounded-full transition-all duration-300"
                        style={{
                          width: isLit ? "82%" : "52%",
                          background: isLit
                            ? "linear-gradient(90deg, transparent, #ffffff 18%, #ffffff 82%, transparent)"
                            : "linear-gradient(90deg, transparent, rgba(255,255,255,0.42) 30%, rgba(255,255,255,0.42) 70%, transparent)",
                          boxShadow: isLit
                            ? `0 0 26px 5px rgba(255,255,255,0.44), 0 4px 28px ${bay.accentHex}66`
                            : "0 0 10px rgba(255,255,255,0.12)",
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none w-full h-24 -mt-0.5 transition-opacity duration-300"
                        style={{
                          opacity: isLit ? 0.95 : 0.28,
                          background: `radial-gradient(ellipse 75% 95% at 50% 0%, rgba(255,255,255,0.18) 0%, ${bay.accentHex}1A 45%, transparent 82%)`,
                        }}
                      />

                      {/* Floating Parcmoor Hover Tag */}
                      <div className="w-full -mt-20 flex items-center justify-between gap-1.5 z-20">
                        <span className="text-[10px] font-mono tracking-[0.2em] text-white/55">
                          {bay.bayCode}
                        </span>
                        {bay.featuredBadge ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-[9.5px] font-mono">
                            <Compass className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate max-w-[148px]">25,249+ km Log</span>
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[9.5px] font-mono transition-opacity ${
                              isLit
                                ? "bg-white/15 border-white/35 text-white opacity-100"
                                : "bg-black/40 border-white/12 text-white/55 opacity-75"
                            }`}
                          >
                            View Studio →
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Rotating Vehicle Turntable Grounded on 3D Hexagonal Plane */}
                    <div className="relative pt-4 pb-6 flex flex-col justify-end">
                      {/* Hexagonal Turntable Glow Ring directly under tires */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-3 bottom-7 h-10 rounded-full border transition-all duration-300"
                        style={{
                          borderColor: isLit ? `${bay.accentHex}66` : "rgba(255,255,255,0.12)",
                          background: isLit
                            ? `radial-gradient(ellipse 68% 58% at 50% 50%, ${bay.accentHex}34 0%, rgba(255,255,255,0.12) 48%, transparent 80%)`
                            : "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(255,255,255,0.05) 0%, transparent 72%)",
                          transform: "perspective(400px) rotateX(68deg)",
                        }}
                      />

                      <div className="relative h-40 sm:h-44 lg:h-44 w-full flex items-end justify-center">
                        <AnimatePresence mode="wait">
                          <motion.img
                            key={turntableSrc}
                            src={turntableSrc}
                            alt={bay.imageAlt}
                            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.45, scale: 0.97 }}
                            animate={{ opacity: 1, scale: isLit && !shouldReduceMotion ? 1.05 : 1 }}
                            exit={{ opacity: 0.4 }}
                            transition={{ duration: shouldReduceMotion ? 0.01 : 0.42 }}
                            className="relative z-20 w-full max-w-[300px] h-auto max-h-full object-contain object-bottom"
                          />
                        </AnimatePresence>

                        {/* Inverted Glossy Mirror Floor Reflection */}
                        <img
                          src={turntableSrc}
                          alt=""
                          aria-hidden="true"
                          className="pointer-events-none select-none absolute left-1/2 -translate-x-1/2 top-[96%] w-full max-w-[290px] h-auto max-h-full object-contain object-bottom z-[5] origin-top"
                          style={{
                            transform: "scaleY(-0.34)",
                            opacity: isLit ? 0.28 : 0.14,
                            filter: "blur(1.2px)",
                            maskImage:
                              "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 65%)",
                            WebkitMaskImage:
                              "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 65%)",
                          }}
                        />

                        {/* Multi-layered CSS Ground Contact Shadows */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute left-[12%] right-[12%] bottom-[2px] h-3.5 z-10"
                          style={{
                            background:
                              "radial-gradient(ellipse 64% 55% at 50% 50%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.52) 55%, transparent 80%)",
                            filter: "blur(3px)",
                          }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-[2px] h-px bg-gradient-to-r from-white/15 via-white/35 to-white/15"
                        />
                      </div>

                      {/* Perspective Floor Stall Numerals (01, 02, 03, 04) */}
                      <div
                        aria-hidden="true"
                        className={`mt-2 text-center font-mono text-2xl font-bold tracking-[0.28em] transition-colors ${
                          isLit ? "text-white/55" : "text-white/20"
                        }`}
                        style={{ transform: "perspective(300px) rotateX(34deg)" }}
                      >
                        {floorCode}
                      </div>
                    </div>

                    {/* Transparent Tabular Bay Spec Strip (lets 3D hexagons remain visible underneath) */}
                    <div className="px-2.5 py-3 space-y-2 border-t border-white/15 bg-black/55 backdrop-blur-xs relative z-20 rounded-t-xl">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0">
                          <h2 className="text-sm sm:text-base font-bold text-white truncate">
                            {bay.name}
                          </h2>
                          <p className="text-[10px] text-white/55 truncate">{bay.subtitle}</p>
                        </div>

                        {bay.variants.length > 1 && (
                          <div className="flex rounded-full bg-white/[0.06] p-0.5 border border-white/12 shrink-0">
                            {bay.variants.map((v, idx) => (
                              <button
                                key={v.label}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setBayVariantIdx((prev) => ({ ...prev, [bay.id]: idx }));
                                }}
                                className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-mono cursor-pointer transition-colors ${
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

                      <dl className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] font-mono tabular-nums pt-1 border-t border-white/10">
                        <div>
                          <dt className="text-[8.5px] uppercase text-white/40">Powertrain</dt>
                          <dd className="text-white/90 truncate">{activeSpec.powertrain}</dd>
                        </div>
                        <div>
                          <dt className="text-[8.5px] uppercase text-white/40">Power</dt>
                          <dd className="text-white/90 truncate">{activeSpec.power}</dd>
                        </div>
                        <div>
                          <dt className="text-[8.5px] uppercase text-white/40">Mileage</dt>
                          <dd className="text-emerald-400 font-semibold truncate">
                            {activeSpec.mileage}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[8.5px] uppercase text-white/40">Ex-Showroom</dt>
                          <dd className="text-[#e4b04a] font-bold truncate">
                            {activeSpec.exShowroom}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Parcmoor Active Floor Spotlight Dock (Includes Live Swatches + Compare + Studio Launcher) */}
          <div className="relative z-20 px-4 sm:px-8 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-t border-white/12 bg-black/75 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45">
                  {activeBay.bayCode} • Active Floor Spotlight
                </div>
                <div className="text-lg sm:text-xl font-bold text-white flex flex-wrap items-center gap-2">
                  <span>{activeBay.name}</span>
                  {activeBay.catalogId === "new-elevate" && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono">
                      Featured Garage • 25,249+ km Ownership Log
                    </span>
                  )}
                </div>
              </div>

              {/* Clickable Paint Color Dots directly on Spotlight Dock */}
              {activeBayCatalog && (
                <div className="flex flex-wrap items-center gap-1 pl-0 sm:pl-4 sm:border-l border-white/15">
                  {activeBayCatalog.colors.slice(0, 6).map((col, colorIdx) => {
                    const isSel = (selectedColorByCar[activeBayCatalog.id] ?? 0) === colorIdx;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => {
                          setCarColor(activeBayCatalog.id, colorIdx);
                        }}
                        title={`Paint: ${col.name}`}
                        aria-label={`Select ${col.name} for ${activeBayCatalog.name}`}
                        className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                      >
                        <span
                          className={`w-4 h-4 rounded-full border transition-transform block ${
                            isSel
                              ? "border-white ring-2 ring-white/45 scale-115"
                              : "border-white/30 hover:scale-110"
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
                  <span className="text-[10px] font-mono text-white/55 ml-1">
                    {activeBayVariant.exShowroom}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeBayCatalog && (
                <button
                  type="button"
                  onClick={() => toggleCompare(activeBayCatalog.id)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                    compareIds.includes(activeBayCatalog.id)
                      ? "bg-sky-400/20 border-sky-400 text-sky-300"
                      : "border-white/15 text-white/75 hover:text-white"
                  }`}
                >
                  {compareIds.includes(activeBayCatalog.id) ? "In Compare ✓" : "+ Compare"}
                </button>
              )}

              {activeBay.catalogId === "new-elevate" && (
                <button
                  type="button"
                  onClick={onJumpToElevateJournal}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-emerald-400/45 bg-emerald-500/10 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>Journal Log</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}

              {activeBayCatalog && (
                <button
                  type="button"
                  onClick={() => {
                    setStudioAngle("front34");
                    setStudioAutoSpin(true);
                    setFocusedVehicle(activeBayCatalog);
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-white text-[#090A0C] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#e4b04a] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Open Rotating Studio</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* COLLAPSIBLE COMPARISON DESK (Directly Paired with Showroom Bays) */}
      <AnimatePresence>
        {showCompareMatrix && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 mb-14"
          >
            <div className="rounded-3xl border border-white/12 bg-white/[0.03] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-sky-400">
                    Showroom Advisor Desk
                  </span>
                  <h2 className="text-2xl font-bold text-white mt-0.5">
                    Side-by-Side Comparison Matrix
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCompareMatrix(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 text-xs text-white/75 hover:text-white cursor-pointer self-start sm:self-auto"
                >
                  <span>Close Desk</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {compareCars.map((car) => (
                  <div
                    key={car.id}
                    className="rounded-2xl border border-white/10 bg-[#0b0f18] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className="text-[10px] font-mono uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full border"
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

                      <div className="h-28 flex items-center justify-center mb-3 bg-gradient-to-b from-white/[0.04] to-transparent rounded-xl p-2">
                        <img
                          src={getActiveColor(car)?.image ?? car.image}
                          alt={`${car.name} — ${getActiveColor(car)?.name ?? ""}`}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>

                      <h3 className="text-base font-bold text-white">{car.name}</h3>
                      <p className="text-lg font-mono font-bold text-[#e4b04a] mt-0.5">
                        {car.startingPrice}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 space-y-2 text-xs">
                      <div>
                        <span className="text-white/45 block text-[10px] font-mono uppercase">
                          Powertrain
                        </span>
                        <span className="text-white/90">{car.engineSummary}</span>
                      </div>
                      <div>
                        <span className="text-white/45 block text-[10px] font-mono uppercase">
                          Efficiency / Range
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

      {/* SECTION 2: FLAGSHIP HONDA ALPHA EV 360° & LFP X-RAY SPATIAL STAGE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10">
        <AlphaThreeShowcase />
      </div>

      {/* PARCMOOR WARM-IVORY (#F7F3EC) ROTATING CONFIGURATOR STUDIO OVERLAY */}
      <AnimatePresence>
        {focusedVehicle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.25 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-[#F7F3EC] text-[#141210]"
          >
            {/* Sticky Studio Top Bar */}
            <div className="sticky top-0 z-30 border-b border-[#141210]/10 bg-[#F7F3EC]/92 backdrop-blur-md">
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

            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.26 }}
              className="max-w-7xl mx-auto px-4 sm:px-8 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
            >
              {/* Left Architectural Spec & Action Column */}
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

                  <div className="flex flex-wrap gap-2 mt-3 text-[11px] font-mono text-[#3F3A34]">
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

                {/* Switch Car Dropdown (Covers ALL 6 Honda India Models cleanly) */}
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
                        setStudioAngle("front34");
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

                {/* Dual Action Cards */}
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

                {/* Clickable Exterior Paint Finish Selector */}
                <div className="rounded-2xl bg-white border border-[#E5DFD3] p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#746A5E]">
                      Finish:{" "}
                      <strong className="text-[#141210]">
                        {getActiveColor(focusedVehicle)?.name}
                      </strong>
                    </span>
                    <span className="text-[11px] font-mono text-[#746A5E]">
                      {focusedVehicle.colors.length} Colors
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
                              setStudioAutoSpin(false);
                              setStudioAngle("front34");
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

                {/* Engineering Notes 2x2 Grid */}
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

              {/* Right Interactive Rotating Turntable Stage */}
              <div
                onPointerDown={(e) => handleStudioDragStart(e.clientX)}
                onPointerMove={(e) => handleStudioDragMove(e.clientX)}
                onPointerUp={handleStudioDragEnd}
                onPointerLeave={handleStudioDragEnd}
                className="lg:col-span-7 lg:sticky lg:top-24 flex flex-col items-center justify-between rounded-3xl bg-[#F3EEE4] border border-[#E5DFD3] p-6 sm:p-10 min-h-[420px] sm:min-h-[540px] select-none cursor-grab active:cursor-grabbing"
              >
                <div className="w-full flex items-center justify-between text-[11px] font-mono text-[#746A5E]">
                  <span className="inline-flex items-center gap-1.5">
                    <MoveHorizontal className="w-3.5 h-3.5" />
                    <span>Drag left / right to rotate model</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStudioAutoSpin((v) => !v)}
                    className={`min-h-[36px] px-3 py-1 rounded-full border text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                      studioAutoSpin
                        ? "bg-[#0E0D0C] text-white border-[#0E0D0C]"
                        : "bg-white text-[#141210] border-[#DDD5C9]"
                    }`}
                  >
                    {studioAutoSpin ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Auto-Spinning</span>
                      </>
                    ) : (
                      <>
                        <RotateCw className="w-3 h-3" />
                        <span>Auto-Spin</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative w-full flex-1 flex items-center justify-center py-6">
                  {focusedVehicle.id === "honda-alpha" ? (
                    <img
                      src={`media/alpha360/${
                        getActiveColor(focusedVehicle)?.slug ?? "moonlit-white-black-roof"
                      }/${String(alphaStudioFrame).padStart(2, "0")}.webp`}
                      alt={`${focusedVehicle.name} in ${getActiveColor(focusedVehicle)?.name ?? ""}`}
                      draggable={false}
                      className="relative z-10 w-full max-w-[640px] max-h-[360px] object-contain"
                    />
                  ) : (
                    (() => {
                      const bayMatch = PARCMOOR_SHOWROOM_BAYS.find(
                        (b) => b.catalogId === focusedVehicle.id
                      );
                      const src =
                        studioAngle === "side" && bayMatch
                          ? bayMatch.sideImage
                          : studioAngle === "rear34" && bayMatch
                          ? bayMatch.rearImage
                          : getActiveColor(focusedVehicle)?.image ?? focusedVehicle.image;
                      return (
                        <AnimatePresence mode="wait">
                          <motion.img
                            key={src}
                            src={src}
                            alt={`${focusedVehicle.name} — ${studioAngle}`}
                            draggable={false}
                            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.3, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0.3 }}
                            transition={{ duration: shouldReduceMotion ? 0.01 : 0.28 }}
                            className={`relative z-10 w-full max-w-[640px] max-h-[340px] ${
                              src.endsWith(".jpg") ? "rounded-2xl object-cover shadow-xl" : "object-contain"
                            }`}
                          />
                        </AnimatePresence>
                      );
                    })()
                  )}

                  {/* Warm Ivory Turntable Ring & Soft Contact Shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[10%] right-[10%] bottom-3 h-10 rounded-full border border-[#141210]/12"
                    style={{
                      transform: "perspective(500px) rotateX(68deg)",
                      background:
                        "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(20,18,16,0.22) 0%, rgba(20,18,16,0.06) 55%, transparent 78%)",
                    }}
                  />
                </div>

                {/* Bottom Camera Angle Selector Bar */}
                <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-white border border-[#DDD5C9] p-1.5 shadow-sm">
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
                        onClick={() => {
                          setStudioAutoSpin(false);
                          setAlphaStudioFrame(preset.frame);
                        }}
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
                    (() => {
                      const hasStudioAngles = PARCMOOR_SHOWROOM_BAYS.some(
                        (b) => b.catalogId === focusedVehicle.id
                      );
                      return (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setStudioAutoSpin(false);
                              setStudioAngle("front34");
                            }}
                            className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                              studioAngle === "front34" || !hasStudioAngles
                                ? "bg-[#0E0D0C] text-white"
                                : "text-[#5A5148] hover:text-[#141210]"
                            }`}
                          >
                            Three quarter
                          </button>
                          {hasStudioAngles && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setStudioAutoSpin(false);
                                  setStudioAngle("side");
                                }}
                                className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                  studioAngle === "side"
                                    ? "bg-[#0E0D0C] text-white"
                                    : "text-[#5A5148] hover:text-[#141210]"
                                }`}
                              >
                                Side 90°
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setStudioAutoSpin(false);
                                  setStudioAngle("rear34");
                                }}
                                className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                  studioAngle === "rear34"
                                    ? "bg-[#0E0D0C] text-white"
                                    : "text-[#5A5148] hover:text-[#141210]"
                                }`}
                              >
                                Rear 3/4
                              </button>
                            </>
                          )}
                        </>
                      );
                    })()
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
