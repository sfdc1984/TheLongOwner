import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  MoveHorizontal,
  Pause,
  RotateCw,
  ShieldCheck,
  X,
} from "lucide-react";
import type { HondaVehicleModel, VehicleColorOption } from "../data/hondaCatalogData";

export type StudioStep = "colours" | "trims" | "cabin" | "summary";

interface RealHondaTrim {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  price: string;
  powertrain: string;
  efficiency: string;
  highlight: string;
}

interface RealCabinShot {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  image?: string;
  detailNote: string;
  /** Optional zoom/pan origin for VANTA R dot-reveal close-up feel */
  focusOrigin?: string;
  focusScale?: number;
}

interface ModelStudioMeta {
  folder: string;
  pingPong?: boolean;
  presets: { threeQuarter: number; front: number; side: number; rear: number };
  colorSlugs: string[];
  fallbackSlug: string;
  /** Measured front-wheel hub coords (%) on the pure side profile frame for VANTA R iris reveal */
  hub: { xPct: number; yPct: number };
  /** Clean trims/grades aligned to real Honda India lineup data */
  trims: RealHondaTrim[];
  /** Real cabin shots (Elevate & ALPHA have studio interior photography; others highlight real features over 360°) */
  cabinShots: RealCabinShot[];
}

export const HONDA_STUDIO_META: Record<string, ModelStudioMeta> = {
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
    hub: { xPct: 24.9, yPct: 69.3 },
    trims: [
      {
        id: "amaze-v",
        code: "01",
        name: "V Grade",
        subtitle: "1.2L i-VTEC · 5MT / CVT",
        price: "₹ 7,65,400*",
        powertrain: "1,199 cc 4-Cyl · 90 PS / 110 Nm",
        efficiency: "18.65 km/l (MT)",
        highlight: "Chequered flag grille, LED projector headlamps & 6 airbags standard.",
      },
      {
        id: "amaze-vx",
        code: "02",
        name: "VX Grade",
        subtitle: "1.2L i-VTEC · Convenience Spec",
        price: "₹ 9,20,000*",
        powertrain: "1,199 cc 4-Cyl · 90 PS / 110 Nm",
        efficiency: "19.46 km/l (CVT)",
        highlight: "Diamond-cut alloys, wireless phone charger & LaneWatch camera.",
      },
      {
        id: "amaze-zx",
        code: "03",
        name: "ZX ADAS",
        subtitle: "1.2L i-VTEC · Honda SENSING",
        price: "₹ 10,89,900*",
        powertrain: "1,199 cc 4-Cyl · 7-Step Paddle CVT",
        efficiency: "19.46 km/l (CVT)",
        highlight: "Camera-based Honda SENSING with Adaptive Cruise Control & CMBS.",
      },
    ],
    cabinShots: [
      {
        id: "amaze-sensing",
        code: "01",
        title: "Honda SENSING",
        subtitle: "Segment-First ADAS",
        detailNote: "Adaptive Cruise Control, LKAS, CMBS & Lead Car Departure Notification.",
      },
      {
        id: "amaze-cockpit",
        code: "02",
        title: "Dual-Tone Cockpit",
        subtitle: "Refined 3rd-Gen Cabin",
        detailNote: "Floating 8-inch touchscreen with wireless Apple CarPlay & Android Auto.",
      },
      {
        id: "amaze-safety",
        code: "03",
        title: "5-Star Structure",
        subtitle: "Urban & Highway Ready",
        detailNote: "6 airbags, ESC, hill-start assist & rear AC vents for family touring.",
      },
    ],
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
    hub: { xPct: 32.5, yPct: 69.9 },
    trims: [
      {
        id: "city-sv",
        code: "01",
        name: "SV / V i-VTEC",
        subtitle: "1.5L DOHC · 6MT / CVT",
        price: "₹ 11,99,900*",
        powertrain: "1,498 cc i-VTEC · 121 PS / 145 Nm",
        efficiency: "17.77 km/l (6MT)",
        highlight: "Matrix-mesh grille, blade-eye LED headlamps & smooth 1.5L petrol icon.",
      },
      {
        id: "city-zx",
        code: "02",
        name: "ZX i-VTEC CVT",
        subtitle: "1.5L DOHC · Flagship Petrol",
        price: "₹ 16,40,000*",
        powertrain: "1,498 cc i-VTEC · 7-Step Paddle CVT",
        efficiency: "17.97 km/l (CVT)",
        highlight: "Full Honda SENSING, LaneWatch camera & plush executive rear legroom.",
      },
      {
        id: "city-ehev",
        code: "03",
        name: "City e:HEV",
        subtitle: "1.5L Atkinson · Strong Hybrid",
        price: "₹ 19,99,900*",
        powertrain: "e-CVT Hybrid · 126 PS / 253 Nm",
        efficiency: "27.26 km/l (e-CVT)",
        highlight: "Self-charging 3-mode EV / Hybrid / Engine Drive with low-speed follow ACC.",
      },
    ],
    cabinShots: [
      {
        id: "city-hybrid",
        code: "01",
        title: "e:HEV 3-Mode Drive",
        subtitle: "253 Nm Instant Pull",
        detailNote: "Switches seamlessly between pure EV, Hybrid & Engine Drive at 27.26 km/l.",
      },
      {
        id: "city-sensing",
        code: "02",
        title: "Honda SENSING",
        subtitle: "Low-Speed Follow ACC",
        detailNote: "Traffic-ready adaptive cruise, LKAS, road departure mitigation & auto high-beam.",
      },
      {
        id: "city-lounge",
        code: "03",
        title: "Executive Rear Space",
        subtitle: "Segment Benchmark",
        detailNote: "Generous knee room, 40 L tank cruising range & acoustic cabin insulation.",
      },
    ],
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
    hub: { xPct: 34.4, yPct: 72.8 },
    trims: [
      {
        id: "elevate-sv",
        code: "01",
        name: "SV / V i-VTEC",
        subtitle: "1.5L i-VTEC · 6MT",
        price: "₹ 11,80,000*",
        powertrain: "1,498 cc 4-Cyl · 121 PS / 145 Nm",
        efficiency: "15.31 km/l (MT)",
        highlight: "220 mm ground clearance, bold mesh grille & tri-bar LED lighting.",
      },
      {
        id: "elevate-vx",
        code: "02",
        name: "VX CVT",
        subtitle: "1.5L i-VTEC · Touring Balance",
        price: "₹ 14,15,000*",
        powertrain: "1,498 cc 4-Cyl · 7-Step Paddle CVT",
        efficiency: "16.61 km/l (CVT)",
        highlight: "Electric sunroof, wireless charger, roof rails & LaneWatch camera.",
      },
      {
        id: "elevate-zx",
        code: "03",
        name: "ZX CVT (Garage Car)",
        subtitle: "25,249+ km Proven NH44 Tourer",
        price: "₹ 15,21,000*",
        powertrain: "1,498 cc 4-Cyl · 7-Step Paddle CVT",
        efficiency: "16.61 km/l (20.2 real)",
        highlight: "Full Honda SENSING, tan leatherette cabin & ZX+ Black Edition option.",
      },
    ],
    cabinShots: [
      {
        id: "elevate-cockpit",
        code: "01",
        title: "Cockpit & Display",
        subtitle: "Tan / Black Dual-Tone",
        image: "media/photos/elevate-cockpit-dash.jpg",
        detailNote: "10.25-inch floating touchscreen, ambient lighting, wood-grain dash & CVT console.",
        focusOrigin: "50% 45%",
        focusScale: 1,
      },
      {
        id: "elevate-rear",
        code: "02",
        title: "Tan Rear Lounge",
        subtitle: "Long-Haul Comfort",
        image: "media/photos/elevate-tan-cabin.jpg",
        detailNote: "Plush perforated tan rear bench, fold-down armrest & deep road-trip legroom.",
        focusOrigin: "50% 56%",
        focusScale: 1.24,
      },
      {
        id: "elevate-sensing",
        code: "03",
        title: "Dash Close-Up",
        subtitle: "Driver Controls & ADAS",
        image: "media/photos/elevate-cockpit-dash.jpg",
        detailNote: "Honda SENSING steering switchgear, paddle shifters & automatic climate toggles.",
        focusOrigin: "72% 42%",
        focusScale: 1.38,
      },
    ],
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
    hub: { xPct: 35.6, yPct: 68.9 },
    trims: [
      {
        id: "zrv-ehev",
        code: "01",
        name: "Sports e:HEV CBU",
        subtitle: "2.0L DI Atkinson · Global Flagship",
        price: "₹ 49,99,900*",
        powertrain: "2.0L Strong Hybrid · 184 PS / 315 Nm",
        efficiency: "22.80 km/l (e-CVT)",
        highlight: "Vertical grille, R18 diamond-cut alloys & Linear Shift Control with metallic paddles.",
      },
      {
        id: "zrv-sport",
        code: "02",
        name: "Drive Mode Suite",
        subtitle: "ECON / NORMAL / SPORT",
        price: "₹ 49,99,900*",
        powertrain: "Direct Accelerator Hybrid e-CVT",
        efficiency: "22.80 km/l (e-CVT)",
        highlight: "Tuned multi-link rear chassis, sequential LED turn signals & quiet CBU build.",
      },
    ],
    cabinShots: [
      {
        id: "zrv-cbu",
        code: "01",
        title: "Global CBU Craft",
        subtitle: "Honeycomb Dash Design",
        detailNote: "Tactile aluminum climate dials, panoramic roof & crisp driver-focused ergonomics.",
      },
      {
        id: "zrv-hybrid",
        code: "02",
        title: "315 Nm e:HEV Thrust",
        subtitle: "Linear Shift Control",
        detailNote: "Metallic deceleration paddles simulate stepped downshifts during spirited drives.",
      },
      {
        id: "zrv-sensing",
        code: "03",
        title: "Honda SENSING",
        subtitle: "Full Flagship Suite",
        detailNote: "Adaptive Cruise Control with low-speed follow, LKAS & active driver assistance.",
      },
    ],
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
    hub: { xPct: 23.8, yPct: 77.0 },
    trims: [
      {
        id: "alpha-core",
        code: "01",
        name: "Core Grade",
        subtitle: "51.3 kWh LFP · BaaS from ₹10.89L",
        price: "₹ 18,99,000*",
        powertrain: "121 kW (165 PS) / 196 Nm FWD EV",
        efficiency: "502 km (MIDC)",
        highlight: "IP67/IPX9K liquid-cooled LFP pack, 90 kW DC fast charge & 6-level paddle regen.",
      },
      {
        id: "alpha-pro",
        code: "02",
        name: "Pro Grade",
        subtitle: "51.3 kWh LFP · Power Tailgate",
        price: "₹ 19,99,000*",
        powertrain: "121 kW (165 PS) / 196 Nm FWD EV",
        efficiency: "502 km (MIDC)",
        highlight: "Next-gen EV route planner, 18\" aero alloys & V2L external power outlet.",
      },
      {
        id: "alpha-ultra",
        code: "03",
        name: "Ultra Dual-Tone",
        subtitle: "Flagship · 9-Function SENSING",
        price: "₹ 21,29,000*",
        powertrain: "121 kW (165 PS) / 196 Nm FWD EV",
        efficiency: "502 km (MIDC)",
        highlight: "Ventilated seats, rear sunshades, gesture control & Art-Stone eco cabin.",
      },
    ],
    cabinShots: [
      {
        id: "alpha-cabin",
        code: "01",
        title: "Dual-Tone EV Cabin",
        subtitle: "Ambient Light Bar",
        image: "media/alpha/feature-interior.webp",
        detailNote: "Art-Stone eco-friendly console, floating display & bright white/obsidian lounge.",
        focusOrigin: "50% 50%",
        focusScale: 1,
      },
      {
        id: "alpha-boot",
        code: "02",
        title: "548 L Power Tailgate",
        subtitle: "Expandable to 1,220 L",
        image: "media/alpha/feature-boot.webp",
        detailNote: "Flat-loading cargo bay sized for long-haul luggage with V2L outdoor outlet.",
        focusOrigin: "50% 54%",
        focusScale: 1.04,
      },
      {
        id: "alpha-doors",
        code: "03",
        title: "Flush Aero Handles",
        subtitle: "Clean EV Surfacing",
        image: "media/alpha/feature-doors.webp",
        detailNote: "Integrated smart entry handles minimizing drag and wind noise at highway speed.",
        focusOrigin: "45% 50%",
        focusScale: 1.12,
      },
    ],
  },
};

function getFrameUrl(carId: string, colorIdx: number, frame: number): string | null {
  const meta = HONDA_STUDIO_META[carId];
  if (!meta) return null;
  const slug = meta.colorSlugs[colorIdx] ?? meta.fallbackSlug;
  const f = ((frame % 36) + 36) % 36;
  return `${meta.folder}/${slug}/${String(f).padStart(2, "0")}.webp`;
}

/** Subtle dark ambient stage tone derived from each paint swatch — exact VANTA R aesthetic! */
function getPaintStageTone(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) || 24;
  const g = parseInt(clean.slice(2, 4), 16) || 24;
  const b = parseInt(clean.slice(4, 6), 16) || 24;
  // Mix ~18% of the paint hue into deep obsidian #090808 so white/silver stay moody & rich
  const tr = Math.round(9 + r * 0.14);
  const tg = Math.round(8 + g * 0.13);
  const tb = Math.round(8 + b * 0.13);
  return `rgb(${tr}, ${tg}, ${tb})`;
}

const STUDIO_STEPS: { id: StudioStep; label: string }[] = [
  { id: "colours", label: "Colours" },
  { id: "trims", label: "Trims" },
  { id: "cabin", label: "Cabin" },
  { id: "summary", label: "Summary" },
];

interface BayOption {
  bayNumber: string;
  catalogId: string;
  shortName: string;
  powerStat: string;
  efficiencyStat: string;
}

interface HondaVantaStudioProps {
  bays: BayOption[];
  activeBayIdx: number;
  car: HondaVehicleModel;
  availableColors: VehicleColorOption[];
  selectedColorIdx: number;
  onSelectColor: (colorIdx: number) => void;
  onSwitchBay: (bayIdx: number) => void;
  onCloseToFloor: (target: "hero" | "bay") => void;
  onJumpToElevateJournal: () => void;
}

export function HondaVantaStudio({
  bays,
  activeBayIdx,
  car,
  availableColors,
  selectedColorIdx,
  onSelectColor,
  onSwitchBay,
  onCloseToFloor,
  onJumpToElevateJournal,
}: HondaVantaStudioProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const meta = HONDA_STUDIO_META[car.id];

  const [step, setStep] = useState<StudioStep>("colours");
  const [prevColorIdx, setPrevColorIdx] = useState<number>(selectedColorIdx);
  const [revealKey, setRevealKey] = useState<number>(0);

  const [selectedTrimIdx, setSelectedTrimIdx] = useState<number>(
    car.id === "new-elevate" || car.id === "new-city" ? 2 : 0
  );
  const [selectedCabinIdx, setSelectedCabinIdx] = useState<number>(0);
  const [prevCabinIdx, setPrevCabinIdx] = useState<number>(0);
  const [cabinRevealKey, setCabinRevealKey] = useState<number>(0);

  // Orbit mode inside Colours/Trims/Cabin fallback (keeps full 36-frame turntable power!)
  const [orbitMode, setOrbitMode] = useState<boolean>(false);
  const [studioFrame, setStudioFrame] = useState<number>(() => meta?.presets.side ?? 0);
  const [autoSpin, setAutoSpin] = useState<boolean>(false);

  const dragStartRef = useRef<number | null>(null);
  const preloadedRef = useRef<Set<string>>(new Set());

  const activeColor = availableColors[selectedColorIdx] ?? availableColors[0];
  const prevColor = availableColors[prevColorIdx] ?? activeColor;
  const activeTrim = meta?.trims[selectedTrimIdx] ?? meta?.trims[0];
  const activeCabin = meta?.cabinShots[selectedCabinIdx] ?? meta?.cabinShots[0];
  const prevCabin = meta?.cabinShots[prevCabinIdx] ?? activeCabin;
  const hasRealCabinPhotos = Boolean(activeCabin?.image);

  // Reset per-car trim/cabin indices when switching cars inside the studio
  useEffect(() => {
    setSelectedTrimIdx(car.id === "new-elevate" || car.id === "new-city" ? 2 : 0);
    setSelectedCabinIdx(0);
    setPrevCabinIdx(0);
    setPrevColorIdx(selectedColorIdx);
    setStudioFrame(meta?.presets.side ?? 0);
    setOrbitMode(false);
    setAutoSpin(false);
  }, [car.id]);

  // Preload side & 3/4 frames for all paints + all 36 frames of active paint
  useEffect(() => {
    if (!meta) return;
    availableColors.forEach((_, idx) => {
      [meta.presets.side, meta.presets.threeQuarter].forEach((f) => {
        const url = getFrameUrl(car.id, idx, f);
        if (url && !preloadedRef.current.has(url)) {
          preloadedRef.current.add(url);
          const img = new Image();
          img.src = url;
        }
      });
    });
    const colorKey = `${car.id}:${selectedColorIdx}:all`;
    if (!preloadedRef.current.has(colorKey)) {
      preloadedRef.current.add(colorKey);
      for (let i = 0; i < 36; i++) {
        const url = getFrameUrl(car.id, selectedColorIdx, i);
        if (url) {
          const img = new Image();
          img.src = url;
        }
      }
    }
  }, [car.id, meta, availableColors, selectedColorIdx]);

  // Preload real cabin photography for Elevate & ALPHA
  useEffect(() => {
    meta?.cabinShots.forEach((shot) => {
      if (shot.image && !preloadedRef.current.has(shot.image)) {
        preloadedRef.current.add(shot.image);
        const img = new Image();
        img.src = shot.image;
      }
    });
  }, [meta]);

  // Auto-spin turntable when user enables orbit mode
  useEffect(() => {
    if (!orbitMode || !autoSpin || shouldReduceMotion || !meta) return;
    const timer = window.setInterval(() => {
      setStudioFrame((prev) => (meta.pingPong ? (prev + 1) % 36 : (prev + 1) % 36));
    }, 95);
    return () => window.clearInterval(timer);
  }, [orbitMode, autoSpin, shouldReduceMotion, meta]);

  // Lock page scroll while studio overlay is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const triggerColorChange = useCallback(
    (nextIdx: number) => {
      if (nextIdx === selectedColorIdx) return;
      setPrevColorIdx(selectedColorIdx);
      onSelectColor(nextIdx);
      setRevealKey((k) => k + 1);
    },
    [selectedColorIdx, onSelectColor]
  );

  const triggerCabinChange = useCallback(
    (nextIdx: number) => {
      if (nextIdx === selectedCabinIdx) return;
      setPrevCabinIdx(selectedCabinIdx);
      setSelectedCabinIdx(nextIdx);
      setCabinRevealKey((k) => k + 1);
    },
    [selectedCabinIdx]
  );

  const goToStep = useCallback(
    (next: StudioStep) => {
      setStep(next);
      if (next === "colours") {
        setOrbitMode(false);
        setAutoSpin(false);
        setStudioFrame(meta?.presets.side ?? 0);
      } else if (next === "trims") {
        setOrbitMode(false);
        setAutoSpin(false);
        setStudioFrame(meta?.presets.side ?? 0);
      } else if (next === "cabin") {
        if (!hasRealCabinPhotos) {
          setOrbitMode(true);
          setStudioFrame(meta?.presets.threeQuarter ?? 0);
          setAutoSpin(!shouldReduceMotion);
        }
      }
    },
    [meta, hasRealCabinPhotos, shouldReduceMotion]
  );

  const goNextStep = useCallback(() => {
    const order: StudioStep[] = ["colours", "trims", "cabin", "summary"];
    const idx = order.indexOf(step);
    if (idx < order.length - 1) goToStep(order[idx + 1]);
  }, [step, goToStep]);

  // Keyboard navigation strictly inside the current step (VANTA R UX!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === "Escape") {
        onCloseToFloor("bay");
        return;
      }
      if (step === "colours") {
        if (e.key === "ArrowRight") {
          triggerColorChange(Math.min(availableColors.length - 1, selectedColorIdx + 1));
        } else if (e.key === "ArrowLeft") {
          triggerColorChange(Math.max(0, selectedColorIdx - 1));
        }
      } else if (step === "trims" && meta) {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          setSelectedTrimIdx((i) => Math.min(meta.trims.length - 1, i + 1));
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          setSelectedTrimIdx((i) => Math.max(0, i - 1));
        }
      } else if (step === "cabin" && meta) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          triggerCabinChange(Math.min(meta.cabinShots.length - 1, selectedCabinIdx + 1));
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          triggerCabinChange(Math.max(0, selectedCabinIdx - 1));
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    step,
    availableColors.length,
    selectedColorIdx,
    selectedCabinIdx,
    meta,
    onCloseToFloor,
    triggerColorChange,
    triggerCabinChange,
  ]);

  const handleDragStart = (clientX: number) => {
    if (!orbitMode && step !== "cabin") return;
    dragStartRef.current = clientX;
    setAutoSpin(false);
  };

  const handleDragMove = (clientX: number) => {
    if (dragStartRef.current === null || !meta) return;
    const dx = clientX - dragStartRef.current;
    if (Math.abs(dx) >= 12) {
      const delta = dx > 0 ? 1 : -1;
      setStudioFrame((f) =>
        meta.pingPong ? Math.max(0, Math.min(35, f + delta)) : (f + delta + 36) % 36
      );
      dragStartRef.current = clientX;
    }
  };

  const handleDragEnd = () => {
    dragStartRef.current = null;
  };

  const stageTone = useMemo(
    () => getPaintStageTone(activeColor?.hex ?? "#202024"),
    [activeColor?.hex]
  );
  const prevStageTone = useMemo(
    () => getPaintStageTone(prevColor?.hex ?? "#202024"),
    [prevColor?.hex]
  );

  const currentSideUrl =
    getFrameUrl(car.id, selectedColorIdx, meta?.presets.side ?? 0) ?? car.image;
  const prevSideUrl = getFrameUrl(car.id, prevColorIdx, meta?.presets.side ?? 0) ?? car.image;
  const currentOrbitUrl =
    getFrameUrl(car.id, selectedColorIdx, studioFrame) ?? currentSideUrl;
  const currentThreeQuarterUrl =
    getFrameUrl(car.id, selectedColorIdx, meta?.presets.threeQuarter ?? 0) ?? car.image;

  const activeStepIndex = STUDIO_STEPS.findIndex((s) => s.id === step);
  const currentBay = bays[activeBayIdx];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0.01 : 0.28 }}
      className="fixed inset-0 z-[60] overflow-hidden bg-[#070505] text-white"
    >
      {/* =====================================================================
          DARK SCENE (Colours -> Trims -> Cabin)
         ===================================================================== */}
      <motion.div
        animate={{
          x: step === "summary" ? (shouldReduceMotion ? 0 : "14%") : 0,
        }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 flex flex-col"
      >
        {/* Top VANTA R–style Dark Header */}
        <header className="relative z-30 h-20 sm:h-24 px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-3 sm:gap-6 border-b border-white/[0.06] bg-gradient-to-b from-[#070505] via-[#070505]/92 to-transparent">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onCloseToFloor("hero")}
              className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-white/75 hover:bg-white hover:text-[#070505] transition-colors cursor-pointer"
              aria-label="Back to 5-bay showroom"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="leading-tight hidden sm:block">
              <span className="text-base lg:text-lg font-light tracking-[0.2em] uppercase text-white block">
                {car.name.replace("All New ", "").replace("New ", "")}
              </span>
              <span className="text-[10px] font-mono text-[#a89c9c] tracking-[0.12em]">
                BAY {currentBay?.bayNumber} · {car.bodyType}
              </span>
            </div>
          </div>

          {/* Sliding Pill 4-Step Tab Bar (#2a2525 + #f0ece9 pill) */}
          <nav
            aria-label="Studio steps"
            className="relative flex-1 max-w-[520px] h-10 sm:h-11 bg-[#2a2525] p-0 grid grid-cols-4 overflow-hidden"
          >
            <motion.div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-0 w-1/4 bg-[#f0ece9]"
              animate={{ x: `${activeStepIndex * 100}%` }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.52, ease: [0.22, 1, 0.36, 1] }}
            />
            {STUDIO_STEPS.map((s) => {
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToStep(s.id)}
                  className={`relative z-10 text-[11px] font-medium tracking-wide transition-colors duration-300 cursor-pointer ${
                    active ? "text-[#1c1717]" : "text-[#e8e2e0]/75 hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </nav>

          {/* Price + Next Step Accent Outline Button + Close */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:block text-right">
              <span className="text-xl lg:text-2xl font-light tracking-[-0.02em] text-white tabular-nums block leading-none">
                {(activeTrim?.price ?? car.startingPrice).replace("*", "")}
              </span>
              <span className="text-[10px] font-mono text-[#a89c9c]">ex-showroom*</span>
            </div>

            {step !== "summary" && (
              <button
                type="button"
                onClick={goNextStep}
                className="h-10 sm:h-11 px-4 sm:px-6 border border-[#c42a2a] text-[#e04848] hover:bg-[#c42a2a] hover:text-white text-[11px] sm:text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">Next step</span>
                <span className="sm:hidden">Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onCloseToFloor("bay")}
              aria-label="Close studio"
              className="hidden lg:flex w-10 h-10 border border-white/12 items-center justify-center text-white/60 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Interactive Viewport (Circle-Reveal Paint Stage -> Trim Zoom -> Cabin Iris) */}
        <div
          onPointerDown={(e) => handleDragStart(e.clientX)}
          onPointerMove={(e) => handleDragMove(e.clientX)}
          onPointerUp={handleDragEnd}
          onPointerLeave={handleDragEnd}
          className={`relative flex-1 overflow-hidden flex flex-col justify-between ${
            orbitMode ? "cursor-grab active:cursor-grabbing select-none" : ""
          }`}
        >
          {/* Base Stage Tone (Previous Paint Layer) */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 75% 65% at 50% 48%, ${prevStageTone} 0%, #070505 88%)`,
            }}
          />

          {/* Expanding Circle-Reveal New Paint Stage Tone (VANTA R signature transition!) */}
          <motion.div
            key={`stage-${revealKey}-${selectedColorIdx}`}
            aria-hidden="true"
            initial={
              shouldReduceMotion || revealKey === 0
                ? { clipPath: "circle(150% at 50% 46%)" }
                : { clipPath: "circle(0% at 50% 46%)" }
            }
            animate={{ clipPath: "circle(150% at 50% 46%)" }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 75% 65% at 50% 48%, ${stageTone} 0%, #070505 86%)`,
            }}
          />

          {/* Subtle Studio Floor Gradient Horizon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%]"
            style={{
              background:
                "linear-gradient(180deg, rgba(7,5,5,0) 0%, rgba(7,5,5,0.58) 55%, #070505 100%)",
            }}
          />

          {/* Side-Profile / Zoom Camera World */}
          <motion.div
            animate={{
              scale: step === "trims" && !orbitMode ? 1.58 : 1,
              x: step === "trims" && !orbitMode ? "12%" : "0%",
              y: step === "trims" && !orbitMode ? "-8%" : "0%",
            }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.85, ease: [0.76, 0, 0.24, 1] }}
            style={{
              transformOrigin: `${meta?.hub.xPct ?? 32}% ${meta?.hub.yPct ?? 70}%`,
            }}
            className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-10 pt-2"
          >
            {/* Quick Stage Click Zones in Colours step (left = prev, right = next) */}
            {step === "colours" && !orbitMode && (
              <>
                <button
                  type="button"
                  aria-label="Previous exterior colour"
                  onClick={() =>
                    triggerColorChange(
                      (selectedColorIdx - 1 + availableColors.length) % availableColors.length
                    )
                  }
                  className="hidden sm:block absolute left-0 inset-y-0 w-1/2 z-30 cursor-w-resize focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Next exterior colour"
                  onClick={() =>
                    triggerColorChange((selectedColorIdx + 1) % availableColors.length)
                  }
                  className="hidden sm:block absolute right-0 inset-y-0 w-1/2 z-30 cursor-e-resize focus:outline-none"
                />
              </>
            )}

            <div className="relative w-full max-w-[920px] aspect-[16/6.6] flex items-end justify-center">
              {/* Ground Shadow beneath car */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[8%] left-[12%] right-[12%] h-7 rounded-full z-0"
                style={{
                  background:
                    "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.42) 60%, transparent 100%)",
                  filter: "blur(6px)",
                }}
              />

              {/* Previous Paint Layer (visible under expanding circle!) */}
              {!orbitMode && (
                <img
                  src={prevSideUrl}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
                  style={
                    car.id === "all-new-zrv" || car.id === "new-city"
                      ? {
                          maskImage:
                            "linear-gradient(to bottom, black 0%, black 78%, transparent 86%)",
                          WebkitMaskImage:
                            "linear-gradient(to bottom, black 0%, black 78%, transparent 86%)",
                        }
                      : undefined
                  }
                />
              )}

              {/* Active Paint Layer with VANTA R Circle-Reveal Mask */}
              {orbitMode ? (
                <img
                  src={currentOrbitUrl}
                  alt={`${car.name} in ${activeColor?.name ?? ""}`}
                  draggable={false}
                  className="relative z-10 w-full h-full object-contain select-none"
                  style={
                    car.id === "all-new-zrv" || car.id === "new-city"
                      ? {
                          maskImage:
                            "linear-gradient(to bottom, black 0%, black 78%, transparent 86%)",
                          WebkitMaskImage:
                            "linear-gradient(to bottom, black 0%, black 78%, transparent 86%)",
                        }
                      : undefined
                  }
                />
              ) : (
                <motion.img
                  key={`car-${revealKey}-${selectedColorIdx}`}
                  src={currentSideUrl}
                  alt={`${car.name} in ${activeColor?.name ?? ""}`}
                  draggable={false}
                  initial={
                    shouldReduceMotion || revealKey === 0
                      ? { clipPath: "circle(140% at 50% 50%)" }
                      : { clipPath: "circle(0% at 50% 50%)" }
                  }
                  animate={{ clipPath: "circle(140% at 50% 50%)" }}
                  transition={{
                    duration: shouldReduceMotion ? 0.01 : 0.56,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative z-10 w-full h-full object-contain select-none"
                  style={
                    car.id === "all-new-zrv" || car.id === "new-city"
                      ? {
                          maskImage:
                            "linear-gradient(to bottom, black 0%, black 78%, transparent 86%)",
                          WebkitMaskImage:
                            "linear-gradient(to bottom, black 0%, black 78%, transparent 86%)",
                        }
                      : undefined
                  }
                />
              )}
            </div>
          </motion.div>

          {/* Subtle Mode Toggle Pill (Side Profile vs Full 360° Turntable) */}
          {step !== "cabin" && (
            <div className="absolute top-4 left-4 sm:left-8 lg:left-12 z-40 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOrbitMode((v) => {
                    const next = !v;
                    setAutoSpin(next && !shouldReduceMotion);
                    if (next) setStudioFrame(meta?.presets.threeQuarter ?? 0);
                    return next;
                  });
                }}
                className="min-h-[34px] px-3 rounded-full bg-white/[0.08] border border-white/15 backdrop-blur-md text-[11px] font-medium text-white/90 hover:bg-white/15 transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <RotateCw className="w-3 h-3 text-[#e04848]" />
                <span>{orbitMode ? "Back to side view" : "Orbit 360°"}</span>
              </button>

              {orbitMode && (
                <button
                  type="button"
                  onClick={() => setAutoSpin((v) => !v)}
                  className="min-h-[34px] px-3 rounded-full bg-black/55 border border-white/15 text-[11px] font-mono text-white/80 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {autoSpin ? <Pause className="w-3 h-3" /> : <MoveHorizontal className="w-3 h-3" />}
                  <span>{autoSpin ? "Pause" : "Drag to orbit"}</span>
                </button>
              )}
            </div>
          )}

          {/* Switch Car Dropdown (subtle top-right pill inside stage) */}
          <div className="hidden sm:flex items-center absolute top-4 right-4 sm:right-8 lg:right-12 z-40 rounded-full bg-white/[0.08] border border-white/15 backdrop-blur-md px-3 py-1.5">
            <select
              aria-label="Switch Honda model"
              value={activeBayIdx}
              onChange={(e) => onSwitchBay(Number(e.target.value))}
              className="bg-transparent text-[11px] font-medium text-white leading-tight focus:outline-none cursor-pointer pr-1"
            >
              {bays.map((b, i) => (
                <option key={b.catalogId} value={i} className="bg-[#141210] text-white">
                  Bay {b.bayNumber} — {b.shortName}
                </option>
              ))}
            </select>
          </div>

          {/* =================================================================
              STEP 1 BOTTOM UI: VANTA R GLIDING COLOUR TICKER
             ================================================================= */}
          <AnimatePresence>
            {step === "colours" && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: shouldReduceMotion ? 0.01 : 0.35 }}
                className="relative z-30 pb-7 sm:pb-9 pt-2 px-4"
              >
                <div
                  className="max-w-5xl mx-auto overflow-x-auto no-scrollbar px-4"
                  style={{
                    maskImage:
                      "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
                  }}
                >
                  <div className="flex items-stretch justify-center min-w-max mx-auto gap-1 sm:gap-0">
                    {availableColors.map((col, idx) => {
                      const active = idx === selectedColorIdx;
                      const shortName = col.name
                        .replace(" with Crystal Black Pearl Roof", " (DT)")
                        .replace(" Metallic", "")
                        .replace(" Pearl", "");
                      return (
                        <button
                          key={col.name}
                          type="button"
                          onClick={() => triggerColorChange(idx)}
                          className={`group relative px-4 sm:px-6 py-2 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer ${
                            active ? "opacity-100 scale-100" : "opacity-45 hover:opacity-80 scale-95"
                          }`}
                        >
                          <span className="text-[11px] font-light text-[#a89c9c] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span
                            className={`text-sm sm:text-base font-normal whitespace-nowrap mt-0.5 ${
                              active ? "text-white" : "text-[#a89c9c]"
                            }`}
                          >
                            {shortName}
                          </span>
                          <span
                            className={`mt-2.5 w-5 h-5 rounded-full border transition-transform ${
                              active
                                ? "border-white ring-2 ring-white/35 scale-110"
                                : "border-white/25 group-hover:scale-105"
                            }`}
                            style={{
                              background: col.roofHex
                                ? `linear-gradient(135deg, ${col.roofHex} 46%, ${col.hex} 48%)`
                                : col.hex,
                            }}
                          />
                          {idx < availableColors.length - 1 && (
                            <span
                              aria-hidden="true"
                              className="hidden sm:block absolute right-0 top-1/2 -translate-y-1/2 h-11 w-px bg-[#2a2424]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="text-center text-[11px] font-mono text-[#a89c9c]/75 mt-3">
                  {activeColor?.name} · Click paint or either half of stage (or ← / → keys)
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* =================================================================
              STEP 2 RIGHT UI: AUTHENTIC HONDA TRIM CARDS (#342c2c -> #f0ece9!)
             ================================================================= */}
          <AnimatePresence>
            {step === "trims" && meta && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative lg:absolute lg:right-10 lg:top-1/2 lg:-translate-y-1/2 z-40 px-4 pb-6 lg:p-0 w-full lg:w-[370px] flex flex-row lg:flex-col gap-3 overflow-x-auto"
              >
                {meta.trims.map((trim, idx) => {
                  const selected = idx === selectedTrimIdx;
                  return (
                    <motion.button
                      key={trim.id}
                      type="button"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: shouldReduceMotion ? 0 : 0.1 + idx * 0.08,
                      }}
                      onClick={() => setSelectedTrimIdx(idx)}
                      className={`shrink-0 w-[265px] lg:w-full text-left px-5 py-4 lg:py-5 transition-colors duration-300 cursor-pointer border ${
                        selected
                          ? "bg-[#f0ece9] text-[#c42a2a] border-[#f0ece9]"
                          : "bg-[#342c2c]/95 text-white border-white/10 hover:bg-[#3f3535]"
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2.5 min-w-0">
                          <span
                            className={`text-xs font-light tabular-nums ${
                              selected ? "text-[#c42a2a]" : "text-[#a89c9c]"
                            }`}
                          >
                            {trim.code}
                          </span>
                          <span className="text-base font-medium truncate">{trim.name}</span>
                        </div>
                        <span
                          className={`text-xs font-mono shrink-0 ${
                            selected ? "text-[#342c2c]" : "text-[#e4b04a]"
                          }`}
                        >
                          {trim.price}
                        </span>
                      </div>
                      <p
                        className={`text-xs font-light mt-1 pl-6 ${
                          selected ? "text-[#6e6461]" : "text-[#a89c9c]"
                        }`}
                      >
                        {trim.subtitle} · {trim.efficiency}
                      </p>
                      <p
                        className={`text-[11px] leading-snug mt-2 pl-6 ${
                          selected ? "text-[#342c2c]" : "text-white/75"
                        }`}
                      >
                        {trim.highlight}
                      </p>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          {/* =================================================================
              STEP 3: HUB-ORIGIN IRIS REVEAL -> REAL CABIN PHOTO / 360° SENSING
             ================================================================= */}
          <AnimatePresence>
            {step === "cabin" && meta && (
              <motion.div
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : {
                        clipPath: `circle(0% at ${meta.hub.xPct}% ${meta.hub.yPct}%)`,
                      }
                }
                animate={{
                  clipPath: `circle(155% at ${meta.hub.xPct}% ${meta.hub.yPct}%)`,
                }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : {
                        clipPath: `circle(0% at ${meta.hub.xPct}% ${meta.hub.yPct}%)`,
                      }
                }
                transition={{ duration: shouldReduceMotion ? 0.01 : 0.78, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 z-30 bg-[#0b0a0a] flex flex-col justify-between overflow-hidden"
              >
                {/* Cabin Full-Bleed Visual (Real studio photo for Elevate & ALPHA; live 360° turntable for others) */}
                {hasRealCabinPhotos ? (
                  <div className="relative flex-1 overflow-hidden">
                    {prevCabin?.image && (
                      <img
                        src={prevCabin.image}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{
                          transformOrigin: prevCabin.focusOrigin ?? "50% 50%",
                          transform: `scale(${prevCabin.focusScale ?? 1})`,
                        }}
                      />
                    )}
                    <motion.img
                      key={`cabin-${cabinRevealKey}-${selectedCabinIdx}`}
                      src={activeCabin?.image}
                      alt={`${car.name} — ${activeCabin?.title}`}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : cabinRevealKey === 0
                          ? { scale: 1.5 }
                          : { clipPath: "circle(0% at 50% 50%)" }
                      }
                      animate={{
                        scale: activeCabin?.focusScale ?? 1,
                        clipPath: "circle(150% at 50% 50%)",
                      }}
                      transition={{
                        duration: shouldReduceMotion ? 0.01 : cabinRevealKey === 0 ? 1.05 : 0.8,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ transformOrigin: activeCabin?.focusOrigin ?? "50% 50%" }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(11,10,10,0.45) 0%, rgba(11,10,10,0) 30%, rgba(11,10,10,0.88) 100%)",
                      }}
                    />
                  </div>
                ) : (
                  <div className="relative flex-1 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,#1d1a19_0%,#0b0a0a_85%)] px-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-white/[0.04] text-[11px] font-mono text-[#a89c9c] mb-3">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#e4b04a]" />
                      <span>Cabin &amp; SENSING Overview · Drag to orbit 360°</span>
                    </div>
                    <img
                      src={currentOrbitUrl}
                      alt={`${car.name} 360° exterior`}
                      draggable={false}
                      className="w-full max-w-[680px] max-h-[380px] object-contain cursor-grab active:cursor-grabbing"
                      style={
                        car.id === "all-new-zrv" || car.id === "new-city"
                          ? {
                              maskImage:
                                "linear-gradient(to bottom, black 0%, black 79%, transparent 86%)",
                              WebkitMaskImage:
                                "linear-gradient(to bottom, black 0%, black 79%, transparent 86%)",
                            }
                          : undefined
                      }
                    />
                    <a
                      href={car.virtualShowroomUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#f0ece9] border border-white/20 px-4 py-2 rounded-full hover:bg-white hover:text-[#141210] transition-colors"
                    >
                      <span>Step inside Official Honda VR Interior</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {/* Bottom Cabin / Feature Card Strip (mirrors VANTA R material cards!) */}
                <div className="relative z-40 px-4 sm:px-8 lg:px-12 pb-6 pt-3 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4 bg-gradient-to-t from-[#0b0a0a] via-[#0b0a0a]/90 to-transparent">
                  <div className="max-w-xs hidden lg:block">
                    <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#c42a2a]">
                      {activeCabin?.code} · {activeCabin?.subtitle}
                    </span>
                    <h3 className="text-xl font-medium text-white mt-0.5">{activeCabin?.title}</h3>
                    <p className="text-xs text-white/70 mt-1 leading-relaxed">
                      {activeCabin?.detailNote}
                    </p>
                  </div>

                  <div className="flex gap-3 overflow-x-auto pb-1 sm:ml-auto">
                    {meta.cabinShots.map((shot, idx) => {
                      const active = idx === selectedCabinIdx;
                      return (
                        <button
                          key={shot.id}
                          type="button"
                          onClick={() => triggerCabinChange(idx)}
                          className={`shrink-0 w-[185px] sm:w-[210px] p-4 text-left transition-colors duration-300 cursor-pointer border ${
                            active
                              ? "bg-[#f0ece9] text-[#c42a2a] border-[#f0ece9]"
                              : "bg-[#342c2c]/95 text-white border-white/10 hover:bg-[#413737]"
                          }`}
                        >
                          <div className="text-[11px] font-light opacity-70">{shot.code}</div>
                          <div className="text-sm font-medium mt-0.5">{shot.title}</div>
                          <div
                            className={`text-[11px] mt-1 line-clamp-2 ${
                              active ? "text-[#342c2c]" : "text-[#a89c9c]"
                            }`}
                          >
                            {shot.subtitle}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* =====================================================================
          SECTION 4: PALE #f0ece9 SUMMARY WIPE PANEL (VANTA R Finish step!)
         ===================================================================== */}
      <AnimatePresence>
        {step === "summary" && (
          <motion.div
            initial={
              shouldReduceMotion ? { opacity: 0 } : { clipPath: "inset(0 0 0 100%)" }
            }
            animate={
              shouldReduceMotion ? { opacity: 1 } : { clipPath: "inset(0 0 0 0%)" }
            }
            exit={
              shouldReduceMotion ? { opacity: 0 } : { clipPath: "inset(0 100% 0 0)" }
            }
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-50 bg-[#f0ece9] text-[#342c2c] flex flex-col overflow-y-auto"
          >
            {/* Light VANTA R Header */}
            <header className="sticky top-0 z-30 h-20 sm:h-24 px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-3 sm:gap-6 bg-[#f0ece9]/94 backdrop-blur-md border-b border-[#dcd5d1]">
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onCloseToFloor("hero")}
                  className="w-9 h-9 rounded-full border border-[#342c2c]/20 flex items-center justify-center text-[#342c2c] hover:bg-[#121010] hover:text-white transition-colors cursor-pointer"
                  aria-label="Back to 5-bay showroom"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="hidden sm:inline text-base lg:text-lg font-light tracking-[0.2em] uppercase text-[#121010]">
                  {car.name.replace("All New ", "").replace("New ", "")}
                </span>
              </div>

              <nav
                aria-label="Summary studio steps"
                className="relative flex-1 max-w-[520px] h-10 sm:h-11 bg-[#e4dfdc] grid grid-cols-4 overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 left-[75%] w-1/4 bg-[#121010]"
                />
                {STUDIO_STEPS.map((s) => {
                  const active = s.id === "summary";
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToStep(s.id)}
                      className={`relative z-10 text-[11px] font-medium tracking-wide transition-colors cursor-pointer ${
                        active ? "text-white" : "text-[#6e6461] hover:text-[#121010]"
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </nav>

              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={car.virtualShowroomUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="h-10 sm:h-11 px-4 sm:px-6 bg-[#c42a2a] text-white text-[11px] sm:text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#a62222] transition-colors"
                >
                  <span>Official VR</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onCloseToFloor("bay")}
                  aria-label="Close studio"
                  className="hidden lg:flex w-10 h-10 border border-[#dcd5d1] items-center justify-center text-[#342c2c] hover:bg-[#121010] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Summary Body: Sliding 3/4 Cutout Left + 2-Col Spec Cards Right */}
            <div className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -72 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: shouldReduceMotion ? 0.01 : 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6 flex flex-col items-center justify-center"
              >
                <div className="relative w-full max-w-[600px] flex flex-col items-center">
                  <img
                    src={currentThreeQuarterUrl}
                    alt={`${car.name} in ${activeColor?.name ?? ""}`}
                    draggable={false}
                    className="relative z-10 w-full max-h-[340px] object-contain"
                    style={
                      car.id === "all-new-zrv" || car.id === "new-city"
                        ? {
                            maskImage:
                              "linear-gradient(to bottom, black 0%, black 79%, transparent 87%)",
                            WebkitMaskImage:
                              "linear-gradient(to bottom, black 0%, black 79%, transparent 87%)",
                          }
                        : undefined
                    }
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none w-[72%] h-6 -mt-5 rounded-full"
                    style={{
                      background:
                        "radial-gradient(ellipse 68% 55% at 50% 50%, rgba(20,18,16,0.22) 0%, transparent 78%)",
                    }}
                  />
                </div>

                <div className="mt-6 text-center">
                  <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#121010]">
                    {car.name}
                  </h2>
                  <p className="text-sm text-[#6e6461] mt-1">{car.tagline}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onCloseToFloor("hero")}
                    className="min-h-[40px] px-4 rounded-full border border-[#342c2c]/20 text-xs font-medium text-[#121010] hover:bg-[#121010] hover:text-white transition-colors cursor-pointer"
                  >
                    Back to all 5 bays
                  </button>
                  {car.id === "new-elevate" && (
                    <button
                      type="button"
                      onClick={() => {
                        onCloseToFloor("hero");
                        onJumpToElevateJournal();
                      }}
                      className="min-h-[40px] px-4 rounded-full bg-[#121010] text-white text-xs font-medium hover:bg-[#c42a2a] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Open 25,249+ km Journal</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </motion.div>

              {/* Right 2-Col Pale Spec Grid (#f6f3f1 cards, #dcd5d1 border — exact VANTA R!) */}
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#f6f3f1] border border-[#dcd5d1] p-5 min-h-[108px] flex flex-col justify-between">
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#8c827f] font-medium">
                    Ex-Showroom Price
                  </span>
                  <div className="text-2xl font-medium text-[#121010] tabular-nums">
                    {(activeTrim?.price ?? car.startingPrice).replace("*", "")}
                    <span className="text-xs font-light text-[#a89e9b] ml-1">(est.*)</span>
                  </div>
                </div>

                <div className="bg-[#f6f3f1] border border-[#dcd5d1] p-5 min-h-[108px] flex flex-col justify-between">
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#8c827f] font-medium">
                    Efficiency / Range
                  </span>
                  <div className="text-lg font-medium text-[#121010]">
                    {activeTrim?.efficiency ?? car.mileageOrRange}
                  </div>
                </div>

                <div className="bg-[#f6f3f1] border border-[#dcd5d1] p-5 min-h-[108px] flex flex-col justify-between">
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#8c827f] font-medium">
                    Selected Paint
                  </span>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#121010] leading-snug">
                      {activeColor?.name}
                    </span>
                    <span
                      className="w-6 h-6 rounded-full border border-black/15 shrink-0"
                      style={{
                        background: activeColor?.roofHex
                          ? `linear-gradient(135deg, ${activeColor.roofHex} 45%, ${activeColor.hex} 48%)`
                          : activeColor?.hex,
                      }}
                    />
                  </div>
                </div>

                <div className="bg-[#f6f3f1] border border-[#dcd5d1] p-5 min-h-[108px] flex flex-col justify-between">
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#8c827f] font-medium">
                    Selected Trim
                  </span>
                  <div>
                    <div className="text-base font-medium text-[#121010]">
                      {activeTrim?.name}
                    </div>
                    <div className="text-[11px] text-[#6e6461] mt-0.5">
                      {activeTrim?.powertrain}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 bg-[#f6f3f1] border border-[#dcd5d1] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-[0.14em] text-[#8c827f] font-medium block">
                      Cabin &amp; Key Highlights
                    </span>
                    <div className="text-sm font-medium text-[#121010]">
                      {activeCabin?.title ?? "Honda SENSING & Studio Cabin"}
                    </div>
                    <p className="text-xs text-[#6e6461] leading-relaxed max-w-md">
                      {activeTrim?.highlight ?? car.highlights[0]}
                    </p>
                  </div>
                  {activeCabin?.image && (
                    <img
                      src={activeCabin.image}
                      alt={activeCabin.title}
                      className="w-full sm:w-28 h-20 object-cover border border-[#dcd5d1] shrink-0"
                    />
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
