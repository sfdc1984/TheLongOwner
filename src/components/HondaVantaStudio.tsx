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
  /** Measured front-wheel hub coords & exact alloy rim radius (%) on the pure side profile frame */
  hub: { xPct: number; yPct: number; rWPct: number; rHPct: number; imgW: number; imgH: number };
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
    hub: { xPct: 20.31, yPct: 67.81, rWPct: 4.59, rHPct: 8.14, imgW: 980, imgH: 553 },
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
        id: "amaze-cockpit",
        code: "01",
        title: "Dual-Tone Cockpit",
        subtitle: "3rd-Gen Dashboard",
        image: "media/cabins/new-amaze/cockpit.webp",
        detailNote: "Refined beige-and-black horizontal dash with climate toggles, steering controls & Honda SENSING.",
        focusOrigin: "50% 52%",
        focusScale: 1,
      },
      {
        id: "amaze-display",
        code: "02",
        title: "8-in HD Display",
        subtitle: "Wireless CarPlay & Auto",
        image: "media/cabins/new-amaze/display.webp",
        detailNote: "Floating 20.32 cm touchscreen infotainment with crisp tactile side controls and digital readout.",
        focusOrigin: "52% 48%",
        focusScale: 1.08,
      },
      {
        id: "amaze-rear",
        code: "03",
        title: "Rear Lounge Seats",
        subtitle: "Family Touring Space",
        image: "media/cabins/new-amaze/rear-seats.webp",
        detailNote: "Perforated dual-tone rear bench with fold-down armrest, rear AC vents & 6-airbag safety structure.",
        focusOrigin: "50% 56%",
        focusScale: 1.05,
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
    hub: { xPct: 29.81, yPct: 67.65, rWPct: 2.78, rHPct: 7.41, imgW: 1080, imgH: 405 },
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
        id: "city-cockpit",
        code: "01",
        title: "Two-Tone Cockpit",
        subtitle: "Ambient Light & CarPlay",
        image: "media/cabins/new-city/cockpit.webp",
        detailNote: "2026 New City dual-tone cockpit with blue ambient strip, floating touchscreen & soft-touch dash.",
        focusOrigin: "50% 50%",
        focusScale: 1,
      },
      {
        id: "city-cluster",
        code: "02",
        title: "e:HEV Digital Cluster",
        subtitle: "253 Nm Hybrid & SENSING",
        image: "media/cabins/new-city/cluster.webp",
        detailNote: "Live EV/Hybrid power-flow readout paired with low-speed follow ACC & LKAS steering assist.",
        focusOrigin: "45% 48%",
        focusScale: 1.08,
      },
      {
        id: "city-lounge",
        code: "03",
        title: "Executive Leather Cabin",
        subtitle: "Segment Benchmark",
        image: "media/cabins/new-city/seats.webp",
        detailNote: "Perforated light leatherette seating, generous rear knee room & fold-down center armrest.",
        focusOrigin: "55% 52%",
        focusScale: 1.06,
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
    hub: { xPct: 31.57, yPct: 70.86, rWPct: 3.15, rHPct: 8.4, imgW: 1080, imgH: 405 },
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
        name: "ZX CVT",
        subtitle: "Garage Car · 25,249+ km Proven",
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
        id: "elevate-cluster",
        code: "03",
        title: "7-in TFT Cluster",
        subtitle: "Driver Controls & ADAS",
        image: "media/cabins/new-elevate/cluster.webp",
        detailNote: "Clean 17.7 cm HD multi-information display with tachometer, fuel bar & Honda SENSING readouts.",
        focusOrigin: "50% 50%",
        focusScale: 1,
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
    hub: { xPct: 32.5, yPct: 65.93, rWPct: 2.87, rHPct: 7.65, imgW: 1080, imgH: 405 },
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
        id: "zrv-cockpit",
        code: "01",
        title: "Honeycomb Black Cockpit",
        subtitle: "Global CBU Craft",
        image: "media/cabins/all-new-zrv/cockpit.webp",
        detailNote: "Full-width honeycomb vent dash, dual-zone aluminum dials, wireless charger & sporty black trim.",
        focusOrigin: "50% 48%",
        focusScale: 1,
      },
      {
        id: "zrv-console",
        code: "02",
        title: "Shift-by-Wire Console",
        subtitle: "315 Nm e:HEV Controls",
        image: "media/cabins/all-new-zrv/console.webp",
        detailNote: "High-deck perforated leather console with electronic button shifter, brake hold & drive modes.",
        focusOrigin: "54% 48%",
        focusScale: 1.08,
      },
      {
        id: "zrv-lounge",
        code: "03",
        title: "Perforated Rear Lounge",
        subtitle: "Contrast-Stitched Leather",
        image: "media/cabins/all-new-zrv/rear-lounge.webp",
        detailNote: "Rear AC vents, USB-C charging ports & plush contrast-stitched perforated leather upholstery.",
        focusOrigin: "50% 56%",
        focusScale: 1.06,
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
    hub: { xPct: 26.2, yPct: 73.33, rWPct: 4.17, rHPct: 11.11, imgW: 1080, imgH: 405 },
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
        id: "alpha-cluster",
        code: "02",
        title: "EV Digital Cluster",
        subtitle: "502 km · Charge & SENSING",
        image: "media/cabins/honda-alpha/cluster.webp",
        detailNote: "Wide driver display with live charge/power readout, LKAS assist, range & ambient violet accent.",
        focusOrigin: "50% 50%",
        focusScale: 1,
      },
      {
        id: "alpha-seats",
        code: "03",
        title: "Perforated EV Lounge",
        subtitle: "Front & Rear Comfort",
        image: "media/cabins/honda-alpha/seats.webp",
        detailNote: "Airy white perforated upholstery, rear center armrest & flush flat-floor electric cabin space.",
        focusOrigin: "54% 52%",
        focusScale: 1.04,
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
  // Mix ~14% of the paint hue into Elevate Journal obsidian #07090d so white/silver stay moody & cohesive
  const tr = Math.round(7 + r * 0.14);
  const tg = Math.round(9 + g * 0.13);
  const tb = Math.round(13 + b * 0.13);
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

  // VANTA R trailing directional arrow cursor refs (Colours step, desktop-only)
  const stageRef = useRef<HTMLDivElement>(null);
  const arrowElRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number; inside: boolean; side: -1 | 1 }>({
    x: 0,
    y: 0,
    inside: false,
    side: 1,
  });
  const arrowGhostStartRef = useRef<number | null>(null);

  // Dynamic ticker container width for exact centered gliding track + live desktop check
  const tickerViewportRef = useRef<HTMLDivElement>(null);
  const [tickerWidth, setTickerWidth] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth : 1280
  );
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Subtle VANTA R wheel landing spin & trim-swap dip refs (original caliper color preserved)
  const wheelSpinRef = useRef<HTMLDivElement>(null);
  const wheelDipRef = useRef<HTMLDivElement>(null);
  const wheelSpinTriggerRef = useRef<number>(0);
  const wheelRafRef = useRef<number>(0);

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

  // Measure ticker viewport width so the active paint glides cleanly to exact center
  useEffect(() => {
    if (step !== "colours") return;
    const el = tickerViewportRef.current;
    if (!el) return;
    const update = () => setTickerWidth(el.clientWidth || 960);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [step, availableColors.length]);

  // VANTA R trailing orange-red directional arrow cursor (desktop-only, respects reduced motion)
  useEffect(() => {
    if (shouldReduceMotion) return;
    const el = arrowElRef.current;
    if (!el) return;

    let rafId = 0;
    let cx = pointerRef.current.x;
    let cy = pointerRef.current.y;
    let rot = 0;
    let vis = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const p = pointerRef.current;
      const shouldShow = step === "colours" && !orbitMode && p.inside && window.innerWidth >= 640;

      // Smooth follow + rotation flip at midline (180° left, 0° right)
      const targetX = p.x + 16;
      const targetY = p.y + 14;
      cx += (targetX - cx) * 0.22;
      cy += (targetY - cy) * 0.22;

      const targetRot = p.side < 0 ? 180 : 0;
      rot += (targetRot - rot) * 0.18;

      vis += ((shouldShow ? 1 : 0) - vis) * 0.12;

      // Brief ghost pulse when clicking to switch paint (1 - 0.75 * sin(πt) over 550ms)
      let ghost = 1;
      if (arrowGhostStartRef.current !== null) {
        const dt = now - arrowGhostStartRef.current;
        if (dt >= 550) {
          arrowGhostStartRef.current = null;
        } else {
          const t = Math.max(0, dt / 550);
          ghost = 1 - 0.75 * Math.sin(Math.PI * t);
        }
      }

      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      el.style.opacity = (vis * ghost).toFixed(3);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [step, orbitMode, shouldReduceMotion]);

  // Subtle VANTA R circular rim-disc landing spin (original caliper color, NO red tint)
  const runWheelSpin = useCallback(
    (opts: { delay?: number; duration?: number; turns?: number; dip?: boolean } = {}) => {
      const { delay = 0, duration = 1450, turns = -152, dip = false } = opts;
      if (wheelRafRef.current) cancelAnimationFrame(wheelRafRef.current);
      const wheelEl = wheelSpinRef.current;
      const dipEl = wheelDipRef.current;
      if (!wheelEl) return;

      if (shouldReduceMotion) {
        wheelEl.style.transform = "";
        wheelEl.style.filter = "";
        if (dipEl) dipEl.style.opacity = "0";
        return;
      }

      const start = performance.now() + delay;
      const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);

      const tick = (now: number) => {
        if (now < start) {
          wheelRafRef.current = requestAnimationFrame(tick);
          return;
        }
        const t = Math.min(1, (now - start) / duration);
        const e = outCubic(t);
        const angle = turns * (1 - e); // starts turned, decelerates cleanly to 0° original pose
        const blur = (1 - e) * 2.4;
        wheelEl.style.transform = `rotate(${angle.toFixed(2)}deg)`;
        wheelEl.style.filter = `blur(${blur.toFixed(2)}px)`;

        if (dipEl && dip) {
          // Brief dark disc pulse mirroring VANTA R's .dip during swap (sin(πt) peak 0.58)
          const dipOp = t < 0.72 ? Math.sin((t / 0.72) * Math.PI) * 0.58 : 0;
          dipEl.style.opacity = dipOp.toFixed(3);
        }

        if (t < 1) {
          wheelRafRef.current = requestAnimationFrame(tick);
        } else {
          wheelEl.style.transform = "";
          wheelEl.style.filter = "";
          if (dipEl) dipEl.style.opacity = "0";
        }
      };

      wheelRafRef.current = requestAnimationFrame(tick);
    },
    [shouldReduceMotion]
  );

  // Trigger landing spin whenever entering the Trims step (starts as zoom approaches hub)
  useEffect(() => {
    if (step === "trims" && !orbitMode) {
      wheelSpinTriggerRef.current += 1;
      runWheelSpin({ delay: 460, duration: 1550, turns: -152, dip: false });
    } else if (wheelRafRef.current) {
      cancelAnimationFrame(wheelRafRef.current);
      if (wheelSpinRef.current) {
        wheelSpinRef.current.style.transform = "";
        wheelSpinRef.current.style.filter = "";
      }
      if (wheelDipRef.current) {
        wheelDipRef.current.style.opacity = "0";
      }
    }
    return () => {
      if (wheelRafRef.current) cancelAnimationFrame(wheelRafRef.current);
    };
  }, [step, orbitMode, car.id, runWheelSpin]);

  const handleSelectTrim = useCallback(
    (idx: number) => {
      if (idx === selectedTrimIdx) return;
      setSelectedTrimIdx(idx);
      if (!orbitMode) {
        runWheelSpin({ delay: 40, duration: 580, turns: -210, dip: true });
      }
    },
    [selectedTrimIdx, orbitMode, runWheelSpin]
  );

  const triggerColorChange = useCallback(
    (nextIdx: number) => {
      if (nextIdx === selectedColorIdx) return;
      arrowGhostStartRef.current = performance.now();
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

  // Keyboard navigation: Left/Right step through options and flow into the next/previous tab at boundaries
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key === "Escape") {
        onCloseToFloor("bay");
        return;
      }
      if (step === "colours") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          if (selectedColorIdx < availableColors.length - 1) {
            triggerColorChange(selectedColorIdx + 1);
          } else if (!e.repeat) {
            setSelectedTrimIdx(0);
            goToStep("trims");
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (selectedColorIdx > 0) {
            triggerColorChange(selectedColorIdx - 1);
          }
        }
      } else if (step === "trims" && meta) {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          if (selectedTrimIdx < meta.trims.length - 1) {
            handleSelectTrim(selectedTrimIdx + 1);
          } else if (!e.repeat) {
            setPrevCabinIdx(0);
            setSelectedCabinIdx(0);
            goToStep("cabin");
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (selectedTrimIdx > 0) {
            handleSelectTrim(selectedTrimIdx - 1);
          } else if (!e.repeat) {
            const lastColorIdx = Math.max(0, availableColors.length - 1);
            setPrevColorIdx(lastColorIdx);
            onSelectColor(lastColorIdx);
            goToStep("colours");
          }
        } else if (e.key === "ArrowDown") {
          handleSelectTrim(Math.min(meta.trims.length - 1, selectedTrimIdx + 1));
        } else if (e.key === "ArrowUp") {
          handleSelectTrim(Math.max(0, selectedTrimIdx - 1));
        }
      } else if (step === "cabin" && meta) {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          if (selectedCabinIdx < meta.cabinShots.length - 1) {
            triggerCabinChange(selectedCabinIdx + 1);
          } else if (!e.repeat) {
            goToStep("summary");
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (selectedCabinIdx > 0) {
            triggerCabinChange(selectedCabinIdx - 1);
          } else if (!e.repeat) {
            setSelectedTrimIdx(Math.max(0, meta.trims.length - 1));
            goToStep("trims");
          }
        } else if (e.key === "ArrowDown") {
          triggerCabinChange(Math.min(meta.cabinShots.length - 1, selectedCabinIdx + 1));
        } else if (e.key === "ArrowUp") {
          triggerCabinChange(Math.max(0, selectedCabinIdx - 1));
        }
      } else if (step === "summary") {
        if (e.key === "ArrowLeft" && !e.repeat) {
          e.preventDefault();
          const lastCabinIdx = Math.max(0, (meta?.cabinShots.length ?? 1) - 1);
          setPrevCabinIdx(lastCabinIdx);
          setSelectedCabinIdx(lastCabinIdx);
          goToStep("cabin");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    step,
    availableColors.length,
    selectedColorIdx,
    selectedTrimIdx,
    selectedCabinIdx,
    meta,
    onCloseToFloor,
    onSelectColor,
    goToStep,
    triggerColorChange,
    triggerCabinChange,
    handleSelectTrim,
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
      className="fixed inset-0 z-[60] overflow-hidden bg-[#07090d] text-[#eef2f7]"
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
        <header className="relative z-30 h-20 sm:h-24 px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-3 sm:gap-6 border-b border-white/[0.08] bg-gradient-to-b from-[#07090d] via-[#07090d]/92 to-transparent">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onCloseToFloor("hero")}
              className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-white/75 hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer"
              aria-label="Back to 5-bay showroom"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="leading-tight hidden sm:block">
              <span className="text-base lg:text-lg font-light tracking-[0.2em] uppercase text-white block">
                {car.name.replace("All New ", "").replace("New ", "")}
              </span>
              <span className="text-[10px] font-mono text-[#94a3b8] tracking-[0.12em]">
                BAY {currentBay?.bayNumber} · {car.bodyType}
              </span>
            </div>
          </div>

          {/* Sliding Pill 4-Step Tab Bar (#141820 + #f0ece9 pill) */}
          <nav
            aria-label="Studio steps"
            className="relative flex-1 max-w-[520px] h-10 sm:h-11 bg-[#141820] border border-white/[0.06] p-0 grid grid-cols-4 overflow-hidden"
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
                    active ? "text-[#07090d]" : "text-[#e2e8f0]/75 hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </nav>

          {/* Price + Next Step Gold Outline Button + Close */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:block text-right">
              <span className="text-xl lg:text-2xl font-light tracking-[-0.02em] text-white tabular-nums block leading-none">
                {(activeTrim?.price ?? car.startingPrice).replace("*", "")}
              </span>
              <span className="text-[10px] font-mono text-[#94a3b8]">ex-showroom*</span>
            </div>

            {step !== "summary" && (
              <button
                type="button"
                onClick={goNextStep}
                className="h-10 sm:h-11 px-4 sm:px-6 border border-[#e4b04a] text-[#e4b04a] hover:bg-[#e4b04a] hover:text-[#07090d] text-[11px] sm:text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
          ref={stageRef}
          onPointerDown={(e) => handleDragStart(e.clientX)}
          onPointerMove={(e) => {
            const rect = stageRef.current?.getBoundingClientRect();
            if (rect) {
              const localX = e.clientX - rect.left;
              const localY = e.clientY - rect.top;
              pointerRef.current.x = localX;
              pointerRef.current.y = localY;
              pointerRef.current.inside = true;
              pointerRef.current.side = localX < rect.width / 2 ? -1 : 1;
            }
            handleDragMove(e.clientX);
          }}
          onPointerUp={handleDragEnd}
          onPointerLeave={() => {
            pointerRef.current.inside = false;
            handleDragEnd();
          }}
          className={`relative flex-1 overflow-hidden flex flex-col justify-between ${
            orbitMode ? "cursor-grab active:cursor-grabbing select-none" : ""
          }`}
        >
          {/* VANTA R Trailing Directional Arrow Cursor (desktop-only, native cursor stays visible) */}
          {!shouldReduceMotion && (
            <div
              ref={arrowElRef}
              aria-hidden="true"
              className="hidden sm:flex pointer-events-none absolute top-0 left-0 z-50 -ml-3.5 -mt-3.5 items-center justify-center text-[#e4b04a] drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
              style={{ opacity: 0, willChange: "transform, opacity" }}
            >
              <ArrowRight className="w-7 h-7" strokeWidth={1.6} />
            </div>
          )}
          {/* Base Stage Tone (Previous Paint Layer) */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 75% 65% at 50% 48%, ${prevStageTone} 0%, #07090d 88%)`,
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
              background: `radial-gradient(ellipse 75% 65% at 50% 48%, ${stageTone} 0%, #07090d 86%)`,
            }}
          />

          {/* Subtle Studio Floor Gradient Horizon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%]"
            style={{
              background:
                "linear-gradient(180deg, rgba(7,9,13,0) 0%, rgba(7,9,13,0.58) 55%, #07090d 100%)",
            }}
          />

          {/* Side-Profile / Zoom Camera World — VANTA R exact 2.23× front-wheel zoom on desktop (rear sits behind trim cards!) */}
          <motion.div
            animate={{
              scale: step === "trims" && !orbitMode ? (isDesktop ? 2.23 : 1.75) : 1,
              x:
                step === "trims" && !orbitMode
                  ? isDesktop
                    ? car.id === "new-amaze"
                      ? "-12%"
                      : "-4.5%"
                    : "0%"
                  : "0%",
              y:
                step === "trims" && !orbitMode
                  ? isDesktop
                    ? car.id === "new-elevate"
                      ? "3%"
                      : car.id === "new-amaze"
                      ? "2%"
                      : "6%"
                    : "-4%"
                  : "0%",
            }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.95, ease: [0.76, 0, 0.24, 1] }}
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
                  className="hidden sm:block absolute left-0 inset-y-0 w-1/2 z-30 cursor-pointer focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Next exterior colour"
                  onClick={() =>
                    triggerColorChange((selectedColorIdx + 1) % availableColors.length)
                  }
                  className="hidden sm:block absolute right-0 inset-y-0 w-1/2 z-30 cursor-pointer focus:outline-none"
                />
              </>
            )}

            <div
              className="relative w-full flex items-end justify-center"
              style={{
                aspectRatio: `${meta?.hub.imgW ?? 1080} / ${meta?.hub.imgH ?? 405}`,
                maxWidth:
                  meta && meta.hub.imgW / meta.hub.imgH < 2 ? "660px" : "920px",
              }}
            >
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

              {/* Subtle VANTA R Circular Front Rim-Disc Spin Overlay (original calipers preserved, zero red tint!) */}
              {!orbitMode && step === "trims" && meta && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute z-20 rounded-full overflow-hidden"
                  style={{
                    left: `${meta.hub.xPct - meta.hub.rWPct}%`,
                    top: `${meta.hub.yPct - meta.hub.rHPct}%`,
                    width: `${meta.hub.rWPct * 2}%`,
                    height: `${meta.hub.rHPct * 2}%`,
                    maskImage: "radial-gradient(circle, #000 84%, transparent 100%)",
                    WebkitMaskImage: "radial-gradient(circle, #000 84%, transparent 100%)",
                  }}
                >
                  {/* Brief dark .dip disc pulse during trim swap */}
                  <div
                    ref={wheelDipRef}
                    className="absolute inset-0 bg-[#050404] rounded-full z-20"
                    style={{ opacity: 0, willChange: "opacity" }}
                  />
                  {/* Rotating circular rim cutout matched 1:1 to exact side-frame pixels */}
                  <div
                    ref={wheelSpinRef}
                    className="absolute inset-0 z-10"
                    style={{ transformOrigin: "50% 50%", willChange: "transform, filter" }}
                  >
                    <img
                      src={currentSideUrl}
                      alt=""
                      draggable={false}
                      className="absolute max-w-none select-none pointer-events-none"
                      style={{
                        width: `${(100 / (meta.hub.rWPct * 2)) * 100}%`,
                        height: `${(100 / (meta.hub.rHPct * 2)) * 100}%`,
                        left: `${(-(meta.hub.xPct - meta.hub.rWPct) / (meta.hub.rWPct * 2)) * 100}%`,
                        top: `${(-(meta.hub.yPct - meta.hub.rHPct) / (meta.hub.rHPct * 2)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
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
                <RotateCw className="w-3 h-3 text-[#e4b04a]" />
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
                <option key={b.catalogId} value={i} className="bg-[#0c0f15] text-white">
                  Bay {b.bayNumber} — {b.shortName}
                </option>
              ))}
            </select>
          </div>

          {/* =================================================================
              STEP 1 BOTTOM UI: VANTA R CENTERED GLIDING COLOUR TICKER
              Auto-centers active paint with distance falloff (opacity 1->0.38, scale 1->0.86)
             ================================================================= */}
          <AnimatePresence>
            {step === "colours" && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: shouldReduceMotion ? 0.01 : 0.35 }}
                className="relative z-30 pb-6 sm:pb-8 pt-2"
              >
                <div
                  ref={tickerViewportRef}
                  className="relative w-full overflow-hidden"
                  style={{
                    maskImage:
                      "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
                  }}
                >
                  {(() => {
                    const spacing = tickerWidth < 640 ? 128 : 196;
                    const trackX = tickerWidth / 2 - selectedColorIdx * spacing;
                    return (
                      <motion.div
                        animate={{ x: trackX }}
                        transition={{
                          duration: shouldReduceMotion ? 0.01 : 0.62,
                          ease: [0.6, 0, 0.2, 1],
                        }}
                        className="relative h-[88px] w-full"
                      >
                        {availableColors.map((col, idx) => {
                          const dist = Math.min(1, Math.abs(idx - selectedColorIdx));
                          const itemOpacity = 1 - dist * 0.62; // 1 -> 0.38
                          const itemScale = 1 - dist * 0.14; // 1 -> 0.86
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
                              style={{
                                left: idx * spacing,
                                width: spacing,
                                marginLeft: -spacing / 2,
                                opacity: itemOpacity,
                                transform: `scale(${itemScale})`,
                              }}
                              className="group absolute top-0 h-full flex flex-col items-center justify-center transition-[opacity,transform] duration-500 cursor-pointer"
                            >
                              <span className="text-[11px] font-light text-[#94a3b8] tabular-nums">
                                0{idx + 1}
                              </span>
                              <span
                                className={`text-sm sm:text-[17px] font-normal whitespace-nowrap mt-0.5 transition-colors ${
                                  active ? "text-white" : "text-[#94a3b8]"
                                }`}
                              >
                                {shortName}
                              </span>
                              <span
                                className={`mt-2 w-5 h-5 rounded-full border transition-transform ${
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
                                  className="hidden sm:block absolute right-0 top-1/2 -translate-y-1/2 h-11 w-px bg-[#232a36]"
                                />
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    );
                  })()}
                </div>
                <p className="text-center text-[11px] font-mono text-[#94a3b8]/80 mt-2">
                  {activeColor?.name} · Click paint or either half of stage (or ← / → keys)
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* =================================================================
              STEP 2 RIGHT UI: AUTHENTIC HONDA TRIM CARDS (#12161d -> #f0ece9)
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
                      onClick={() => handleSelectTrim(idx)}
                      className={`shrink-0 w-[265px] lg:w-full text-left px-5 py-4 lg:py-5 transition-colors duration-300 cursor-pointer border ${
                        selected
                          ? "bg-[#f0ece9] text-[#9a6d14] border-[#f0ece9]"
                          : "bg-[#12161d]/95 text-[#eef2f7] border-white/10 hover:bg-[#1b212c]"
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2.5 min-w-0">
                          <span
                            className={`text-xs font-light tabular-nums ${
                              selected ? "text-[#9a6d14]" : "text-[#94a3b8]"
                            }`}
                          >
                            {trim.code}
                          </span>
                          <span className="text-base font-medium truncate">{trim.name}</span>
                        </div>
                        <span
                          className={`text-xs font-mono shrink-0 ${
                            selected ? "text-[#1e2430]" : "text-[#e4b04a]"
                          }`}
                        >
                          {trim.price}
                        </span>
                      </div>
                      <p
                        className={`text-xs font-light mt-1 pl-6 ${
                          selected ? "text-[#575049]" : "text-[#94a3b8]"
                        }`}
                      >
                        {trim.subtitle} · {trim.efficiency}
                      </p>
                      <p
                        className={`text-[11px] leading-snug mt-2 pl-6 ${
                          selected ? "text-[#2c3340]" : "text-white/75"
                        }`}
                      >
                        {trim.highlight}
                      </p>
                    </motion.button>
                  );
                })}
                <p className="hidden lg:block text-right text-[10px] font-mono text-[#94a3b8]/75 pt-1">
                  ← / → step trims &amp; next tab · ↑ / ↓ browse
                </p>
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
                className="absolute inset-0 z-30 bg-[#07090d] flex flex-col justify-between overflow-hidden"
              >
                {/* Cabin Full-Bleed Visual (Official Honda studio cabin photos for all 5 models!) */}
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
                          ? { scale: 3 }
                          : { clipPath: "circle(0% at 50% 50%)" }
                      }
                      animate={{
                        scale: activeCabin?.focusScale ?? 1,
                        clipPath: "circle(150% at 50% 50%)",
                      }}
                      transition={{
                        duration: shouldReduceMotion ? 0.01 : cabinRevealKey === 0 ? 0.95 : 0.85,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{
                        transformOrigin:
                          cabinRevealKey === 0
                            ? `${meta.hub.xPct}% ${meta.hub.yPct}%`
                            : activeCabin?.focusOrigin ?? "50% 50%",
                      }}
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
                  <div className="relative flex-1 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,#121721_0%,#07090d_85%)] px-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-white/[0.04] text-[11px] font-mono text-[#94a3b8] mb-3">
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
                      className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#f0ece9] border border-white/20 px-4 py-2 rounded-full hover:bg-white hover:text-[#07090d] transition-colors"
                    >
                      <span>Step inside Official Honda VR Interior</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {/* Bottom Cabin / Feature Card Strip (mirrors VANTA R material cards!) */}
                <div className="relative z-40 px-4 sm:px-8 lg:px-12 pb-6 pt-3 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4 bg-gradient-to-t from-[#07090d] via-[#07090d]/90 to-transparent">
                  <div className="max-w-xs hidden lg:block">
                    <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#e4b04a]">
                      {activeCabin?.code} · {activeCabin?.subtitle}
                    </span>
                    <h3 className="text-xl font-medium text-white mt-0.5">{activeCabin?.title}</h3>
                    <p className="text-xs text-white/70 mt-1 leading-relaxed">
                      {activeCabin?.detailNote}
                    </p>
                    <p className="text-[10px] font-mono text-[#94a3b8]/75 mt-2">
                      ← / → step views &amp; next tab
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
                              ? "bg-[#f0ece9] text-[#9a6d14] border-[#f0ece9]"
                              : "bg-[#12161d]/95 text-[#eef2f7] border-white/10 hover:bg-[#1b212c]"
                          }`}
                        >
                          <div className="text-[11px] font-light opacity-70">{shot.code}</div>
                          <div className="text-sm font-medium mt-0.5">{shot.title}</div>
                          <div
                            className={`text-[11px] mt-1 line-clamp-2 ${
                              active ? "text-[#2c3340]" : "text-[#94a3b8]"
                            }`}
                          >
                            {shot.subtitle}
                          </div>
                          {/* VANTA R Split-Crop Dual Material Swatch Strip (wide + zoomed texture crop) */}
                          {shot.image && (
                            <div
                              aria-hidden="true"
                              className="mt-3 grid grid-cols-2 h-11 overflow-hidden border border-black/15"
                            >
                              <div
                                className="h-full bg-no-repeat"
                                style={{
                                  backgroundImage: `url(${shot.image})`,
                                  backgroundSize: "200%",
                                  backgroundPosition: "25% 45%",
                                }}
                              />
                              <div
                                className="h-full bg-no-repeat"
                                style={{
                                  backgroundImage: `url(${shot.image})`,
                                  backgroundSize: "320%",
                                  backgroundPosition: "68% 60%",
                                  filter: "brightness(0.78)",
                                }}
                              />
                            </div>
                          )}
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
            className="absolute inset-0 z-50 bg-[#f0ece9] text-[#1e2430] flex flex-col overflow-y-auto"
          >
            {/* Light Header */}
            <header className="sticky top-0 z-30 h-20 sm:h-24 px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-3 sm:gap-6 bg-[#f0ece9]/94 backdrop-blur-md border-b border-[#dcd5d1]">
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onCloseToFloor("hero")}
                  className="w-9 h-9 rounded-full border border-[#07090d]/20 flex items-center justify-center text-[#1e2430] hover:bg-[#07090d] hover:text-white transition-colors cursor-pointer"
                  aria-label="Back to 5-bay showroom"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="hidden sm:inline text-base lg:text-lg font-light tracking-[0.2em] uppercase text-[#07090d]">
                  {car.name.replace("All New ", "").replace("New ", "")}
                </span>
              </div>

              <nav
                aria-label="Summary studio steps"
                className="relative flex-1 max-w-[520px] h-10 sm:h-11 bg-[#e4dfdc] grid grid-cols-4 overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 left-[75%] w-1/4 bg-[#07090d]"
                />
                {STUDIO_STEPS.map((s) => {
                  const active = s.id === "summary";
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToStep(s.id)}
                      className={`relative z-10 text-[11px] font-medium tracking-wide transition-colors cursor-pointer ${
                        active ? "text-white" : "text-[#575049] hover:text-[#07090d]"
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
                  className="h-10 sm:h-11 px-4 sm:px-6 bg-[#e4b04a] text-[#07090d] text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#f0be5e] transition-colors"
                >
                  <span>Official VR</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onCloseToFloor("bay")}
                  aria-label="Close studio"
                  className="hidden lg:flex w-10 h-10 border border-[#dcd5d1] items-center justify-center text-[#1e2430] hover:bg-[#07090d] hover:text-white transition-colors cursor-pointer"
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
                  <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#07090d]">
                    {car.name}
                  </h2>
                  <p className="text-sm text-[#575049] mt-1">{car.tagline}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onCloseToFloor("hero")}
                    className="min-h-[40px] px-4 rounded-full border border-[#07090d]/20 text-xs font-medium text-[#07090d] hover:bg-[#07090d] hover:text-white transition-colors cursor-pointer"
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
                      className="min-h-[40px] px-4 rounded-full bg-[#07090d] text-white text-xs font-medium hover:bg-[#e4b04a] hover:text-[#07090d] transition-colors cursor-pointer inline-flex items-center gap-1.5"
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
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#64748b] font-medium">
                    Ex-Showroom Price
                  </span>
                  <div className="text-2xl font-medium text-[#07090d] tabular-nums">
                    {(activeTrim?.price ?? car.startingPrice).replace("*", "")}
                    <span className="text-xs font-light text-[#8a8078] ml-1">(est.*)</span>
                  </div>
                </div>

                <div className="bg-[#f6f3f1] border border-[#dcd5d1] p-5 min-h-[108px] flex flex-col justify-between">
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#64748b] font-medium">
                    Efficiency / Range
                  </span>
                  <div className="text-lg font-medium text-[#07090d]">
                    {activeTrim?.efficiency ?? car.mileageOrRange}
                  </div>
                </div>

                <div className="bg-[#f6f3f1] border border-[#dcd5d1] p-5 min-h-[108px] flex flex-col justify-between">
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#64748b] font-medium">
                    Selected Paint
                  </span>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#07090d] leading-snug">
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
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#64748b] font-medium">
                    Selected Trim
                  </span>
                  <div>
                    <div className="text-base font-medium text-[#07090d]">
                      {activeTrim?.name}
                    </div>
                    <div className="text-[11px] text-[#575049] mt-0.5">
                      {activeTrim?.powertrain}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 bg-[#f6f3f1] border border-[#dcd5d1] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-[0.14em] text-[#64748b] font-medium block">
                      Cabin &amp; Key Highlights
                    </span>
                    <div className="text-sm font-medium text-[#07090d]">
                      {activeCabin?.title ?? "Honda SENSING & Studio Cabin"}
                    </div>
                    <p className="text-xs text-[#575049] leading-relaxed max-w-md">
                      {activeTrim?.highlight ?? car.highlights[0]}
                    </p>
                  </div>
                  {activeCabin?.image && (
                    <img
                      src={activeCabin.image}
                      alt={activeCabin.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full sm:w-28 h-20 object-cover border border-[#dcd5d1] shrink-0"
                    />
                  )}
                </div>

                <p className="sm:col-span-2 text-right text-[10px] font-mono text-[#64748b] pt-1">
                  ← Back to Cabin · Esc to showroom floor
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
