import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RotateCw,
} from "lucide-react";
import { HONDA_INDIA_LINEUP, type HondaVehicleModel } from "../data/hondaCatalogData";
import { AlphaThreeShowcase } from "../components/AlphaThreeShowcase";
import { HondaVantaStudio } from "../components/HondaVantaStudio";
import { LineupScrollShowcase } from "../components/LineupScrollShowcase";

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
      targetWidthPct: 80,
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
      targetWidthPct: 85,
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
      targetWidthPct: 90,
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
      targetWidthPct: 95,
      opaqueWidthRatio: 0.257,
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
      targetWidthPct: 90,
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

/** 5 clean head-on showroom bays — lunar silver -> radiant red -> platinum white dual-tone -> graphite -> nordic forest EV */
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
    defaultColorIdx: 0, // Lunar Silver Metallic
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
    defaultColorIdx: 2, // Platinum White Pearl with Crystal Black Pearl Roof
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
    defaultColorIdx: 1, // Nordic Forest Pearl
  },
];

/** Official Honda Cars India headlamp signatures mapped to each bay's aspect-[10/8.05] container */
const HEADLIGHT_SIGNATURES: Record<
  string,
  {
    lx: number;
    rx: number;
    y: number;
    /** Optional vertical LED fog lamps (Amaze & Elevate) */
    fog?: { lx: number; rx: number; y: number };
    /** Optional connected full-width DRL lightbar (City) */
    lightbar?: { leftPct: number; rightPct: number; y: number };
    /** Optional illuminated grille H-mark (Honda ALPHA EV) */
    illuminatedH?: { x: number; y: number };
    /** Optional vertical corner headlamp bar (Honda ALPHA EV) */
    verticalLamps?: boolean;
    /** Signature optical tint (warm-crisp white vs hybrid ice blue-white) */
    tint: string;
    streakTiltDeg?: number;
  }
> = {
  "new-amaze": {
    lx: 22.5,
    rx: 73.8,
    y: 58.0,
    fog: { lx: 21.0, rx: 76.5, y: 82.0 },
    tint: "rgba(235,244,255,0.75)",
    streakTiltDeg: 3,
  },
  "new-city": {
    lx: 22.5,
    rx: 73.5,
    y: 65.0,
    lightbar: { leftPct: 20, rightPct: 24, y: 65.8 },
    tint: "rgba(230,244,255,0.85)",
    streakTiltDeg: 0,
  },
  "new-elevate": {
    lx: 23.5,
    rx: 74.5,
    y: 46.2,
    fog: { lx: 23.2, rx: 76.0, y: 73.0 },
    tint: "rgba(240,247,255,0.8)",
    streakTiltDeg: 2,
  },
  "all-new-zrv": {
    lx: 21.5,
    rx: 77.5,
    y: 48.2,
    tint: "rgba(202,232,255,0.88)",
    streakTiltDeg: 6,
  },
  "honda-alpha": {
    lx: 16.5,
    rx: 75.5,
    y: 52.5,
    verticalLamps: true,
    illuminatedH: { x: 44.4, y: 52.6 },
    tint: "rgba(225,244,255,0.95)",
    streakTiltDeg: 0,
  },
};

function getModelFrameUrl(carId: string, colorIdx: number, frame: number): string | null {
  const cfg = MODEL_360_CONFIG[carId];
  if (!cfg) return null;
  const slug = cfg.colorSlugs[colorIdx] ?? cfg.fallbackSlug;
  const f = ((frame % 36) + 36) % 36;
  const suffix =
    carId === "all-new-zrv" || carId === "new-city" || carId === "honda-alpha"
      ? "?v=3"
      : "";
  return `${cfg.folder}/${slug}/${String(f).padStart(2, "0")}.webp${suffix}`;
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

interface BayTurnSpec {
  frame: number;
  cx: number;
  bot: number;
}

const BAY_TURN_KEYFRAMES: Record<
  string,
  { mid: BayTurnSpec; threeQuarter: BayTurnSpec }
> = {
  "new-amaze": {
    mid: { frame: 6, cx: 48.3, bot: 16.5 },
    threeQuarter: { frame: 9, cx: 49.3, bot: 17.0 },
  },
  "new-city": {
    mid: { frame: 34, cx: 46.1, bot: 12.3 },
    threeQuarter: { frame: 0, cx: 46.6, bot: 14.3 },
  },
  "new-elevate": {
    mid: { frame: 34, cx: 48.2, bot: 13.1 },
    threeQuarter: { frame: 0, cx: 49.0, bot: 13.6 },
  },
  "all-new-zrv": {
    mid: { frame: 34, cx: 46.0, bot: 10.1 },
    threeQuarter: { frame: 0, cx: 46.3, bot: 13.1 },
  },
  "honda-alpha": {
    mid: { frame: 35, cx: 46.4, bot: 2.5 },
    threeQuarter: { frame: 0, cx: 46.6, bot: 3.0 },
  },
};

export function LineupPage({ onNavigateHome, onJumpToElevateJournal }: LineupPageProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());

  const [stageMode, setStageMode] = useState<ShowroomStageMode>("hero");
  const [activeBayIdx, setActiveBayIdx] = useState<number>(2); // Center bay: Honda Elevate (03)
  const [hoveredBayIdx, setHoveredBayIdx] = useState<number | null>(null);
  const [showCompareMatrix, setShowCompareMatrix] = useState<boolean>(true);
  // Parcmoor choreography inside zoomed bay: 0 = front (with neighbors), 1 = mid-turn (ghosting), 2 = isolated 3/4 spotlight
  const [bayTurnPhase, setBayTurnPhase] = useState<0 | 1 | 2>(0);
  const [bayFocusKey, setBayFocusKey] = useState<number>(0);

  const [selectedColorByCar, setSelectedColorByCar] = useState<Record<string, number>>(() => ({
    "new-amaze": 0, // Lunar Silver Metallic
    "new-city": 2, // Radiant Red Metallic
    "new-elevate": 2, // Platinum White Pearl with Crystal Black Pearl Roof
    "all-new-zrv": 3, // Meteoroid Grey Metallic
    "honda-alpha": 1, // Nordic Forest Pearl
    "amaze-2g": 3,
  }));

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  const isolateTimerRef = useRef<number | null>(null);
  const bayTurnTimersRef = useRef<number[]>([]);
  const baySwipeStartRef = useRef<number | null>(null);

  // Continuous pointer-driven parallax (zero React re-renders per frame!)
  const pointerRawX = useMotionValue(0);
  const pointerRawY = useMotionValue(0);
  const pointerX = useSpring(pointerRawX, { stiffness: 110, damping: 24, mass: 0.5 });
  const pointerY = useSpring(pointerRawY, { stiffness: 110, damping: 24, mass: 0.5 });
  const canopyParallaxX = useTransform(pointerX, [-1, 1], [-18, 18]);
  const canopyParallaxY = useTransform(pointerY, [-1, 1], [-6, 6]);
  const signParallaxX = useTransform(pointerX, [-1, 1], [-10, 10]);
  const signParallaxY = useTransform(pointerY, [-1, 1], [-4, 4]);
  const floorRowParallaxX = useTransform(pointerX, [-1, 1], [10, -10]);
  const floorRowParallaxY = useTransform(pointerY, [-1, 1], [3, -3]);

  const clearBayTurnTimers = useCallback(() => {
    for (const id of bayTurnTimersRef.current) {
      window.clearTimeout(id);
    }
    bayTurnTimersRef.current = [];
  }, []);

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
      clearBayTurnTimers();
    };
  }, [clearBayTurnTimers]);

  // Preload mid + 3/4 turn frames for all 5 showroom models so bay focus turns smoothly with zero flash
  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    for (const bay of PARCMOOR_BAYS) {
      const car = HONDA_INDIA_LINEUP.find((v) => v.id === bay.catalogId);
      const kf = BAY_TURN_KEYFRAMES[bay.catalogId];
      if (!car || !kf) continue;
      const colorIdx = selectedColorByCar[car.id] ?? bay.defaultColorIdx;
      for (const frame of [kf.mid.frame, kf.threeQuarter.frame]) {
        const url = getModelFrameUrl(car.id, colorIdx, frame);
        if (!url) continue;
        const img = new Image();
        img.decoding = "async";
        img.src = url;
        imgs.push(img);
      }
    }
    return () => {
      imgs.length = 0;
    };
  }, [selectedColorByCar]);

  // Exact Parcmoor video rhythm: zoom/pan in with neighbors visible → ghost-blur neighbors → turn active car to 3/4!
  useEffect(() => {
    clearBayTurnTimers();
    if (stageMode !== "bay") {
      if (stageMode === "hero") setBayTurnPhase(0);
      return;
    }
    if (shouldReduceMotion) {
      setBayTurnPhase(2);
      return;
    }
    setBayTurnPhase(0);
    const t1 = window.setTimeout(() => setBayTurnPhase(1), 620);
    const t2 = window.setTimeout(() => setBayTurnPhase(2), 770);
    bayTurnTimersRef.current = [t1, t2];
    return clearBayTurnTimers;
  }, [stageMode, activeBayIdx, bayFocusKey, shouldReduceMotion, clearBayTurnTimers]);

  const scrollToTurntable = useCallback((idx: number) => {
    if (isolateTimerRef.current !== null) {
      window.clearTimeout(isolateTimerRef.current);
      isolateTimerRef.current = null;
    }
    clearBayTurnTimers();
    setHoveredBayIdx(null);
    setActiveBayIdx(idx);
    setStageMode("hero");
    const target = document.getElementById("lineup-turntable");
    if (target) {
      target.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth", block: "start" });
    }
  }, [clearBayTurnTimers, shouldReduceMotion]);

  const openBayFocus = useCallback((idx: number) => {
    if (isolateTimerRef.current !== null) {
      window.clearTimeout(isolateTimerRef.current);
      isolateTimerRef.current = null;
    }
    setActiveBayIdx(idx);
    setBayFocusKey((k) => k + 1);
    setStageMode("bay");
  }, []);

  const stepBay = useCallback((delta: number) => {
    setBayTurnPhase(0);
    setActiveBayIdx((prev) => (prev + delta + PARCMOOR_BAYS.length) % PARCMOOR_BAYS.length);
    setBayFocusKey((k) => k + 1);
  }, []);

  const enterStudioWithIsolation = useCallback(
    (bayIdx: number, _preset: StudioPresetKey = "threeQuarter") => {
      clearBayTurnTimers();
      setActiveBayIdx(bayIdx);

      if (isolateTimerRef.current !== null) {
        window.clearTimeout(isolateTimerRef.current);
      }

      if (shouldReduceMotion) {
        setStageMode("studio");
        return;
      }

      setBayTurnPhase(2);
      setStageMode("isolating");
      isolateTimerRef.current = window.setTimeout(() => {
        setStageMode("studio");
        isolateTimerRef.current = null;
      }, 520);
    },
    [shouldReduceMotion, clearBayTurnTimers]
  );

  const exitStudioToFloor = useCallback(
    (targetMode: "bay" | "hero" = "hero") => {
      if (isolateTimerRef.current !== null) {
        window.clearTimeout(isolateTimerRef.current);
        isolateTimerRef.current = null;
      }
      clearBayTurnTimers();
      if (targetMode === "hero") setBayTurnPhase(0);
      else setBayFocusKey((k) => k + 1);
      setStageMode(targetMode);
    },
    [clearBayTurnTimers]
  );

  // Keyboard navigation: Left/Right pans across the 5 showroom bays, Esc steps back (studio handles its own keys)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (stageMode === "studio") return;

      if (e.key === "Escape") {
        if (stageMode === "bay" || stageMode === "isolating") exitStudioToFloor("hero");
        else if (showCompareMatrix) setShowCompareMatrix(false);
        return;
      }

      if (stageMode === "hero" || stageMode === "bay") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          if (stageMode === "hero") {
            setHoveredBayIdx((prev) => (prev === null ? 0 : (prev + 1) % PARCMOOR_BAYS.length));
          } else stepBay(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (stageMode === "hero") {
            setHoveredBayIdx((prev) =>
              prev === null ? PARCMOOR_BAYS.length - 1 : (prev - 1 + PARCMOOR_BAYS.length) % PARCMOOR_BAYS.length
            );
          } else stepBay(-1);
        } else if (e.key === "Enter" && stageMode === "hero" && hoveredBayIdx !== null) {
          e.preventDefault();
          scrollToTurntable(hoveredBayIdx);
        } else if (e.key === "Enter" && stageMode === "bay") {
          e.preventDefault();
          enterStudioWithIsolation(activeBayIdx, "threeQuarter");
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    stageMode,
    activeBayIdx,
    hoveredBayIdx,
    showCompareMatrix,
    scrollToTurntable,
    stepBay,
    exitStudioToFloor,
    enterStudioWithIsolation,
  ]);

  const setCarColor = (carId: string, colorIdx: number) => {
    setSelectedColorByCar((prev) => ({ ...prev, [carId]: colorIdx }));
  };

  const getActiveColor = (car: HondaVehicleModel) => {
    const colors = getAvailableColors(car);
    const idx = selectedColorByCar[car.id] ?? 0;
    return colors[idx] ?? colors[0];
  };

  const handleBayPointerDown = (clientX: number) => {
    if (stageMode !== "bay") return;
    baySwipeStartRef.current = clientX;
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRawX.set(nx);
    pointerRawY.set(ny);
  };

  const handleStagePointerLeave = () => {
    pointerRawX.set(0);
    pointerRawY.set(0);
    setHoveredBayIdx(null);
  };

  const handleBayPointerUp = (clientX: number) => {
    if (stageMode !== "bay" || baySwipeStartRef.current === null) return;
    const dx = clientX - baySwipeStartRef.current;
    baySwipeStartRef.current = null;
    if (Math.abs(dx) > 60) {
      stepBay(dx < 0 ? 1 : -1);
    }
  };

  // Camera zoom & pan transform applied directly to the 5-bay showroom floor strip.
  // Framer Motion emits `translateX(...) scale(...)`, so translateX must be scaled by cameraScale to center each bay exactly!
  const isZoomed = stageMode === "bay" || stageMode === "isolating";
  const isBaySpotlight = stageMode === "isolating" || (stageMode === "bay" && bayTurnPhase >= 1);
  const cameraScale =
    stageMode === "isolating"
      ? isDesktop
        ? 2.18
        : 2.42
      : stageMode === "bay"
      ? isDesktop
        ? 2.02
        : 2.32
      : 1;
  const cameraTranslateXPct = isZoomed ? (2 - activeBayIdx) * 20 * cameraScale : 0;
  const envParallaxX = isZoomed ? `${(2 - activeBayIdx) * 4}%` : "0%";
  const hudBayIdx =
    stageMode === "bay"
      ? activeBayIdx
      : stageMode === "hero" && hoveredBayIdx !== null
      ? hoveredBayIdx
      : null;
  const hudBay = hudBayIdx !== null ? PARCMOOR_BAYS[hudBayIdx] : null;
  const hudCatalog = hudBay
    ? HONDA_INDIA_LINEUP.find((v) => v.id === hudBay.catalogId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#07090d] text-[#eef2f7] pt-16">
      {/* =====================================================================
          SECTION 1: FULL-BLEED PARCMOOR DARK ARCHITECTURAL SHOWROOM (00:00-00:06)
         ===================================================================== */}
      <section
        id="lineup-floor"
        aria-label="Parcmoor Honda India Showroom Floor"
        onPointerDown={(e) => handleBayPointerDown(e.clientX)}
        onPointerUp={(e) => handleBayPointerUp(e.clientX)}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
        className="relative w-full min-h-[calc(100vh-4rem)] bg-[#07090d] overflow-hidden select-none flex flex-col justify-between"
      >
        {/* Parcmoor Deep Slate-Navy Studio Back Wall + Overhead Ceiling Light Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 76% 52% at 50% 6%, rgba(205,222,255,0.22) 0%, rgba(25,46,82,0.82) 38%, rgba(11,19,36,0.96) 68%, #04070e 100%)",
          }}
        />
        {/* True 3D Overhead Hexagonal Showroom Ceiling (separated parallax wrapper so Framer Motion never overrides rotateX perspective!) */}
        <motion.div
          aria-hidden="true"
          style={
            shouldReduceMotion
              ? undefined
              : { x: canopyParallaxX, y: canopyParallaxY }
          }
          className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
        >
          <motion.div
            animate={{
              x: envParallaxX,
              y: isZoomed ? -42 : 0,
              opacity: isZoomed ? 0.34 : 1,
            }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {/* Rolled back to original compact 3D ceiling canopy with subtle warm gold spill (inside separate parallax wrapper so rotateX stays true) */}
            <div
              className="absolute inset-x-[-26%] top-[-8px] h-[168px] sm:h-[192px] overflow-hidden"
              style={{
                transform: "perspective(360px) rotateX(-64deg)",
                transformOrigin: "center top",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 55%, rgba(0,0,0,0.28) 82%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 55%, rgba(0,0,0,0.28) 82%, transparent 100%)",
              }}
            >
              <div
                className="w-full h-full"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='110.85'%3E%3Cpath d='M32 0l32 18.47v36.95L32 73.9 0 55.42V18.47zM32 73.9v36.95M0 55.42L-32 73.9M64 55.42l32 18.47' fill='none' stroke='%23fff8e8' stroke-opacity='.92' stroke-width='4.2' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                  backgroundSize: "136px 236px",
                  backgroundPosition: "center top",
                  filter:
                    "drop-shadow(0 0 6px rgba(255,248,232,0.88)) drop-shadow(0 0 18px rgba(228,176,74,0.34))",
                }}
              />
            </div>
          </motion.div>
        </motion.div>
        {/* Soft volumetric glow spilling straight downward off the hex LED canopy */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[38%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(235,244,255,0.16) 0%, rgba(228,176,74,0.08) 36%, transparent 100%)",
          }}
        />

        {/* Minimal Floating Showroom Controls (ONLY visible when zoomed, keeping hero ultra-clean like Parcmoor!) */}
        <div className="relative z-40 w-full px-5 sm:px-8 pt-4 flex items-center justify-between gap-4 min-h-[52px]">
          <div className="flex items-center gap-3">
            {isZoomed ? (
              <button
                type="button"
                onClick={() => exitStudioToFloor("hero")}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full border border-white/22 bg-black/60 backdrop-blur-md text-xs font-medium text-white/95 hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All 5 cars</span>
              </button>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-black/60 border border-white/18 backdrop-blur-md text-[10px] font-mono uppercase tracking-[0.14em] text-white/75">
                Independent Showcase · Not Official Honda Site
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {isZoomed && (
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-black/50 border border-white/15 text-[11px] font-mono text-white/75">
                Bay {activeBay.bayNumber} / 05
              </span>
            )}
            <button
              type="button"
              onClick={onNavigateHome}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[34px] px-3.5 rounded-full bg-black/65 border border-white/18 backdrop-blur-md text-[11px] font-medium text-white/90 hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Elevate Journal</span>
            </button>
          </div>
        </div>

        {/* Hero Wordmark & Display Headline — subtle pointer parallax & breathing presence */}
        <motion.div
          animate={{
            opacity: stageMode === "hero" ? 1 : 0,
            y: stageMode === "hero" ? 0 : -22,
          }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] }}
          style={shouldReduceMotion ? undefined : { x: signParallaxX, y: signParallaxY }}
          className={`relative z-10 w-full px-6 sm:px-10 pt-1 sm:pt-2 pb-3 sm:pb-5 pointer-events-none ${
            stageMode === "hero" ? "" : "opacity-0"
          }`}
        >
          <div className="max-w-7xl mx-auto flex flex-col">
            {/* Backlit Dealership Emblem Wall Sign — Official 2026 H-Mark + Official HONDA Wordmark */}
            <div
              aria-hidden="true"
              className="flex flex-col items-center select-none"
            >
              <div className="flex items-center gap-3.5 sm:gap-5">
                {/* Exact contour traced from Honda Car India's official 2026 H-mark */}
                <svg
                  viewBox="0 0 47 32"
                  className="w-11 h-8 sm:w-16 sm:h-11 shrink-0"
                  style={{
                    filter:
                      "drop-shadow(0 0 18px rgba(238,244,255,0.75)) drop-shadow(0 0 42px rgba(228,176,74,0.3))",
                  }}
                >
                  <path
                    d="M0.7 0.5 C2.6 10.8 4.6 21.2 6.5 31.5 L11.4 31.5 C13.5 26.8 14.1 22.3 19.3 22.3 L27.7 22.3 C32.9 22.3 33.5 26.8 35.6 31.5 L40.5 31.5 C42.4 21.2 44.4 10.8 46.3 0.5 L42.4 0.5 C39.0 7.6 37.3 16.4 27.9 16.4 L19.1 16.4 C9.7 16.4 8.0 7.6 4.6 0.5 Z"
                    fill="url(#hondaWallChrome)"
                  />
                  <defs>
                    <linearGradient id="hondaWallChrome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="55%" stopColor="#e8eef7" />
                      <stop offset="100%" stopColor="#b8c4d6" />
                    </linearGradient>
                  </defs>
                </svg>

                <img
                  src="media/brand/honda-wordmark-white.webp"
                  alt=""
                  draggable={false}
                  className="h-6 sm:h-9 w-auto object-contain opacity-95"
                  style={{
                    filter:
                      "drop-shadow(0 0 22px rgba(230,238,255,0.42)) drop-shadow(0 8px 28px rgba(0,0,0,0.55))",
                  }}
                />
              </div>

              <span
                className="mt-2.5 h-[2px] w-[min(48vw,340px)] rounded-full bg-gradient-to-r from-transparent via-[#e4b04a] to-transparent"
                style={{
                  boxShadow: "0 0 14px rgba(228,176,74,0.8)",
                }}
              />
              <span className="mt-2 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.38em] text-white/55">
                The Power of Dreams &nbsp;•&nbsp; India Collection
              </span>
            </div>

            <div className="mt-1 sm:mt-0.5 max-w-xl">
              <p className="text-[11px] sm:text-xs font-medium text-white/65 tracking-wide mb-1">
                Honda Cars India, 2026
              </p>
              <h1 className="text-[clamp(2.1rem,4.4vw,3.9rem)] font-bold tracking-[-0.035em] leading-[1.01] text-white drop-shadow-[0_12px_36px_rgba(0,0,0,0.72)]">
                Five Hondas.
                <br />
                Pick your <span className="text-[#e4b04a]">drive.</span>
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
                  onClick={() => scrollToTurntable(idx)}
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
                    <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-medium text-[#e4b04a]">
                      Spin 360° ↓
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop / Tablet Full-Bleed Continuous 5-Bay Parcmoor Camera Floor */}
          <motion.div
            className="hidden md:block relative w-full"
            style={
              shouldReduceMotion || isZoomed
                ? undefined
                : { x: floorRowParallaxX, y: floorRowParallaxY }
            }
          >
            <motion.div
              animate={{
                scale: shouldReduceMotion
                  ? cameraScale
                  : isZoomed
                  ? cameraScale
                  : [1, 1.012, 1],
                x: `${cameraTranslateXPct}%`,
              }}
              transition={
                isZoomed || shouldReduceMotion
                  ? {
                      duration: shouldReduceMotion ? 0.01 : 0.72,
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : {
                      scale: { duration: 10, repeat: Infinity, ease: "easeInOut" },
                      x: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
                    }
              }
              style={{ transformOrigin: "50% 62%" }}
              className="relative w-full flex flex-col justify-end"
            >
              {/* Parcmoor Glossy Pitch-Black Hexagonal Tile Floor — runs continuously from back wall horizon through tires to bottom! */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[-45%] bottom-[-18%] h-[368px] lg:h-[410px] overflow-hidden z-0"
                style={{
                  backgroundColor: "#020306",
                  transform: "perspective(520px) rotateX(62deg)",
                  transformOrigin: "center bottom",
                }}
              >
                {/* Crisp interlocking honeycomb tile grout — cool silver/white catching overhead hex canopy */}
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='110.85'%3E%3Cpath d='M32 0l32 18.47v36.95L32 73.9 0 55.42V18.47zM32 73.9v36.95M0 55.42L-32 73.9M64 55.42l32 18.47' fill='none' stroke='%23d4d8e2' stroke-opacity='.58' stroke-width='2.1'/%3E%3C/svg%3E")`,
                    backgroundSize: "110px 190px",
                    backgroundPosition: "center bottom",
                  }}
                />
                {/* Subtle warm gold bevel reflection across the glossy hex grout lines (Parcmoor signature!) */}
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='110.85'%3E%3Cpath d='M32 0l32 18.47v36.95L32 73.9 0 55.42V18.47zM32 73.9v36.95' fill='none' stroke='%23e4b04a' stroke-opacity='.28' stroke-width='1.1'/%3E%3C/svg%3E")`,
                    backgroundSize: "110px 190px",
                    backgroundPosition: "center bottom",
                    maskImage:
                      "radial-gradient(ellipse 68% 64% at 50% 62%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 58%, transparent 92%)",
                    WebkitMaskImage:
                      "radial-gradient(ellipse 68% 64% at 50% 62%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 58%, transparent 92%)",
                  }}
                />
                {/* Ambient diagonal specular light sweep gliding continuously across hex floor tiles */}
                {!shouldReduceMotion && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: "-70%" }}
                    animate={{ x: "160%" }}
                    transition={{
                      duration: 8.5,
                      repeat: Infinity,
                      repeatDelay: 2.2,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-y-0 w-[34%]"
                    style={{
                      background:
                        "linear-gradient(105deg, transparent 0%, rgba(235,244,255,0.08) 42%, rgba(228,176,74,0.16) 52%, transparent 100%)",
                    }}
                  />
                )}
                {/* Dark recessed fade under parked tires toward back wall */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(2,3,6,0.78) 0%, rgba(2,3,6,0.28) 38%, rgba(2,3,6,0) 70%)",
                  }}
                />
              </div>

              {/* Unclipped Overhead Showroom Spotlight Wash (follows hovered/active bay with zero hard box edges!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -top-44 h-[340px] z-0 overflow-visible"
              >
                {PARCMOOR_BAYS.map((bay, idx) => {
                  const lit =
                    (stageMode === "hero" && hoveredBayIdx === idx) ||
                    (isZoomed && activeBayIdx === idx);
                  return (
                    <div
                      key={`spot-${bay.id}`}
                      className="absolute top-0 h-full transition-opacity duration-300"
                      style={{
                        left: `${idx * 20 - 6}%`,
                        width: "32%",
                        opacity: lit ? 1 : 0,
                        background:
                          "radial-gradient(ellipse 46% 62% at 50% 52%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 44%, transparent 72%)",
                      }}
                    />
                  );
                })}
              </div>

              {/* 5 Edge-to-Edge Aligned Head-On Bays */}
              <div className="relative z-10 w-full grid grid-cols-5 items-end">
                {/* Short Receding Stall Divider Lines — crisp bumper-height floor stripes BEHIND the cars */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 1000 60"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-0 bottom-[126px] lg:bottom-[148px] h-[clamp(38px,3.6vw,68px)] w-full z-10 overflow-visible"
                >
                  <defs>
                    <linearGradient id="bayLineFade" gradientUnits="userSpaceOnUse" x1="0" y1="59" x2="0" y2="4">
                      <stop offset="0%" stopColor="white" stopOpacity="1" />
                      <stop offset="78%" stopColor="white" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="white" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* 6 Short bumper-height stall divider lines converging cleanly toward the center vanishing point */}
                  {[0, 200, 400, 600, 800, 1000].map((xFront, lineIdx) => {
                    const xBack = 500 + (xFront - 500) * 0.88;
                    const touchesActive =
                      lineIdx === activeBayIdx || lineIdx === activeBayIdx + 1;
                    const touchesHovered =
                      hoveredBayIdx !== null &&
                      (lineIdx === hoveredBayIdx || lineIdx === hoveredBayIdx + 1);
                    const lineOpacity =
                      isBaySpotlight
                        ? touchesActive
                          ? 0.98
                          : 0.14
                        : stageMode === "bay"
                        ? touchesActive
                          ? 0.98
                          : 0.55
                        : touchesHovered
                        ? 1
                        : 0.88;
                    return (
                      <line
                        key={`back-${lineIdx}`}
                        x1={xFront}
                        y1="59"
                        x2={xBack}
                        y2="4"
                        stroke="url(#bayLineFade)"
                        strokeOpacity={lineOpacity}
                        strokeWidth={touchesActive || touchesHovered ? "3.2" : "2.4"}
                        vectorEffect="non-scaling-stroke"
                        style={{ transition: "stroke-opacity 280ms ease, stroke-width 280ms ease" }}
                      />
                    );
                  })}
                  {/* Continuous white front stop-line right under the front tires */}
                  <line
                    x1="-1200"
                    y1="59"
                    x2="2200"
                    y2="59"
                    stroke={stageMode === "isolating" ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.95)"}
                    strokeWidth="2.6"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Bright highlight segment on the active bay front stop line during isolation */}
                  {stageMode === "isolating" && (
                    <line
                      x1={activeBayIdx * 200}
                      y1="59"
                      x2={(activeBayIdx + 1) * 200}
                      y2="59"
                      stroke="rgba(255,255,255,1)"
                      strokeWidth="3.6"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                </svg>

                {PARCMOOR_BAYS.map((bay, idx) => {
                  const car = HONDA_INDIA_LINEUP.find((v) => v.id === bay.catalogId);
                  if (!car) return null;
                  const cfg = MODEL_360_CONFIG[car.id];
                  const colorIdx = selectedColorByCar[car.id] ?? bay.defaultColorIdx;
                  const imgUrl =
                    getModelFrameUrl(car.id, colorIdx, cfg.presets.front) ?? car.image;

                  const isActive = activeBayIdx === idx;
                  const isHovered = hoveredBayIdx === idx;
                  const isIsolatedOut = isBaySpotlight && !isActive;
                  const isDimmedNeighbor = stageMode === "bay" && !isBaySpotlight && !isActive;
                  const isHeroUnfocused =
                    stageMode === "hero" && hoveredBayIdx !== null && !isHovered;
                  const showHoverPill =
                    (stageMode === "hero" && isHovered) || (stageMode === "bay" && isActive);

                  const turnKf = BAY_TURN_KEYFRAMES[car.id];
                  const activeTurnSpec =
                    isActive && isZoomed && turnKf
                      ? bayTurnPhase === 2
                        ? turnKf.threeQuarter
                        : bayTurnPhase === 1
                        ? turnKf.mid
                        : null
                      : null;

                  const displayImgUrl = activeTurnSpec
                    ? getModelFrameUrl(car.id, colorIdx, activeTurnSpec.frame) ?? imgUrl
                    : imgUrl;
                  const displayCx = activeTurnSpec ? activeTurnSpec.cx : cfg.frontCrop.centerXPct;
                  const displayBot = activeTurnSpec
                    ? activeTurnSpec.bot
                    : cfg.frontCrop.bottomGapPct;

                  const imgWidthPct =
                    cfg.frontCrop.targetWidthPct / cfg.frontCrop.opaqueWidthRatio;
                  const reflScaleY = 0.58;
                  const reflTranslateYPct = reflScaleY * (100 - displayBot);
                  const clipInset = activeTurnSpec
                    ? `inset(0 0 ${displayBot}% 0)`
                    : car.id === "honda-alpha"
                    ? `inset(0 28% ${displayBot}% 25%)`
                    : car.id === "new-amaze"
                    ? `inset(0 23% ${displayBot}% 23%)`
                    : `inset(0 0 ${displayBot}% 0)`;

                  const bayDistance = Math.abs(idx - activeBayIdx);
                  const recedeX = isIsolatedOut
                    ? (idx < activeBayIdx ? -36 : 36) * Math.min(bayDistance, 2)
                    : isDimmedNeighbor
                    ? (idx < activeBayIdx ? -14 : 14) * Math.min(bayDistance, 2)
                    : 0;
                  const targetScale = isIsolatedOut
                    ? 0.88
                    : isDimmedNeighbor
                    ? Math.max(0.9, 1 - bayDistance * 0.04)
                    : stageMode === "hero" && isHovered
                    ? 1.045
                    : 1;
                  const targetLiftY = stageMode === "hero" && isHovered ? -6 : 0;

                  return (
                    <motion.div
                      key={bay.id}
                      animate={{
                        opacity: isIsolatedOut
                          ? 0
                          : isDimmedNeighbor
                          ? Math.max(0.32, 0.72 - bayDistance * 0.14)
                          : isHeroUnfocused
                          ? 0.62
                          : 1,
                        filter: isIsolatedOut ? "blur(6px)" : "blur(0px)",
                        x: recedeX,
                        scale: targetScale,
                        y: targetLiftY,
                      }}
                      transition={{
                        duration: shouldReduceMotion ? 0.01 : isBaySpotlight ? 0.44 : 0.32,
                        delay: shouldReduceMotion ? 0 : isIsolatedOut ? Math.min(bayDistance * 0.04, 0.1) : 0,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onMouseEnter={() => setHoveredBayIdx(idx)}
                      onMouseLeave={() => setHoveredBayIdx(null)}
                      className={`relative flex flex-col items-center cursor-pointer group ${
                        isActive && isZoomed ? "z-30" : "z-20"
                      }`}
                      style={{
                        clipPath: isActive && isBaySpotlight ? "none" : "inset(-55% 0% -55% 0%)",
                      }}
                      onClick={() => {
                        if (stageMode === "hero") {
                          scrollToTurntable(idx);
                        } else if (stageMode === "bay") {
                          if (isActive) enterStudioWithIsolation(idx, "threeQuarter");
                          else openBayFocus(idx);
                        }
                      }}
                    >
                      {/* Floating Roofline Action Pill — uncluttered, keeps bonnet/windshield/badge 100% clear */}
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
                            className={`absolute z-40 pointer-events-auto ${
                              isZoomed ? "-top-3" : "-top-6 lg:-top-7"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                enterStudioWithIsolation(idx, "threeQuarter");
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/78 border border-[#e4b04a]/45 backdrop-blur-md text-[11px] font-semibold tracking-wide text-[#e4b04a] whitespace-nowrap shadow-[0_10px_28px_rgba(0,0,0,0.72)] hover:bg-[#e4b04a] hover:text-[#07090d] transition-colors cursor-pointer"
                            >
                              <span>360° Studio</span>
                              <span aria-hidden="true">→</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Normalized Head-On Vehicle Container (all 5 tires dead-flush on bottom: 0!) */}
                      <motion.div
                        key={isActive && stageMode === "bay" ? `roll-${bayFocusKey}` : `idle-${bay.id}`}
                        initial={
                          isActive && stageMode === "bay" && !shouldReduceMotion
                            ? { y: -12, scale: 0.945 }
                            : false
                        }
                        animate={{ y: 0, scale: 1 }}
                        transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: "50% 100%" }}
                        className="relative w-full aspect-[10/8.05] flex items-end justify-center"
                      >
                        <img
                          src={displayImgUrl}
                          alt={`${bay.shortName} ${activeTurnSpec ? "three-quarter" : "front"} view`}
                          draggable={false}
                          className={`absolute bottom-0 left-1/2 max-w-none h-auto z-20 transition-[filter,transform] duration-300 ${
                            stageMode === "hero" && isHovered
                              ? "brightness-[1.16] contrast-[1.03]"
                              : car.id === "new-amaze"
                              ? "brightness-[1.04] contrast-[1.08]"
                              : car.id === "all-new-zrv"
                              ? "brightness-[1.16]"
                              : ""
                          }`}
                          style={{
                            width: `${imgWidthPct}%`,
                            clipPath: clipInset,
                            transform: `translateX(-${displayCx}%) translateY(${displayBot}%)`,
                          }}
                        />

                        {/* Model-Accurate Honda Cars India LED Signature Lighting (live on HOVER & bay arrival!) */}
                        <AnimatePresence>
                          {((stageMode === "hero" && isHovered) ||
                            (isActive && stageMode === "bay" && bayTurnPhase === 0)) &&
                            !shouldReduceMotion &&
                            HEADLIGHT_SIGNATURES[car.id] && (() => {
                              const sig = HEADLIGHT_SIGNATURES[car.id];
                              return (
                                <motion.div
                                  key={stageMode === "hero" ? `hl-hover-${bay.id}` : `hl-${bayFocusKey}`}
                                  aria-hidden="true"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0, transition: { duration: 0.18 } }}
                                  className="pointer-events-none absolute inset-0 z-30 overflow-visible mix-blend-screen"
                                >
                                  {/* Generic dots removed — each of the 5 Hondas now renders its exact real-world LED optical architecture! */}

                                  {/* 01 · ALL NEW AMAZE: swept upper DRL brows + twin rectangular projectors + lower fog lamps */}
                                  {car.id === "new-amaze" && (
                                    <motion.svg
                                      viewBox="0 0 100 100"
                                      preserveAspectRatio="none"
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: [0, 1, 0.42, 1, 0.9] }}
                                      transition={{ duration: 0.54, times: [0, 0.2, 0.35, 0.55, 1], ease: "easeOut" }}
                                      style={{
                                        filter:
                                          "drop-shadow(0 0 3px #ffffff) drop-shadow(0 0 8px rgba(220,240,255,0.92))",
                                      }}
                                      className="absolute inset-0 w-full h-full overflow-visible"
                                    >
                                      {/* Swept upper DRL eyebrows */}
                                      <path d="M12.5 53.5 L16 56.4 L28 57.5" fill="none" stroke="#fff" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                                      <path d="M84.5 53.5 L81 56.4 L69 57.5" fill="none" stroke="#fff" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                                      {/* Twin inner LED projector pods */}
                                      <rect x="14.2" y="57.8" width="4.2" height="2.4" rx="0.6" fill="#fff" />
                                      <rect x="19.6" y="58.2" width="4.2" height="2.3" rx="0.6" fill="#fff" />
                                      <rect x="73.2" y="58.2" width="4.2" height="2.3" rx="0.6" fill="#fff" />
                                      <rect x="78.6" y="57.8" width="4.2" height="2.4" rx="0.6" fill="#fff" />
                                      {/* Lower bumper LED projector fog lamps */}
                                      <circle cx="15.2" cy="79.5" r="1.5" fill="#fff" />
                                      <circle cx="82.4" cy="79.5" r="1.5" fill="#fff" />
                                    </motion.svg>
                                  )}

                                  {/* 02 · NEW CITY e:HEV: segmented full-width center grille bar + swept outer DRL blades + outer projectors */}
                                  {car.id === "new-city" && (
                                    <motion.svg
                                      viewBox="0 0 100 100"
                                      preserveAspectRatio="none"
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: [0, 1, 0.45, 1, 0.92] }}
                                      transition={{ duration: 0.56, times: [0, 0.2, 0.35, 0.55, 1], ease: "easeOut" }}
                                      style={{
                                        filter:
                                          "drop-shadow(0 0 3px #ffffff) drop-shadow(0 0 9px rgba(215,240,255,0.95))",
                                      }}
                                      className="absolute inset-0 w-full h-full overflow-visible"
                                    >
                                      {/* Center full-width grille LED bar (below H-mark, crisp gaps before outer lamps) */}
                                      <line x1="32.2" y1="66.2" x2="64.5" y2="66.2" stroke="#fff" strokeWidth="1.55" strokeLinecap="round" />
                                      {/* Swept upward outer DRL blades */}
                                      <path d="M11.6 60.4 L17.5 63.4 L28.2 65.2" fill="none" stroke="#fff" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
                                      <path d="M84.4 60.4 L78.5 63.4 L67.8 65.2" fill="none" stroke="#fff" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
                                      {/* Outer LED projector pods */}
                                      <ellipse cx="15.8" cy="62.7" rx="2.8" ry="1.8" fill="#fff" />
                                      <ellipse cx="80.2" cy="62.7" rx="2.8" ry="1.8" fill="#fff" />
                                    </motion.svg>
                                  )}

                                  {/* 03 · NEW ELEVATE: signature 3-segment grille LED bar + swept wing DRLs + twin projectors + vertical fog lamps */}
                                  {car.id === "new-elevate" && (
                                    <motion.svg
                                      viewBox="0 0 100 100"
                                      preserveAspectRatio="none"
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: [0, 1, 0.42, 1, 0.92] }}
                                      transition={{ duration: 0.56, times: [0, 0.2, 0.35, 0.55, 1], ease: "easeOut" }}
                                      style={{
                                        filter:
                                          "drop-shadow(0 0 3px #ffffff) drop-shadow(0 0 9px rgba(230,245,255,0.95))",
                                      }}
                                      className="absolute inset-0 w-full h-full overflow-visible"
                                    >
                                      {/* 3 distinct horizontal grille LED bar segments under hood lip */}
                                      <line x1="28.2" y1="46.8" x2="39.0" y2="46.8" stroke="#fff" strokeWidth="1.45" strokeLinecap="round" />
                                      <line x1="41.2" y1="46.8" x2="52.6" y2="46.8" stroke="#fff" strokeWidth="1.45" strokeLinecap="round" />
                                      <line x1="54.8" y1="46.8" x2="65.2" y2="46.8" stroke="#fff" strokeWidth="1.45" strokeLinecap="round" />
                                      {/* Left & Right swept upper DRL brows */}
                                      <path d="M8.8 44.6 L13.2 46.2 L24.6 47.0" fill="none" stroke="#fff" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
                                      <path d="M85.2 44.6 L80.8 46.2 L69.4 47.0" fill="none" stroke="#fff" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
                                      {/* Twin rectangular LED projector pods inside each headlamp */}
                                      <rect x="10.2" y="47.2" width="4.4" height="2.4" rx="0.5" fill="#fff" />
                                      <rect x="15.8" y="47.6" width="4.4" height="2.3" rx="0.5" fill="#fff" />
                                      <rect x="73.6" y="47.6" width="4.4" height="2.3" rx="0.5" fill="#fff" />
                                      <rect x="79.2" y="47.2" width="4.4" height="2.4" rx="0.5" fill="#fff" />
                                      {/* Signature vertical bumper LED projector fog lamps */}
                                      <rect x="14.9" y="71.2" width="3.2" height="4.8" rx="0.9" fill="#fff" />
                                      <rect x="75.9" y="71.2" width="3.2" height="4.8" rx="0.9" fill="#fff" />
                                    </motion.svg>
                                  )}

                                  {/* 04 · ALL NEW ZR-V e:HEV: signature bottom L-cradle DRLs + triple inline jewel LED projectors */}
                                  {car.id === "all-new-zrv" && (
                                    <motion.svg
                                      viewBox="0 0 100 100"
                                      preserveAspectRatio="none"
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: [0, 1, 0.44, 1, 0.92] }}
                                      transition={{ duration: 0.56, times: [0, 0.2, 0.35, 0.55, 1], ease: "easeOut" }}
                                      style={{
                                        filter:
                                          "drop-shadow(0 0 3px #ffffff) drop-shadow(0 0 9px rgba(196,230,255,0.95))",
                                      }}
                                      className="absolute inset-0 w-full h-full overflow-visible"
                                    >
                                      {/* Signature bottom-edge swept L-cradle DRLs */}
                                      <path d="M8.5 50.2 L14.5 53.2 L29.0 52.3" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                                      <path d="M91.5 50.2 L85.5 53.2 L71.0 52.3" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                                      {/* Triple inline jewel LED projectors tucked directly above each cradle */}
                                      <rect x="10.8" y="47.2" width="3.8" height="3.2" rx="0.6" fill="#fff" />
                                      <rect x="16.0" y="47.9" width="3.8" height="3.0" rx="0.6" fill="#fff" />
                                      <rect x="21.2" y="48.5" width="3.6" height="2.8" rx="0.6" fill="#fff" />
                                      <rect x="75.2" y="48.5" width="3.6" height="2.8" rx="0.6" fill="#fff" />
                                      <rect x="80.2" y="47.9" width="3.8" height="3.0" rx="0.6" fill="#fff" />
                                      <rect x="85.4" y="47.2" width="3.8" height="3.2" rx="0.6" fill="#fff" />
                                    </motion.svg>
                                  )}

                                  {/* Honda ALPHA Real-World Optics: full-width upper visor hairline bar + split [ / ] corner blocks + dual stacked inner LED projectors */}
                                  {car.id === "honda-alpha" && (
                                    <>
                                      {/* 1. Razor-thin full-width upper LED lightbar above the H-mark */}
                                      <motion.div
                                        initial={{ opacity: 0, scaleX: 0.35 }}
                                        animate={{ opacity: [0, 0.95, 0.65, 1, 0.9], scaleX: 1 }}
                                        transition={{ duration: 0.52, ease: "easeOut" }}
                                        style={{
                                          left: "14%",
                                          right: "22%",
                                          top: "47.0%",
                                          boxShadow: "0 0 8px rgba(235,248,255,0.95), 0 0 18px rgba(210,235,255,0.65)",
                                        }}
                                        className="absolute h-[2px] rounded-full bg-white"
                                      />

                                      {/* 2. Left & Right Split C-Clamp LED Modules (top L-block + notch + lower block + 2 stacked inner projectors) */}
                                      {(["left", "right"] as const).map((side) => {
                                        const isLeft = side === "left";
                                        return (
                                          <motion.div
                                            key={side}
                                            initial={{ opacity: 0, scale: 0.85 }}
                                            animate={{ opacity: [0, 1, 0.42, 1, 0.92], scale: 1 }}
                                            transition={{
                                              duration: 0.58,
                                              times: [0, 0.2, 0.35, 0.55, 1],
                                              ease: "easeOut",
                                            }}
                                            style={{
                                              left: isLeft ? "13.8%" : undefined,
                                              right: isLeft ? undefined : "21.9%",
                                              top: "47.5%",
                                              width: "11.0%",
                                              height: "9.4%",
                                            }}
                                            className="absolute"
                                          >
                                            {/* Ambient soft headlamp lens glow */}
                                            <span
                                              className="absolute -inset-2 rounded-lg"
                                              style={{
                                                background:
                                                  "radial-gradient(ellipse 68% 64% at 50% 50%, rgba(242,250,255,0.85) 0%, rgba(205,232,255,0.42) 45%, transparent 78%)",
                                                filter: "blur(3.5px)",
                                              }}
                                            />
                                            {/* Outer vertical UPPER LED block */}
                                            <span
                                              style={{
                                                left: isLeft ? 0 : undefined,
                                                right: isLeft ? undefined : 0,
                                                top: "2%",
                                                boxShadow: "0 0 8px #ffffff, 0 0 14px rgba(210,238,255,0.9)",
                                              }}
                                              className="absolute w-[20%] h-[42%] rounded-[1.5px] bg-white"
                                            />
                                            {/* Outer vertical LOWER LED block (distinct dark slit between upper & lower!) */}
                                            <span
                                              style={{
                                                left: isLeft ? 0 : undefined,
                                                right: isLeft ? undefined : 0,
                                                bottom: "2%",
                                                boxShadow: "0 0 8px #ffffff, 0 0 14px rgba(210,238,255,0.9)",
                                              }}
                                              className="absolute w-[20%] h-[38%] rounded-[1.5px] bg-white"
                                            />
                                            {/* Upper inner rectangular multi-LED main projector */}
                                            <span
                                              style={{
                                                left: isLeft ? "34%" : undefined,
                                                right: isLeft ? undefined : "34%",
                                                top: "14%",
                                                boxShadow: "0 0 9px #ffffff, 0 0 16px rgba(220,242,255,0.9)",
                                              }}
                                              className="absolute w-[48%] h-[28%] rounded-[1px] bg-white"
                                            />
                                            {/* Lower inner rectangular LED projector pod */}
                                            <span
                                              style={{
                                                left: isLeft ? "38%" : undefined,
                                                right: isLeft ? undefined : "38%",
                                                bottom: "15%",
                                                boxShadow: "0 0 6px rgba(235,248,255,0.9)",
                                              }}
                                              className="absolute w-[40%] h-[21%] rounded-[1px] bg-white/85"
                                            />
                                          </motion.div>
                                        );
                                      })}
                                    </>
                                  )}

                                  {/* Honda ALPHA Official Illuminated H-Mark on Front Grille */}
                                  {sig.illuminatedH && (
                                    <motion.div
                                      initial={{ opacity: 0, scale: 0.7 }}
                                      animate={{ opacity: [0, 1, 0.78, 1, 0.92], scale: 1 }}
                                      transition={{ duration: 0.62, delay: 0.06, ease: "easeOut" }}
                                      style={{
                                        left: `${sig.illuminatedH.x}%`,
                                        top: `${sig.illuminatedH.y}%`,
                                      }}
                                      className="absolute -translate-x-1/2 -translate-y-1/2"
                                    >
                                      <span
                                        className="block w-8 h-6 rounded-full"
                                        style={{
                                          background:
                                            "radial-gradient(ellipse 60% 55% at 50% 50%, rgba(255,255,255,0.98) 0%, rgba(215,240,255,0.65) 42%, transparent 80%)",
                                          filter: "blur(2.5px)",
                                        }}
                                      />
                                    </motion.div>
                                  )}

                                  {/* Twin headlight beam pool spilling onto the glossy hex floor */}
                                  <motion.div
                                    initial={{ opacity: 0, scaleY: 0.7 }}
                                    animate={{
                                      opacity: [0, 0.9, 0.3, 0.95, 0.72],
                                      scaleY: [0.7, 1.05, 0.92, 1.1, 1.02],
                                    }}
                                    transition={{
                                      duration: 0.56,
                                      times: [0, 0.2, 0.35, 0.55, 1],
                                      ease: "easeOut",
                                    }}
                                    className="absolute left-[4%] right-[4%] top-[90%] h-[62px] origin-top"
                                    style={{
                                      background: `radial-gradient(ellipse 26% 78% at 28% 12%, ${sig.tint} 0%, rgba(228,176,74,0.08) 54%, transparent 80%), radial-gradient(ellipse 26% 78% at 72% 12%, ${sig.tint} 0%, rgba(228,176,74,0.08) 54%, transparent 80%)`,
                                      filter: "blur(6px)",
                                      opacity: 0.52,
                                    }}
                                  />
                                </motion.div>
                              );
                            })()}
                        </AnimatePresence>

                        {/* Subtle grounding tire contact shadow right on the stall floor */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-[-3px] left-[10%] right-[10%] h-3.5 z-10 rounded-full"
                          style={{
                            background:
                              "radial-gradient(ellipse 72% 62% at 50% 50%, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.6) 60%, transparent 100%)",
                            filter: "blur(3px)",
                          }}
                        />
                      </motion.div>

                      {/* Glossy Mirrored Floor Reflection + Flat Perspective Bay Number */}
                      <div className="relative w-full h-[126px] lg:h-[148px]">
                        {/* Glossy Upside-Down Mirrored Car Reflection (Dead-flush at tire line!) */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 bottom-[-20%] overflow-hidden"
                          style={{
                            maskImage:
                              "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.38) 46%, transparent 90%)",
                            WebkitMaskImage:
                              "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.38) 46%, transparent 90%)",
                          }}
                        >
                          <img
                            src={displayImgUrl}
                            alt=""
                            draggable={false}
                            className="absolute top-0 left-1/2 max-w-none h-auto origin-top"
                            style={{
                              width: `${imgWidthPct}%`,
                              clipPath: clipInset,
                              opacity:
                                (stageMode === "hero" && isHovered) || (isZoomed && isActive)
                                  ? 0.72
                                  : isHeroUnfocused
                                  ? 0.22
                                  : 0.36,
                              filter: "blur(0.5px)",
                              transform: `translateX(-${displayCx}%) translateY(${reflTranslateYPct}%) scaleY(-${reflScaleY})`,
                            }}
                          />
                        </div>

                        {/* Etched Flat Perspective Bay Number (01..05) — dead-center directly beneath the front white stop line */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 top-[8%] text-center font-mono font-bold tracking-[0.26em] text-xl lg:text-2xl transition-colors duration-300 z-20 ${
                            (stageMode === "hero" && isHovered) || (isZoomed && isActive)
                              ? "text-white/85"
                              : "text-white/35"
                          }`}
                          style={{
                            transform: "perspective(220px) rotateX(58deg)",
                          }}
                        >
                          {bay.bayNumber}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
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
                className="hidden md:flex absolute left-5 top-[48%] -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-black/55 border border-white/18 backdrop-blur-md text-white/85 hover:bg-white hover:text-[#07090d] items-center justify-center transition-colors cursor-pointer"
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
                className="hidden md:flex absolute right-5 top-[48%] -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-black/55 border border-white/18 backdrop-blur-md text-white/85 hover:bg-white hover:text-[#07090d] items-center justify-center transition-colors cursor-pointer"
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
              <div className="max-w-sm text-right px-3 py-1.5 rounded-xl bg-black/45 backdrop-blur-xs">
                <p className="text-xs sm:text-[13px] text-white/80 leading-relaxed">
                  Hover any Honda to switch on its headlights & quick specs. Click a bay to jump
                  straight to its 360° turntable below.
                </p>
                <p className="text-[11px] font-mono text-white/65 mt-1">
                  Hover to light up • Click to spin 360° • Or hit 360° Studio above any car.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom-Left Floating Glass Bay Spec HUD Card (live on HOVER in hero OR locked on active bay!) */}
        <AnimatePresence mode="wait">
          {hudBay && hudCatalog && hudBayIdx !== null && (
            <motion.div
              key={`${stageMode}-${hudBay.id}`}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.26, ease: [0.22, 1, 0.36, 1] }}
              className={`hidden md:block absolute left-5 lg:left-8 bottom-[68px] z-40 w-[min(92vw,440px)] rounded-2xl border border-white/16 bg-[#07090d]/86 backdrop-blur-xl px-4 py-3.5 shadow-[0_24px_64px_rgba(0,0,0,0.8)] ${
                stageMode === "hero" ? "pointer-events-none" : "pointer-events-auto"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-white/50">
                    <span className="text-[#e4b04a] font-semibold">No. {hudBay.bayNumber}</span>
                    <span>·</span>
                    <span>{stageMode === "bay" ? "Active Bay" : "Hover Preview"}</span>
                  </div>
                  <h2 className="text-xl font-bold tracking-tight text-white truncate">
                    {hudCatalog.name}
                  </h2>
                  <p className="text-[11px] text-white/60 truncate mt-0.5">
                    {hudCatalog.tagline}
                  </p>
                </div>

                {stageMode === "bay" ? (
                  <button
                    type="button"
                    onClick={() => enterStudioWithIsolation(hudBayIdx, "threeQuarter")}
                    className="shrink-0 min-h-[36px] px-3.5 rounded-full bg-white text-[#07090d] text-xs font-semibold hover:bg-[#e4b04a] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Open 360° Studio</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="shrink-0 px-2.5 py-1 rounded-full border border-[#e4b04a]/35 bg-[#e4b04a]/10 text-[10px] font-mono text-[#e4b04a] whitespace-nowrap">
                    Click to spin 360° ↓
                  </span>
                )}
              </div>

              {/* Compact Tabular Stats Row matching Parcmoor 4-col bar */}
              <div className="grid grid-cols-4 gap-2.5 mt-2.5 pt-2.5 border-t border-white/12 tabular-nums">
                <div>
                  <div className="text-xs font-semibold text-white whitespace-nowrap">
                    {hudCatalog.startingPrice.replace("₹ ", "₹").replace("*", "")}
                  </div>
                  <div className="text-[9.5px] text-white/45">ex-showroom</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-white whitespace-nowrap">
                    {hudBay.powerStat}
                  </div>
                  <div className="text-[9.5px] text-white/45">power</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-emerald-400 whitespace-nowrap">
                    {hudBay.efficiencyStat}
                  </div>
                  <div className="text-[9.5px] text-white/45">{hudBay.efficiencyLabel}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-white truncate">
                    {hudCatalog.bodyType}
                  </div>
                  <div className="text-[9.5px] text-white/45">{hudBay.bodyLabel.split(" ")[0]}</div>
                </div>
              </div>

              {/* Compact Live Paint Swatches (interactive inside bay focus) */}
              {stageMode === "bay" && (
                <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                  {getAvailableColors(hudCatalog).map((col, cIdx) => {
                    const isSel = (selectedColorByCar[hudCatalog.id] ?? 0) === cIdx;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => setCarColor(hudCatalog.id, cIdx)}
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
                    {getActiveColor(hudCatalog)?.name}
                  </span>
                </div>
              )}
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
          SECTION 2: SCROLL-DRIVEN 360° TURNTABLE, 2-CAR COMPARATOR & OWNER BRIDGE
         ===================================================================== */}
      <LineupScrollShowcase
        bays={PARCMOOR_BAYS}
        lineup={HONDA_INDIA_LINEUP}
        activeBayIdx={activeBayIdx}
        onSelectBay={(idx) => setActiveBayIdx(idx)}
        getFrameUrl={getModelFrameUrl}
        getAvailableColors={getAvailableColors}
        getSelectedColorIdx={(carId) => selectedColorByCar[carId] ?? 0}
        onSelectColor={setCarColor}
        onOpenStudio={(bayIdx) => enterStudioWithIsolation(bayIdx, "threeQuarter")}
        onJumpToElevateJournal={onJumpToElevateJournal}
        hideRail={stageMode === "studio"}
      />

      {/* =====================================================================
          SECTION 3: HONDA ALPHA EV 360° & LFP X-RAY FLAGSHIP STAGE
         ===================================================================== */}
      <section
        id="lineup-alpha"
        className="border-t border-white/10 bg-gradient-to-b from-[#07090d] via-[#0c1119] to-[#07090d] pt-16 sm:pt-20 pb-12"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#e4b04a]">
              Chapter 04 • Electric Flagship Spotlight
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-white tracking-tight mt-1">
              Honda ALPHA Deep Dive
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-white/60 max-w-md">
            Full 360° EV stage with animated doors, power tailgate, LFP battery X-ray, and official cabin views.
          </p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <AlphaThreeShowcase />
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: FULL LINEUP COMPARISON MATRIX (Includes Amaze 2nd Gen too!)
         ===================================================================== */}
      <section id="lineup-sheet" className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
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
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: "inset(0 100% 0 0)", x: -18 }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, clipPath: "inset(0 0% 0 0)", x: 0 }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: "inset(0 0 0 100%)", x: 18 }
              }
              transition={{
                duration: shouldReduceMotion ? 0.01 : 0.72,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="overflow-hidden"
            >
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#11161f]/90">
                <table className="w-full min-w-[820px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="sticky left-0 z-10 bg-[#0d121a] p-4 text-[10px] font-mono uppercase tracking-[0.18em] text-[#e4b04a] w-40">
                        Specification
                      </th>
                      {HONDA_INDIA_LINEUP.map((car) => {
                        const activeCol = getActiveColor(car);
                        return (
                          <th key={car.id} className="p-4 align-bottom min-w-[140px]">
                            <div className="h-14 flex items-center justify-start mb-2">
                              <img
                                src={activeCol?.image ?? car.image}
                                alt={car.name}
                                loading="lazy"
                                decoding="async"
                                className="max-h-full max-w-[120px] object-contain"
                              />
                            </div>
                            <div className="text-sm font-bold text-white leading-tight">
                              {car.name}
                            </div>
                            <div className="text-[10px] font-mono text-white/45 mt-0.5 uppercase tracking-[0.12em]">
                              {car.bodyType}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-xs">
                    <tr>
                      <td className="sticky left-0 z-10 bg-[#0d121a] p-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                        Starting Price
                      </td>
                      {HONDA_INDIA_LINEUP.map((car) => (
                        <td key={car.id} className="p-4 font-mono font-semibold text-[#e4b04a]">
                          {car.startingPrice}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 bg-[#0d121a] p-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                        Powertrain
                      </td>
                      {HONDA_INDIA_LINEUP.map((car) => (
                        <td key={car.id} className="p-4 text-white/80">
                          {car.fuelTypes.join(" / ")}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 bg-[#0d121a] p-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                        Engine / Motor
                      </td>
                      {HONDA_INDIA_LINEUP.map((car) => (
                        <td key={car.id} className="p-4 text-white/70 leading-relaxed">
                          {car.engineSummary}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 bg-[#0d121a] p-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                        Transmission
                      </td>
                      {HONDA_INDIA_LINEUP.map((car) => (
                        <td key={car.id} className="p-4 text-white/70 leading-relaxed">
                          {car.transmissionSummary}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 bg-[#0d121a] p-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                        Claimed Figure
                      </td>
                      {HONDA_INDIA_LINEUP.map((car) => (
                        <td key={car.id} className="p-4 text-emerald-400 font-medium leading-relaxed">
                          {car.mileageOrRange}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 bg-[#0d121a] p-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                        Explore
                      </td>
                      {HONDA_INDIA_LINEUP.map((car) => {
                        const bayIndex = PARCMOOR_BAYS.findIndex((b) => b.catalogId === car.id);
                        return (
                          <td key={car.id} className="p-4 align-top">
                            <div className="flex flex-col items-start gap-1.5">
                              {bayIndex >= 0 ? (
                                <button
                                  type="button"
                                  onClick={() => enterStudioWithIsolation(bayIndex, "threeQuarter")}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#e4b04a] transition-colors cursor-pointer"
                                >
                                  <RotateCw className="w-3.5 h-3.5" />
                                  <span>360° Studio</span>
                                </button>
                              ) : (
                                <a
                                  href={car.virtualShowroomUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-[#e4b04a] transition-colors"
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
                                Full Specs →
                              </a>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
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
          SECTION 4: AUTHENTIC 4-STEP VANTA-STYLE HONDA STUDIO
          Colours (circle reveal) -> Trims (zoom) -> Cabin (hub iris) -> Summary (pale wipe)
         ===================================================================== */}
      <AnimatePresence>
        {stageMode === "studio" && (
          <HondaVantaStudio
            bays={PARCMOOR_BAYS}
            activeBayIdx={activeBayIdx}
            car={activeCatalog}
            availableColors={getAvailableColors(activeCatalog)}
            selectedColorIdx={selectedColorByCar[activeCatalog.id] ?? 0}
            onSelectColor={(colorIdx) => setCarColor(activeCatalog.id, colorIdx)}
            onSwitchBay={(nextIdx) => setActiveBayIdx(nextIdx)}
            onCloseToFloor={(target) => exitStudioToFloor(target)}
            onJumpToElevateJournal={onJumpToElevateJournal}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
