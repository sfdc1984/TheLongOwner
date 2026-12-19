import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MoveHorizontal,
  Pause,
  RotateCw,
  X,
} from "lucide-react";
import { HONDA_INDIA_LINEUP, type HondaVehicleModel } from "../data/hondaCatalogData";
import { AlphaThreeShowcase } from "../components/AlphaThreeShowcase";

type ShowroomStageMode = "hero" | "bay" | "isolating" | "studio";
type StudioPresetKey = "threeQuarter" | "front" | "side" | "rear";

interface Model360Config {
  folder: string;
  pingPong?: boolean;
  presets: Record<StudioPresetKey, number>;
  colorSlugs: string[];
  fallbackSlug: string;
  /** Exact front-frame normalization computed from opaque RGBA pixel bounds */
  frontCrop: {
    targetWidthPct: number;
    opaqueWidthRatio: number;
    centerXPct: number;
    bottomGapPct: number;
  };
}

const MODEL_360_CONFIG: Record<string, Model360Config> = {
  "new-amaze": {
    folder: "media/lineup360/new-amaze",
    pingPong: true,
    presets: { threeQuarter: 9, front: 0, side: 18, rear: 35 },
    colorSlugs: [
      "lunar-silver-metallic",
      "obsidian-blue-pearl",
      "radiant-red-metallic",
      "platinum-white-pearl",
      "meteoroid-grey-metallic",
      "meteoroid-grey-metallic",
    ],
    fallbackSlug: "obsidian-blue-pearl",
    frontCrop: {
      targetWidthPct: 76,
      opaqueWidthRatio: 0.465,
      centerXPct: 49.9,
      bottomGapPct: 17.0,
    },
  },
  "new-city": {
    folder: "media/lineup360/new-city",
    presets: { threeQuarter: 0, front: 32, side: 5, rear: 14 },
    colorSlugs: [
      "crystal-black-pearl",
      "obsidian-blue-pearl",
      "radiant-red-metallic",
      "platinum-white-pearl",
      "meteoroid-gray-metallic",
      "lunar-silver-metallic",
    ],
    fallbackSlug: "radiant-red-metallic",
    frontCrop: {
      targetWidthPct: 79,
      opaqueWidthRatio: 0.279,
      centerXPct: 50.0,
      bottomGapPct: 19.2,
    },
  },
  "new-elevate": {
    folder: "media/lineup360/new-elevate",
    presets: { threeQuarter: 0, front: 32, side: 5, rear: 14 },
    colorSlugs: [
      "nordic-forest-black-roof",
      "radiant-red-black-roof",
      "platinum-white-black-roof",
      "nordic-forest-pearl",
      "crystal-black-pearl",
      "obsidian-blue-pearl",
      "radiant-red-metallic",
      "meteoroid-gray-metallic",
      "lunar-silver-metallic",
      "platinum-white-pearl",
    ],
    fallbackSlug: "platinum-white-pearl",
    frontCrop: {
      targetWidthPct: 86,
      opaqueWidthRatio: 0.287,
      centerXPct: 48.9,
      bottomGapPct: 13.6,
    },
  },
  "all-new-zrv": {
    folder: "media/lineup360/all-new-zrv",
    presets: { threeQuarter: 0, front: 32, side: 5, rear: 14 },
    colorSlugs: [
      "twilight-mist-black-pearl",
      "platinum-white-pearl",
      "crystal-black-pearl",
      "meteoroid-grey-metallic",
    ],
    fallbackSlug: "meteoroid-grey-metallic",
    frontCrop: {
      targetWidthPct: 78,
      opaqueWidthRatio: 0.261,
      centerXPct: 49.8,
      bottomGapPct: 19.2,
    },
  },
  "honda-alpha": {
    folder: "media/alpha360",
    presets: { threeQuarter: 0, front: 33, side: 5, rear: 18 },
    colorSlugs: [
      "moonlit-white-black-roof",
      "nordic-forest-pearl",
      "crystal-black-pearl",
      "obsidian-blue-pearl",
      "radiant-red-metallic",
      "meteoroid-gray-metallic",
      "lunar-silver-metallic",
      "moonlit-white-pearl",
    ],
    fallbackSlug: "moonlit-white-black-roof",
    frontCrop: {
      targetWidthPct: 88,
      opaqueWidthRatio: 0.409,
      centerXPct: 47.9,
      bottomGapPct: 4.5,
    },
  },
};

interface ParcmoorBay {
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

/** 5 clean head-on showroom bays — obsidian blue -> radiant red -> platinum white -> graphite -> EV dual-tone */
const PARCMOOR_BAYS: ParcmoorBay[] = [
  {
    id: "bay-amaze",
    bayNumber: "01",
    catalogId: "new-amaze",
    shortName: "New Amaze",
    powerStat: "90 PS",
    efficiencyStat: "19.46 km/l",
    efficiencyLabel: "ARAI CVT",
    bodyLabel: "Compact Sedan",
    defaultColorIdx: 1, // Obsidian Blue Pearl (transparent RGBA)
  },
  {
    id: "bay-city",
    bayNumber: "02",
    catalogId: "new-city",
    shortName: "New City",
    powerStat: "126 PS",
    efficiencyStat: "27.26 km/l",
    efficiencyLabel: "e:HEV",
    bodyLabel: "Hybrid Sedan",
    defaultColorIdx: 2, // Radiant Red Metallic
  },
  {
    id: "bay-elevate",
    bayNumber: "03",
    catalogId: "new-elevate",
    shortName: "Honda Elevate",
    powerStat: "121 PS",
    efficiencyStat: "16.61 km/l",
    efficiencyLabel: "CVT",
    bodyLabel: "Midsize SUV",
    defaultColorIdx: 9, // Platinum White Pearl
  },
  {
    id: "bay-zrv",
    bayNumber: "04",
    catalogId: "all-new-zrv",
    shortName: "Honda ZR-V",
    powerStat: "184 PS",
    efficiencyStat: "22.80 km/l",
    efficiencyLabel: "Sports e:HEV",
    bodyLabel: "Global C-SUV",
    defaultColorIdx: 3, // Meteoroid Grey Metallic
  },
  {
    id: "bay-alpha",
    bayNumber: "05",
    catalogId: "honda-alpha",
    shortName: "Honda ALPHA",
    powerStat: "165 PS",
    efficiencyStat: "502 km",
    efficiencyLabel: "MIDC Range",
    bodyLabel: "Pure EV SUV",
    defaultColorIdx: 0, // Moonlit White Pearl Dual-Tone
  },
];

function getModelFrameUrl(carId: string, colorIdx: number, frame: number): string | null {
  const cfg = MODEL_360_CONFIG[carId];
  if (!cfg) return null;
  const slug = cfg.colorSlugs[colorIdx] ?? cfg.fallbackSlug;
  const f = ((frame % 36) + 36) % 36;
  return `${cfg.folder}/${slug}/${String(f).padStart(2, "0")}.webp`;
}

function getAvailableColors(car: HondaVehicleModel) {
  const cfg = MODEL_360_CONFIG[car.id];
  if (!cfg) return car.colors;
  // Filter out opaque non-RGBA golden-brown-metallic on new-amaze so floor bays stay cleanly transparent
  if (car.id === "new-amaze") {
    return car.colors
      .slice(0, 6)
      .filter((c) => !c.name.toLowerCase().includes("golden brown"));
  }
  return car.colors.slice(0, cfg.colorSlugs.length);
}

interface LineupPageProps {
  onNavigateHome: () => void;
  onJumpToElevateJournal: () => void;
}

export function LineupPage({ onNavigateHome, onJumpToElevateJournal }: LineupPageProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());

  const [stageMode, setStageMode] = useState<ShowroomStageMode>("hero");
  const [activeBayIdx, setActiveBayIdx] = useState<number>(2); // Center bay: Honda Elevate (03)
  const [hoveredBayIdx, setHoveredBayIdx] = useState<number | null>(null);

  const [studioFrame, setStudioFrame] = useState<number>(0);
  const [studioDir, setStudioDir] = useState<1 | -1>(1);
  const [studioAutoSpin, setStudioAutoSpin] = useState<boolean>(true);
  const [showCompareMatrix, setShowCompareMatrix] = useState<boolean>(false);

  const [selectedColorByCar, setSelectedColorByCar] = useState<Record<string, number>>(() => ({
    "new-amaze": 1, // Obsidian Blue Pearl (clean RGBA)
    "new-city": 2, // Radiant Red Metallic
    "new-elevate": 9, // Platinum White Pearl
    "all-new-zrv": 3, // Meteoroid Grey Metallic
    "honda-alpha": 0, // Moonlit White Pearl + Crystal Black Roof
    "amaze-2g": 3,
  }));

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  const isolateTimerRef = useRef<number | null>(null);
  const dragStartRef = useRef<number | null>(null);
  const baySwipeStartRef = useRef<number | null>(null);
  const preloadedColorKeysRef = useRef<Set<string>>(new Set());

  const activeBay = PARCMOOR_BAYS[activeBayIdx] ?? PARCMOOR_BAYS[2];
  const activeCatalog = useMemo(
    () => HONDA_INDIA_LINEUP.find((v) => v.id === activeBay.catalogId) ?? HONDA_INDIA_LINEUP[0],
    [activeBay.catalogId]
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    return () => {
      if (isolateTimerRef.current !== null) {
        window.clearTimeout(isolateTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (shouldReduceMotion) setStudioAutoSpin(false);
  }, [shouldReduceMotion]);

  // Preload all 36 frames of the active car + selected color before entering or spinning the studio
  useEffect(() => {
    if (stageMode === "hero") return;
    const cfg = MODEL_360_CONFIG[activeCatalog.id];
    if (!cfg) return;
    const colorIdx = selectedColorByCar[activeCatalog.id] ?? 0;
    const key = `${activeCatalog.id}:${colorIdx}`;
    if (preloadedColorKeysRef.current.has(key)) return;
    preloadedColorKeysRef.current.add(key);

    for (let i = 0; i < 36; i++) {
      const url = getModelFrameUrl(activeCatalog.id, colorIdx, i);
      if (url) {
        const img = new Image();
        img.src = url;
      }
    }
  }, [stageMode, activeCatalog.id, selectedColorByCar]);

  // Continuous seamless 360° turntable inside the Warm-Ivory Studio
  useEffect(() => {
    if (stageMode !== "studio" || !studioAutoSpin || shouldReduceMotion) return;
    const cfg = MODEL_360_CONFIG[activeCatalog.id];
    if (!cfg) return;

    const timer = window.setInterval(() => {
      setStudioFrame((prev) => {
        if (cfg.pingPong) {
          const next = prev + studioDir;
          if (next >= 35) {
            setStudioDir(-1);
            return 35;
          }
          if (next <= 0) {
            setStudioDir(1);
            return 0;
          }
          return next;
        }
        return (prev + 1) % 36;
      });
    }, 95);

    return () => window.clearInterval(timer);
  }, [stageMode, studioAutoSpin, studioDir, shouldReduceMotion, activeCatalog.id]);

  // Lock body scroll while Warm-Ivory Studio modal covers the viewport
  useEffect(() => {
    if (stageMode !== "studio") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [stageMode]);

  const openBayFocus = useCallback((idx: number) => {
    if (isolateTimerRef.current !== null) {
      window.clearTimeout(isolateTimerRef.current);
      isolateTimerRef.current = null;
    }
    setActiveBayIdx(idx);
    setStageMode("bay");
  }, []);

  const stepBay = useCallback((delta: number) => {
    setActiveBayIdx((prev) => (prev + delta + PARCMOOR_BAYS.length) % PARCMOOR_BAYS.length);
  }, []);

  const enterStudioWithIsolation = useCallback(
    (bayIdx: number, preset: StudioPresetKey = "threeQuarter") => {
      const bay = PARCMOOR_BAYS[bayIdx] ?? PARCMOOR_BAYS[2];
      const cfg = MODEL_360_CONFIG[bay.catalogId];
      setActiveBayIdx(bayIdx);
      setStudioDir(1);
      setStudioFrame(cfg ? cfg.presets[preset] : 0);
      setStudioAutoSpin(!shouldReduceMotion);

      if (isolateTimerRef.current !== null) {
        window.clearTimeout(isolateTimerRef.current);
      }

      if (shouldReduceMotion) {
        setStageMode("studio");
        return;
      }

      setStageMode("isolating");
      isolateTimerRef.current = window.setTimeout(() => {
        setStageMode("studio");
        isolateTimerRef.current = null;
      }, 460);
    },
    [shouldReduceMotion]
  );

  const exitStudioToFloor = useCallback((targetMode: "bay" | "hero" = "hero") => {
    if (isolateTimerRef.current !== null) {
      window.clearTimeout(isolateTimerRef.current);
      isolateTimerRef.current = null;
    }
    setStageMode(targetMode);
  }, []);

  // Keyboard navigation: Left/Right pans across the 5 showroom bays, Enter opens 3D studio, Esc steps back
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;

      if (e.key === "Escape") {
        if (stageMode === "studio") exitStudioToFloor("bay");
        else if (stageMode === "bay" || stageMode === "isolating") exitStudioToFloor("hero");
        else if (showCompareMatrix) setShowCompareMatrix(false);
        return;
      }

      if (stageMode === "hero" || stageMode === "bay") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          if (stageMode === "hero") openBayFocus(activeBayIdx === 4 ? 0 : activeBayIdx + 1);
          else stepBay(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (stageMode === "hero") openBayFocus(activeBayIdx === 0 ? 4 : activeBayIdx - 1);
          else stepBay(-1);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stageMode, activeBayIdx, showCompareMatrix, openBayFocus, stepBay, exitStudioToFloor]);

  const setCarColor = (carId: string, colorIdx: number) => {
    setSelectedColorByCar((prev) => ({ ...prev, [carId]: colorIdx }));
  };

  const getActiveColor = (car: HondaVehicleModel) => {
    const colors = getAvailableColors(car);
    const idx = selectedColorByCar[car.id] ?? 0;
    return colors[idx] ?? colors[0];
  };

  const handleStudioDragStart = (clientX: number) => {
    dragStartRef.current = clientX;
    setStudioAutoSpin(false);
  };

  const handleStudioDragMove = (clientX: number) => {
    if (dragStartRef.current === null) return;
    const cfg = MODEL_360_CONFIG[activeCatalog.id];
    if (!cfg) return;
    const dx = clientX - dragStartRef.current;
    if (Math.abs(dx) >= 12) {
      const step = dx > 0 ? 1 : -1;
      setStudioFrame((f) => {
        if (cfg.pingPong) return Math.max(0, Math.min(35, f + step));
        return (f + step + 36) % 36;
      });
      dragStartRef.current = clientX;
    }
  };

  const handleStudioDragEnd = () => {
    dragStartRef.current = null;
  };

  const handleBayPointerDown = (clientX: number) => {
    if (stageMode !== "bay") return;
    baySwipeStartRef.current = clientX;
  };

  const handleBayPointerUp = (clientX: number) => {
    if (stageMode !== "bay" || baySwipeStartRef.current === null) return;
    const dx = clientX - baySwipeStartRef.current;
    baySwipeStartRef.current = null;
    if (Math.abs(dx) > 60) {
      stepBay(dx < 0 ? 1 : -1);
    }
  };

  const currentStudioImage = useMemo(() => {
    const colorIdx = selectedColorByCar[activeCatalog.id] ?? 0;
    return (
      getModelFrameUrl(activeCatalog.id, colorIdx, studioFrame) ??
      getActiveColor(activeCatalog)?.image ??
      activeCatalog.image
    );
  }, [activeCatalog, selectedColorByCar, studioFrame]);

  // Camera zoom & pan transform applied directly to the 5-bay showroom floor strip.
  // Framer Motion emits `translateX(...) scale(...)`, so translateX must be scaled by cameraScale to center each bay exactly!
  const isZoomed = stageMode === "bay" || stageMode === "isolating";
  const cameraScale = isZoomed ? (isDesktop ? 2.15 : 2.35) : 1;
  const cameraTranslateXPct = isZoomed ? (2 - activeBayIdx) * 20 * cameraScale : 0;

  return (
    <div className="min-h-screen bg-[#07080a] text-[#eef2f7] pt-16">
      {/* =====================================================================
          SECTION 1: FULL-BLEED PARCMOOR DARK ARCHITECTURAL SHOWROOM (00:00-00:06)
         ===================================================================== */}
      <section
        aria-label="Parcmoor Honda India Showroom Floor"
        onPointerDown={(e) => handleBayPointerDown(e.clientX)}
        onPointerUp={(e) => handleBayPointerUp(e.clientX)}
        className="relative w-full min-h-[calc(100vh-4rem)] bg-[#060708] overflow-hidden select-none flex flex-col justify-between"
      >
        {/* Architectural Dark Studio Back Wall + Overhead Circular Light Halo (identical to 00:00) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 48% at 50% 16%, rgba(168,176,192,0.22) 0%, rgba(56,62,72,0.16) 36%, rgba(10,12,15,0.92) 74%, #050607 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[-140px] left-1/2 -translate-x-1/2 w-[min(78vw,780px)] h-[360px] rounded-full border border-white/[0.16]"
          style={{
            background:
              "radial-gradient(ellipse 72% 62% at 50% 42%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 56%, transparent 80%)",
            boxShadow: "0 0 120px 24px rgba(255,255,255,0.08)",
          }}
        />

        {/* Hero Horizon Floor Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(8,9,11,0) 0%, rgba(6,7,9,0.75) 20%, #030405 100%)",
          }}
        />

        {/* Minimal Top Showroom Bar (Back breadcrumb + Zoom-out button when focused) */}
        <div className="relative z-40 w-full px-5 sm:px-8 pt-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {isZoomed ? (
              <button
                type="button"
                onClick={() => exitStudioToFloor("hero")}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full border border-white/20 bg-black/55 backdrop-blur-md text-xs font-medium text-white/90 hover:bg-white hover:text-[#090a0c] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All 5 cars</span>
              </button>
            ) : (
              <span className="text-[11px] font-medium tracking-[0.08em] text-white/60">
                Honda Cars India • Virtual Showroom
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {isZoomed && (
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-black/45 border border-white/12 text-[11px] font-mono text-white/70">
                Bay {activeBay.bayNumber} / 05
              </span>
            )}
            <button
              type="button"
              onClick={onNavigateHome}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-[11px] text-white/55 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Elevate Journal</span>
            </button>
          </div>
        </div>

        {/* Hero Wordmark & Display Headline — IN NORMAL FLEX FLOW so it NEVER collides with car roofs on any screen height! */}
        <motion.div
          animate={{
            opacity: stageMode === "hero" ? 1 : 0,
            y: stageMode === "hero" ? 0 : -20,
          }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.4, ease: [0.22, 1, 0.36, 1] }}
          className={`relative z-10 w-full px-6 sm:px-10 pt-2 pb-4 sm:pb-6 pointer-events-none ${
            stageMode === "hero" ? "" : "opacity-0"
          }`}
        >
          <div className="max-w-7xl mx-auto flex flex-col">
            <div
              aria-hidden="true"
              className="text-center font-bold tracking-[-0.04em] text-white/[0.24] select-none leading-none text-[clamp(2rem,4.6vw,3.9rem)]"
            >
              honda showroom
            </div>

            <div className="mt-2 sm:mt-1 max-w-xl">
              <p className="text-[11px] sm:text-xs font-medium text-white/60 tracking-wide mb-1">
                Honda Cars India, 2026
              </p>
              <h1 className="text-[clamp(2rem,4.2vw,3.75rem)] font-bold tracking-[-0.035em] leading-[1.02] text-white drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
                Five Hondas.
                <br />
                Pick your drive.
              </h1>
            </div>
          </div>
        </motion.div>

        {/* =================================================================
            THE 5-BAY CONTINUOUS SHOWROOM CAMERA STAGE (Zooms + Pans smoothly!)
           ================================================================= */}
        <motion.div
          animate={{
            paddingBottom: isZoomed ? "12%" : "0%",
          }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 w-full flex-1 flex items-end justify-center min-h-[340px] sm:min-h-[400px]"
        >
          {/* Mobile Horizontal Snap Fallback (below md) */}
          <div className="md:hidden w-full flex overflow-x-auto snap-x snap-mandatory px-4 gap-3 pb-2">
            {PARCMOOR_BAYS.map((bay, idx) => {
              const car = HONDA_INDIA_LINEUP.find((v) => v.id === bay.catalogId);
              if (!car) return null;
              const cfg = MODEL_360_CONFIG[car.id];
              const colorIdx = selectedColorByCar[car.id] ?? bay.defaultColorIdx;
              const imgUrl =
                getModelFrameUrl(car.id, colorIdx, cfg.presets.front) ?? car.image;

              return (
                <button
                  key={bay.id}
                  type="button"
                  onClick={() => enterStudioWithIsolation(idx, "threeQuarter")}
                  className="snap-center shrink-0 w-[82vw] max-w-[340px] flex flex-col items-center cursor-pointer focus:outline-none"
                >
                  <div className="relative w-full aspect-[4/3] flex items-end justify-center">
                    <img
                      src={imgUrl}
                      alt={bay.shortName}
                      className="absolute bottom-0 left-1/2 max-w-none h-auto"
                      style={{
                        width: `${cfg.frontCrop.targetWidthPct / cfg.frontCrop.opaqueWidthRatio}%`,
                        transform: `translateX(-${cfg.frontCrop.centerXPct}%) translateY(${cfg.frontCrop.bottomGapPct}%)`,
                      }}
                    />
                  </div>
                  <div className="w-full h-[1.5px] bg-white/75 mt-0.5" />
                  <div className="w-full pt-3 flex items-center justify-between text-left px-1">
                    <div>
                      <span className="text-[10px] font-mono text-white/45 block">
                        BAY {bay.bayNumber}
                      </span>
                      <span className="text-sm font-semibold text-white">{bay.shortName}</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-medium text-[#f5b654]">
                      View in 3D
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop / Tablet Full-Bleed Continuous 5-Bay Parcmoor Camera Floor */}
          <div className="hidden md:block relative w-full">
            <motion.div
              animate={{
                scale: cameraScale,
                x: `${cameraTranslateXPct}%`,
              }}
              transition={{
                duration: shouldReduceMotion ? 0.01 : 0.72,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: "50% 62%" }}
              className="relative w-full flex flex-col justify-end"
            >
              {/* 3D Perspective Hexagonal Showroom Floor Grid (visible directly under stalls!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[-20%] bottom-[-38%] h-[62%] overflow-hidden"
                style={{
                  transform: "perspective(520px) rotateX(64deg)",
                  transformOrigin: "center top",
                  maskImage:
                    "linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.92) 22%, rgba(0,0,0,0.85) 68%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.92) 22%, rgba(0,0,0,0.85) 68%, transparent 100%)",
                }}
              >
                <svg className="w-full h-full">
                  <defs>
                    <pattern
                      id="parcmoorHeroHexGrid"
                      width="54"
                      height="46.77"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M27 0 L54 15.59 L54 31.18 L27 46.77 L0 31.18 L0 15.59 Z"
                        fill="rgba(255,255,255,0.012)"
                        stroke="rgba(226,232,240,0.22)"
                        strokeWidth="0.9"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#parcmoorHeroHexGrid)" />
                </svg>
              </div>

              {/* 5 Edge-to-Edge Aligned Head-On Bays */}
              <div className="relative z-10 w-full grid grid-cols-5 items-end">
                {PARCMOOR_BAYS.map((bay, idx) => {
                  const car = HONDA_INDIA_LINEUP.find((v) => v.id === bay.catalogId);
                  if (!car) return null;
                  const cfg = MODEL_360_CONFIG[car.id];
                  const colorIdx = selectedColorByCar[car.id] ?? bay.defaultColorIdx;
                  const imgUrl =
                    getModelFrameUrl(car.id, colorIdx, cfg.presets.front) ?? car.image;

                  const isActive = activeBayIdx === idx;
                  const isHovered = hoveredBayIdx === idx;
                  const isIsolatedOut = stageMode === "isolating" && !isActive;
                  const isDimmedNeighbor = stageMode === "bay" && !isActive;
                  const showHoverPill =
                    (stageMode === "hero" && isHovered) || (stageMode === "bay" && isActive);

                  const imgWidthPct =
                    cfg.frontCrop.targetWidthPct / cfg.frontCrop.opaqueWidthRatio;
                  const reflScaleY = 0.56;
                  const reflTranslateYPct = reflScaleY * (100 - cfg.frontCrop.bottomGapPct);
                  const clipInset = `inset(0 0 ${cfg.frontCrop.bottomGapPct}% 0)`;

                  return (
                    <motion.div
                      key={bay.id}
                      animate={{
                        opacity: isIsolatedOut ? 0 : isDimmedNeighbor ? 0.62 : 1,
                      }}
                      transition={{
                        duration: shouldReduceMotion ? 0.01 : stageMode === "isolating" ? 0.36 : 0.4,
                      }}
                      onMouseEnter={() => setHoveredBayIdx(idx)}
                      onMouseLeave={() => setHoveredBayIdx(null)}
                      className="relative flex flex-col items-center cursor-pointer group"
                      style={{
                        clipPath: "inset(-55% 0% -55% 0%)",
                      }}
                      onClick={() => {
                        if (stageMode === "hero") {
                          openBayFocus(idx);
                        } else if (stageMode === "bay") {
                          if (isActive) enterStudioWithIsolation(idx, "threeQuarter");
                          else openBayFocus(idx);
                        }
                      }}
                    >
                      {/* Subtle Overhead Bay Spotlight Wash on hover/active */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 inset-x-0 h-44 transition-opacity duration-300"
                        style={{
                          opacity:
                            (stageMode === "hero" && isHovered) || (isZoomed && isActive) ? 1 : 0,
                          background:
                            "radial-gradient(ellipse 64% 75% at 50% 25%, rgba(255,255,255,0.14) 0%, transparent 78%)",
                        }}
                      />

                      {/* Exact Parcmoor Floating Pill positioned above roof/windshield */}
                      <AnimatePresence>
                        {showHoverPill && (
                          <motion.div
                            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              scale: isZoomed ? 1 / cameraScale : 1,
                            }}
                            exit={{ opacity: 0, y: 4 }}
                            transition={{ duration: 0.18 }}
                            className={`absolute z-30 pointer-events-auto ${
                              isZoomed ? "top-[12%]" : "top-[10%]"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                enterStudioWithIsolation(idx, "threeQuarter");
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0d0f12]/88 border border-white/18 backdrop-blur-md text-[11px] font-medium whitespace-nowrap shadow-[0_8px_28px_rgba(0,0,0,0.65)] hover:border-[#f5b654]/60 transition-colors cursor-pointer"
                            >
                              <span className="text-white">{bay.shortName}</span>
                              <span className="text-[#f5b654]">View in 3D</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Normalized Head-On Vehicle Container (all 5 tires dead-flush on bottom: 0!) */}
                      <div className="relative w-full aspect-[10/8.2] flex items-end justify-center">
                        <img
                          src={imgUrl}
                          alt={`${bay.shortName} front view`}
                          draggable={false}
                          className={`absolute bottom-0 left-1/2 max-w-none h-auto z-20 transition-transform duration-500 ${
                            stageMode === "hero" && isHovered && !shouldReduceMotion
                              ? "brightness-110"
                              : ""
                          }`}
                          style={{
                            width: `${imgWidthPct}%`,
                            clipPath:
                              car.id === "honda-alpha"
                                ? `inset(0 28% ${cfg.frontCrop.bottomGapPct}% 25%)`
                                : clipInset,
                            transform: `translateX(-${cfg.frontCrop.centerXPct}%) translateY(${cfg.frontCrop.bottomGapPct}%)`,
                          }}
                        />

                        {/* Subtle grounding tire contact shadow right on the stall floor */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-[-3px] left-[14%] right-[14%] h-3 z-10 rounded-full"
                          style={{
                            background:
                              "radial-gradient(ellipse 68% 60% at 50% 50%, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.55) 60%, transparent 100%)",
                            filter: "blur(3px)",
                          }}
                        />
                      </div>

                      {/* Crisp White Stall Line Box + Glossy Mirrored Floor Reflection + Flat Bay Number */}
                      <div className="relative w-full h-[115px] lg:h-[135px]">
                        {/* Horizontal White Back Stall Line */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-white/80 z-30"
                        />
                        {/* Vertical Perspective Stall Divider Lines (Left edge of every bay + right edge of last bay) */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 left-0 bottom-[-20%] w-[1.5px] bg-gradient-to-b from-white/80 via-white/45 to-white/10 z-30 origin-top"
                          style={{
                            transform: idx === 2 ? "none" : `skewX(${(idx - 2) * 14}deg)`,
                          }}
                        />
                        {idx === PARCMOOR_BAYS.length - 1 && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 right-0 bottom-[-20%] w-[1.5px] bg-gradient-to-b from-white/80 via-white/45 to-white/10 z-30 origin-top"
                            style={{ transform: "skewX(28deg)" }}
                          />
                        )}

                        {/* Glossy Upside-Down Mirrored Car Reflection (Dead-flush at tire line!) */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 bottom-[-20%] overflow-hidden"
                          style={{
                            maskImage:
                              "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.34) 45%, transparent 88%)",
                            WebkitMaskImage:
                              "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.34) 45%, transparent 88%)",
                          }}
                        >
                          <img
                            src={imgUrl}
                            alt=""
                            draggable={false}
                            className="absolute top-0 left-1/2 max-w-none h-auto origin-top"
                            style={{
                              width: `${imgWidthPct}%`,
                              clipPath:
                                car.id === "honda-alpha"
                                  ? `inset(0 28% ${cfg.frontCrop.bottomGapPct}% 25%)`
                                  : clipInset,
                              opacity:
                                (stageMode === "hero" && isHovered) || (isZoomed && isActive)
                                  ? 0.48
                                  : 0.34,
                              filter: "blur(0.6px)",
                              transform: `translateX(-${cfg.frontCrop.centerXPct}%) translateY(${reflTranslateYPct}%) scaleY(-${reflScaleY})`,
                            }}
                          />
                        </div>

                        {/* Etched Flat Perspective Bay Number (01..05) */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 top-[44%] text-center font-mono font-bold tracking-[0.26em] text-lg lg:text-2xl transition-colors duration-300 z-20 ${
                            (stageMode === "hero" && isHovered) || (isZoomed && isActive)
                              ? "text-white/65"
                              : "text-white/22"
                          }`}
                          style={{ transform: "perspective(240px) rotateX(56deg)" }}
                        >
                          {bay.bayNumber}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Left / Right Pan Arrows when zoomed into a bay (00:01-00:02) */}
        <AnimatePresence>
          {stageMode === "bay" && (
            <>
              <motion.button
                type="button"
                aria-label="Previous car bay"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                onClick={() => stepBay(-1)}
                className="hidden md:flex absolute left-5 top-[48%] -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-black/55 border border-white/18 backdrop-blur-md text-white/85 hover:bg-white hover:text-[#090a0c] items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.button>
              <motion.button
                type="button"
                aria-label="Next car bay"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                onClick={() => stepBay(1)}
                className="hidden md:flex absolute right-5 top-[48%] -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-black/55 border border-white/18 backdrop-blur-md text-white/85 hover:bg-white hover:text-[#090a0c] items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </>
          )}
        </AnimatePresence>

        {/* Bottom-Right Minimal Hero Caption (00:00) */}
        <AnimatePresence>
          {stageMode === "hero" && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28 }}
              className="hidden md:flex relative z-30 w-full px-8 pb-4 pt-1 items-end justify-end"
            >
              <div className="max-w-sm text-right">
                <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                  Explore the range, switch exterior finishes live, or orbit every model in 360°.
                  Click any Honda to meet it.
                </p>
                <p className="text-[11px] font-mono text-white/40 mt-1">
                  Click any bay or use ← / → arrows. Scroll below for Honda ALPHA EV.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom-Left Floating Glass Bay Spec Dock (sits cleanly below stall line!) */}
        <AnimatePresence mode="wait">
          {stageMode === "bay" && (
            <motion.div
              key={activeBay.id}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="hidden md:block absolute left-5 lg:left-8 bottom-4 z-40 w-[min(92vw,420px)] rounded-2xl border border-white/14 bg-[#080a0d]/88 backdrop-blur-xl px-4 py-3.5 shadow-[0_24px_64px_rgba(0,0,0,0.8)]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-white/45">
                    <span>No. {activeBay.bayNumber}</span>
                    <span>·</span>
                    <span>In the showroom</span>
                  </div>
                  <h2 className="text-xl font-bold tracking-tight text-white truncate">
                    {activeCatalog.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => enterStudioWithIsolation(activeBayIdx, "threeQuarter")}
                  className="shrink-0 min-h-[36px] px-4 rounded-full bg-white text-[#090a0c] text-xs font-semibold hover:bg-[#f5b654] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>View in 3D</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Compact Tabular Stats Row matching Parcmoor 4-col bar */}
              <div className="grid grid-cols-4 gap-2.5 mt-2.5 pt-2.5 border-t border-white/12 tabular-nums">
                <div>
                  <div className="text-xs font-semibold text-white whitespace-nowrap">
                    {activeCatalog.startingPrice.replace("₹ ", "₹").replace("*", "")}
                  </div>
                  <div className="text-[9.5px] text-white/45">ex-showroom</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-white whitespace-nowrap">
                    {activeBay.powerStat}
                  </div>
                  <div className="text-[9.5px] text-white/45">power</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-emerald-400 whitespace-nowrap">
                    {activeBay.efficiencyStat}
                  </div>
                  <div className="text-[9.5px] text-white/45">{activeBay.efficiencyLabel}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-white truncate">
                    {activeCatalog.bodyType}
                  </div>
                  <div className="text-[9.5px] text-white/45">{activeBay.bodyLabel.split(" ")[0]}</div>
                </div>
              </div>

              {/* Compact Live Paint Swatches */}
              <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                {getAvailableColors(activeCatalog).map((col, cIdx) => {
                  const isSel = (selectedColorByCar[activeCatalog.id] ?? 0) === cIdx;
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => setCarColor(activeCatalog.id, cIdx)}
                      title={col.name}
                      aria-label={`Select ${col.name}`}
                      className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                        isSel
                          ? "border-white ring-2 ring-white/40 scale-115"
                          : "border-white/30 hover:scale-110"
                      }`}
                      style={{
                        background: col.roofHex
                          ? `linear-gradient(135deg, ${col.roofHex} 45%, ${col.hex} 48%)`
                          : col.hex,
                      }}
                    />
                  );
                })}
                <span className="ml-1.5 text-[10px] text-white/50 truncate max-w-[180px]">
                  {getActiveColor(activeCatalog)?.name}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Bay Quick-Selector Dots when zoomed */}
        {stageMode === "bay" && (
          <div className="hidden md:flex items-center gap-2 absolute bottom-7 right-8 z-40">
            {PARCMOOR_BAYS.map((bay, idx) => (
              <button
                key={bay.id}
                type="button"
                onClick={() => openBayFocus(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeBayIdx === idx
                    ? "w-8 bg-white"
                    : "w-2 bg-white/30 hover:bg-white/60"
                }`}
                aria-label={`Focus bay ${bay.bayNumber}: ${bay.shortName}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          SECTION 2: HONDA ALPHA EV 360° & LFP X-RAY FLAGSHIP STAGE (Kept below!)
         ===================================================================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
        <AlphaThreeShowcase />
      </div>

      {/* =====================================================================
          SECTION 3: FULL LINEUP COMPARISON MATRIX (Includes Amaze 2nd Gen too!)
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-4 border-b border-white/10">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#e4b04a]">
              Specification Sheet
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Compare the Honda India Lineup
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowCompareMatrix((v) => !v)}
            className="min-h-[40px] px-4 rounded-full border border-white/15 bg-white/[0.04] text-xs font-medium text-white/80 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
          >
            {showCompareMatrix ? "Hide Specs" : "Show All 6 Models"}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showCompareMatrix && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {HONDA_INDIA_LINEUP.map((car) => {
                  const bayIndex = PARCMOOR_BAYS.findIndex((b) => b.catalogId === car.id);
                  const activeCol = getActiveColor(car);
                  return (
                    <div
                      key={car.id}
                      className="rounded-2xl border border-white/10 bg-[#0d1015] p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-white/55">
                            {car.fuelTypes.join(" / ")} • {car.bodyType}
                          </span>
                          <span className="text-xs font-mono font-semibold text-[#e4b04a]">
                            {car.startingPrice}
                          </span>
                        </div>

                        <div className="h-32 flex items-center justify-center rounded-xl bg-gradient-to-b from-white/[0.04] to-transparent mb-4 p-2">
                          <img
                            src={activeCol?.image ?? car.image}
                            alt={car.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>

                        <h3 className="text-lg font-bold text-white">{car.name}</h3>
                        <p className="text-xs text-white/55 mt-1 leading-relaxed">
                          {car.engineSummary}
                        </p>
                        <p className="text-xs text-emerald-400 font-medium mt-1">
                          {car.mileageOrRange}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                        {bayIndex >= 0 ? (
                          <button
                            type="button"
                            onClick={() => enterStudioWithIsolation(bayIndex, "threeQuarter")}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#f5b654] transition-colors cursor-pointer"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Open 360° Studio</span>
                          </button>
                        ) : (
                          <a
                            href={car.virtualShowroomUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-[#f5b654] transition-colors"
                          >
                            <span>Official VR</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}

                        <a
                          href={car.officialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-mono text-white/50 hover:text-white transition-colors"
                        >
                          Specs →
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!showCompareMatrix && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-white/50">
            <span>All 5 flagship showroom models feature 36-frame RGBA turntables.</span>
            <button
              type="button"
              onClick={() => setShowCompareMatrix(true)}
              className="text-[#e4b04a] hover:underline cursor-pointer"
            >
              Expand 6-model spec sheet →
            </button>
          </div>
        )}
      </section>

      {/* =====================================================================
          SECTION 4: WARM-IVORY (#F7F3EC) FULL-SCREEN 360° STUDIO (00:04-00:05)
         ===================================================================== */}
      <AnimatePresence>
        {stageMode === "studio" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.32 }}
            className="fixed inset-0 z-[60] overflow-y-auto bg-[#F7F3EC] text-[#141210]"
          >
            {/* Minimal Sticky Studio Top Bar */}
            <div className="sticky top-0 z-30 border-b border-[#141210]/10 bg-[#F7F3EC]/92 backdrop-blur-md">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold tracking-[-0.03em] text-[#141210]">
                    honda studio
                  </span>
                  <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-[#ECE6DB] text-[11px] font-medium text-[#5A5148]">
                    Bay {activeBay.bayNumber} · {activeCatalog.bodyType}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => exitStudioToFloor("hero")}
                    className="min-h-[40px] px-4 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#2d2925] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to the cars</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exitStudioToFloor("bay")}
                    aria-label="Close studio"
                    className="w-10 h-10 rounded-full border border-[#141210]/15 flex items-center justify-center text-[#141210]/70 hover:text-[#141210] hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Two-Column Parcmoor Studio Layout */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.28 }}
              className="max-w-7xl mx-auto px-5 sm:px-8 py-5 lg:py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
            >
              {/* Left Specs, Switcher, Dual Action Cards, Paint Finishes, 2x2 Highlights */}
              <div className="lg:col-span-5 space-y-3.5">
                <div>
                  <button
                    type="button"
                    onClick={() => exitStudioToFloor("hero")}
                    className="text-xs font-medium text-[#B45309] hover:text-[#78350F] transition-colors cursor-pointer inline-flex items-center gap-1 mb-2"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>To the showroom</span>
                  </button>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#141210]">
                    {activeCatalog.name}
                  </h2>
                  <p className="text-sm text-[#6B655D] mt-1">{activeCatalog.tagline}</p>

                  <div className="flex flex-wrap gap-2 mt-3 text-[11px] font-medium text-[#3F3A34]">
                    <span className="px-2.5 py-1 rounded-full bg-[#ECE6DB]">
                      {activeCatalog.fuelTypes.join(" / ")}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#ECE6DB]">
                      {activeBay.powerStat}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#ECE6DB]">
                      {activeBay.efficiencyStat}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#ECE6DB]">
                      {getAvailableColors(activeCatalog).length} finishes
                    </span>
                  </div>
                </div>

                {/* Switch car dropdown (matches Parcmoor 00:04) */}
                <div>
                  <label
                    htmlFor="parcmoor-switch-car"
                    className="block text-[11px] font-medium text-[#746A5E] mb-1.5"
                  >
                    Switch car
                  </label>
                  <select
                    id="parcmoor-switch-car"
                    value={activeBayIdx}
                    onChange={(e) => {
                      const nextIdx = Number(e.target.value);
                      const nextBay = PARCMOOR_BAYS[nextIdx];
                      const cfg = MODEL_360_CONFIG[nextBay.catalogId];
                      setActiveBayIdx(nextIdx);
                      setStudioDir(1);
                      setStudioFrame(cfg ? cfg.presets.threeQuarter : 0);
                      setStudioAutoSpin(!shouldReduceMotion);
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#DFD8CC] text-sm font-medium text-[#141210] shadow-xs focus:outline-none focus:ring-2 focus:ring-amber-600 cursor-pointer"
                  >
                    {PARCMOOR_BAYS.map((bay, idx) => (
                      <option key={bay.id} value={idx}>
                        Bay {bay.bayNumber} — {bay.shortName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dual Action Cards (mirrors Parcmoor "Buy it" / "Hire it") */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-2xl bg-white border border-[#E6E0D5] p-4 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-medium text-[#746A5E]">Ex-showroom</span>
                      <div className="text-2xl font-bold tracking-tight text-[#141210] mt-1">
                        {activeCatalog.startingPrice}
                      </div>
                      <p className="text-[11px] text-[#746A5E] mt-1 leading-snug">
                        {activeCatalog.priceSubtext}
                      </p>
                    </div>
                    <a
                      href={activeCatalog.virtualShowroomUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 min-h-[40px] px-4 rounded-full bg-[#11100E] text-white text-xs font-semibold hover:bg-[#2a2724] transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <span>Official Honda VR</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E6E0D5] p-4 shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-medium text-[#746A5E]">
                        {activeCatalog.id === "new-elevate" ? "Ownership Log" : "Powertrain"}
                      </span>
                      <div className="text-xl font-bold tracking-tight text-[#141210] mt-1">
                        {activeCatalog.id === "new-elevate"
                          ? "25,249+ km"
                          : activeBay.efficiencyStat}
                      </div>
                      <p className="text-[11px] text-[#746A5E] mt-1 leading-snug">
                        {activeCatalog.engineSummary}
                      </p>
                    </div>
                    {activeCatalog.id === "new-elevate" ? (
                      <button
                        type="button"
                        onClick={() => {
                          exitStudioToFloor("hero");
                          onJumpToElevateJournal();
                        }}
                        className="mt-4 min-h-[40px] px-4 rounded-full bg-[#E08A1E] text-white text-xs font-semibold hover:bg-[#C67512] transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <span>Read Journal</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <a
                        href={activeCatalog.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 min-h-[40px] px-4 rounded-full bg-[#E08A1E] text-white text-xs font-semibold hover:bg-[#C67512] transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <span>Official Specs</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Live Paint Finish Selector */}
                <div className="rounded-2xl bg-white border border-[#E6E0D5] p-4">
                  <div className="flex items-center justify-between text-[11px] text-[#746A5E] mb-2.5">
                    <span>
                      Finish:{" "}
                      <strong className="text-[#141210]">
                        {getActiveColor(activeCatalog)?.name}
                      </strong>
                    </span>
                    <span className="font-mono">{getAvailableColors(activeCatalog).length}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {getAvailableColors(activeCatalog).map((col, idx) => {
                      const active = (selectedColorByCar[activeCatalog.id] ?? 0) === idx;
                      return (
                        <button
                          key={col.name}
                          type="button"
                          onClick={() => setCarColor(activeCatalog.id, idx)}
                          title={col.name}
                          aria-label={`Select ${col.name}`}
                          className={`min-h-[34px] px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer border inline-flex items-center gap-1.5 ${
                            active
                              ? "bg-[#11100E] text-white border-[#11100E] font-medium"
                              : "bg-[#FAF7F2] border-[#DFD8CC] text-[#3F3A34] hover:border-[#141210]"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                            style={{
                              background: col.roofHex
                                ? `linear-gradient(135deg, ${col.roofHex} 45%, ${col.hex} 48%)`
                                : col.hex,
                            }}
                          />
                          <span className="max-w-[130px] truncate">{col.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Highlights 2x2 Grid (mirrors Parcmoor "Drives" 2x2 card grid) */}
                <div>
                  <h3 className="text-sm font-bold text-[#141210] mb-2.5">Highlights</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeCatalog.highlights.slice(0, 4).map((hl, i) => (
                      <div
                        key={hl}
                        className="rounded-xl bg-white border border-[#E6E0D5] p-3 text-xs text-[#3F3A34] leading-snug"
                      >
                        <div className="text-[10px] font-medium text-[#B45309] mb-1">
                          Highlight 0{i + 1}
                        </div>
                        {hl}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Interactive 36-Frame 360° Turntable Stage (matches Parcmoor 00:04-00:05) */}
              <div
                onPointerDown={(e) => handleStudioDragStart(e.clientX)}
                onPointerMove={(e) => handleStudioDragMove(e.clientX)}
                onPointerUp={handleStudioDragEnd}
                onPointerLeave={handleStudioDragEnd}
                className="lg:col-span-7 lg:sticky lg:top-24 flex flex-col items-center justify-between rounded-3xl bg-[#F4EFE6] border border-[#E6E0D5] p-6 sm:p-10 min-h-[420px] sm:min-h-[560px] select-none cursor-grab active:cursor-grabbing"
              >
                <div className="w-full flex items-center justify-between text-[11px] font-mono text-[#746A5E]">
                  <span className="inline-flex items-center gap-1.5">
                    <MoveHorizontal className="w-3.5 h-3.5" />
                    <span>Drag left or right to orbit ({Math.round((studioFrame / 36) * 360)}°)</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setStudioAutoSpin((v) => !v);
                    }}
                    className={`min-h-[34px] px-3 rounded-full border text-[11px] font-medium cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                      studioAutoSpin
                        ? "bg-[#11100E] text-white border-[#11100E]"
                        : "bg-white text-[#141210] border-[#DFD8CC]"
                    }`}
                  >
                    {studioAutoSpin ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Pause spin</span>
                      </>
                    ) : (
                      <>
                        <RotateCw className="w-3 h-3" />
                        <span>Auto-spin</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Turntable Car Image + Tightly Grounded Studio Shadow */}
                <div className="relative w-full flex-1 flex items-center justify-center py-4">
                  <div className="relative w-full max-w-[760px] flex flex-col items-center justify-end">
                    <img
                      src={currentStudioImage}
                      alt={`${activeCatalog.name} in ${getActiveColor(activeCatalog)?.name ?? ""}`}
                      draggable={false}
                      className="relative z-10 w-full max-h-[460px] object-contain scale-105 sm:scale-110 origin-bottom"
                      style={
                        activeCatalog.id === "all-new-zrv" || activeCatalog.id === "new-city"
                          ? {
                              maskImage:
                                "linear-gradient(to bottom, black 0%, black 80%, transparent 88%)",
                              WebkitMaskImage:
                                "linear-gradient(to bottom, black 0%, black 80%, transparent 88%)",
                            }
                          : undefined
                      }
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[18%] right-[18%] bottom-[8%] h-7 rounded-full z-0"
                      style={{
                        background:
                          "radial-gradient(ellipse 68% 55% at 50% 50%, rgba(20,18,16,0.28) 0%, rgba(20,18,16,0.08) 58%, transparent 80%)",
                      }}
                    />
                  </div>
                </div>

                {/* Centered White Camera Preset Pill Bar (Three quarter · Front · Side · Rear) */}
                {(() => {
                  const cfg = MODEL_360_CONFIG[activeCatalog.id];
                  if (!cfg) return null;
                  const presets: { key: StudioPresetKey; label: string }[] = [
                    { key: "threeQuarter", label: "Three quarter" },
                    { key: "front", label: "Front" },
                    { key: "side", label: "Side" },
                    { key: "rear", label: "Rear" },
                  ];
                  return (
                    <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-white border border-[#E2DBD0] p-1 shadow-xs">
                      {presets.map((p) => {
                        const targetFrame = cfg.presets[p.key];
                        const isActive = studioFrame === targetFrame;
                        return (
                          <button
                            key={p.key}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setStudioAutoSpin(false);
                              setStudioFrame(targetFrame);
                            }}
                            className={`min-h-[38px] px-4 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                              isActive
                                ? "bg-[#11100E] text-white"
                                : "text-[#5A5148] hover:text-[#141210]"
                            }`}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
