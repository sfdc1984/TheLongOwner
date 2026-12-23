import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from "framer-motion";
import * as THREE from "three";
import {
  Zap,
  BatteryCharging,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  Check,
  Play,
  Pause,
  RotateCw,
  Sun,
  Moon,
  Layers,
  Cpu,
  Droplets,
  ChevronDown,
  X,
  Lightbulb,
  DoorOpen,
  PackageOpen,
  ArrowLeft,
} from "lucide-react";
import {
  HONDA_INDIA_LINEUP,
  ALPHA_PRICING_GRADES,
  ALPHA_TECH_SPEC_TABS,
} from "../data/hondaCatalogData";

type AlphaPresetId =
  | "hero-34"
  | "front-visor"
  | "side-profile"
  | "rear-boot"
  | "rear-34";

interface ViewPreset {
  id: AlphaPresetId;
  label: string;
  frame: number;
  caption: string;
}

const VIEW_PRESETS: ViewPreset[] = [
  {
    id: "hero-34",
    label: "Hero 3/4 Stance",
    frame: 0,
    caption: "Distinct by Instinct EV silhouette with illuminated H badge & R18 aero blades",
  },
  {
    id: "front-visor",
    label: "Front & Light Bar",
    frame: 33,
    caption: "Full-width gloss-black visor grille with U-pixel LED DRLs & light bar",
  },
  {
    id: "side-profile",
    label: "Side (4,359 mm)",
    frame: 5,
    caption: "4,359 mm length • 2,660 mm flat-floor wheelbase • flush door handles",
  },
  {
    id: "rear-boot",
    label: "548L Boot & Rear",
    frame: 15,
    caption: "548 L boot (expandable to 1,220 L) framed by wrap-around crimson LED halo",
  },
  {
    id: "rear-34",
    label: "Rear 3/4 Stance",
    frame: 18,
    caption: "Sculpted rear fenders with ventilated C-pillar sail & roof spoiler",
  },
];

const VEYRA_LEFT_CARDS = [
  {
    icon: Layers,
    title: "51.3 kWh LFP Cell-to-Pack",
    desc: "Module-free floor integration packs prismatic LFP cells cleanly for 502 km range, tropical heat stability, and frequent 100% charging.",
  },
  {
    icon: Cpu,
    title: "Compact 3-in-1 e-Axle",
    desc: "121 kW [165 PS] motor, 196 Nm inverter, and reducer integrated up front — opening flat cabin legroom and 548 L (1,220 L folded) cargo volume.",
  },
  {
    icon: Droplets,
    title: "IP67 + IPX9K Monsoon Armour",
    desc: "Dust-tight submersion protection and high-pressure hot-jet sealing wrapped in multi-path G-CON safety rails and active liquid cooling.",
  },
];

const VEYRA_RIGHT_CARDS = [
  {
    icon: BatteryCharging,
    title: "32-Minute 90 kW Charge",
    desc: "Active thermal BMS replenishes 15% to 80% via CCS2 DC in ~32 min, paired with 5-hr (11 kW) and 7-hr (7.4 kW) AC home wall-box options.",
  },
  {
    icon: Zap,
    title: "LFP vs. Honda Supercapacitors",
    desc: "Honda pioneered ultracapacitors on the FCX and uses 4.5s supercapacitors in IndyCar & CR-V Hybrid Racer — choosing Li-ion IPU for City e:HEV and LFP CTP for ALPHA’s 502 km range.",
  },
  {
    icon: ShieldCheck,
    title: "9-Layer Honda SENSING",
    desc: "Traffic Jam Assist, Blind Spot Monitor, Cross Traffic Alert, Low-Speed Follow ACC, and CMBS active safety standard in Ultra trim.",
  },
];

function LfpBatteryOverlay({
  frameIndex,
  active,
  isLightStage,
  reducedMotion,
}: {
  frameIndex: number;
  active: boolean;
  isLightStage: boolean;
  reducedMotion: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const yawGoalRef = useRef(0);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;
  const pulseMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const hvMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useEffect(() => {
    yawGoalRef.current = -((frameIndex - 33) * Math.PI) / 18;
  }, [frameIndex]);

  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 270;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(24, width / height, 0.1, 60);
    camera.position.set(0, 1.24, 4.72);
    camera.lookAt(0, 0.73, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.3));
    const topLight = new THREE.DirectionalLight(0xe0f2fe, 2.4);
    topLight.position.set(3, 8, 5);
    scene.add(topLight);

    const underGlow = new THREE.PointLight(0x0ea5e9, 4.5, 10);
    underGlow.position.set(0, 0.7, 0.4);
    scene.add(underGlow);

    const rig = new THREE.Group();
    scene.add(rig);

    const trayMat = new THREE.MeshStandardMaterial({
      color: isLightStage ? 0x334155 : 0x64748b,
      metalness: 0.8,
      roughness: 0.28,
    });
    const baseTray = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.12, 2.12), trayMat);
    baseTray.position.set(0, 0.24, -0.02);
    rig.add(baseTray);

    const railMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.95,
      metalness: 0.65,
      roughness: 0.25,
    });
    [-0.81, 0.81].forEach((rx) => {
      const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 2.2), railMat);
      sideRail.position.set(rx, 0.24, -0.02);
      rig.add(sideRail);
    });

    const cellMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.55,
      metalness: 0.35,
      roughness: 0.2,
    });
    pulseMatRef.current = cellMat;

    for (let i = -4; i <= 4; i++) {
      const cell = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.055, 0.16), cellMat);
      cell.position.set(0, 0.315, i * 0.215 - 0.02);
      rig.add(cell);
    }

    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.8,
      roughness: 0.2,
    });
    const centerSpine = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.035, 0.08), spineMat);
    centerSpine.position.set(0, 0.35, 0.02);
    rig.add(centerSpine);

    const motorMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.22,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5,
    });
    const eAxle = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.26, 0.44), motorMat);
    eAxle.position.set(0, 0.38, 1.33);
    rig.add(eAxle);

    const hvMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.25,
      roughness: 0.3,
    });
    hvMatRef.current = hvMat;

    [-0.16, 0.16].forEach((hx) => {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 12), hvMat);
      cable.rotation.x = Math.PI / 2;
      cable.position.set(hx, 0.32, 1.12);
      rig.add(cable);
    });

    const ccsLine = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 12), hvMat);
    ccsLine.rotation.z = Math.PI / 2;
    ccsLine.position.set(-0.44, 0.44, 1.36);
    rig.add(ccsLine);

    const axleMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.75,
      roughness: 0.3,
    });
    const rotorMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.55,
    });

    [1.33, -1.33].forEach((az) => {
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.55, 16), axleMat);
      axle.rotation.z = Math.PI / 2;
      axle.position.set(0, 0.35, az);
      rig.add(axle);

      [-0.775, 0.775].forEach((wx) => {
        const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 20), rotorMat);
        rotor.rotation.z = Math.PI / 2;
        rotor.position.set(wx, 0.35, az);
        rig.add(rotor);
      });
    });

    let currentYaw = yawGoalRef.current;
    let rafId = 0;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      const t = clock.getElapsedTime();
      const delta = Math.atan2(
        Math.sin(yawGoalRef.current - currentYaw),
        Math.cos(yawGoalRef.current - currentYaw)
      );
      currentYaw += reducedRef.current ? delta : delta * 0.32;
      rig.rotation.y = currentYaw;

      if (pulseMatRef.current) {
        pulseMatRef.current.emissiveIntensity = reducedRef.current ? 1.35 : 1.15 + Math.sin(t * 3.0) * 0.4;
      }
      if (hvMatRef.current) {
        hvMatRef.current.emissiveIntensity = reducedRef.current ? 1.2 : 1.0 + Math.cos(t * 4.2) * 0.45;
      }
      renderer.render(scene, camera);
    };
    renderLoop();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 270;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [active, isLightStage]);

  if (!active) return null;

  return (
    <motion.div
      ref={containerRef}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 z-10 pointer-events-none"
      aria-hidden="true"
    />
  );
}

type HotspotId = "optics" | "battery" | "doors" | "boot";

interface StageHotspotDef {
  id: HotspotId;
  num: string;
  label: string;
  metric: string;
  detail: string;
  cta: string;
}

const STAGE_HOTSPOTS: StageHotspotDef[] = [
  {
    id: "optics",
    num: "01",
    label: "U-Pixel LED Visor Optics",
    metric: "Illuminated H + DRL Brow",
    detail: "Full-width gloss-black visor signature with sequential U-pixel LED lamps and illuminated H emblem.",
    cta: "Toggle Headlights",
  },
  {
    id: "battery",
    num: "02",
    label: "51.3 kWh LFP Floor Pack",
    metric: "502 km MIDC • CTP",
    detail: "Module-free prismatic LFP floor structure integrates tightly along the lower sill rails.",
    cta: "Toggle LFP X-Ray",
  },
  {
    id: "doors",
    num: "03",
    label: "Flush Door & Cockpit",
    metric: "70° Access • Flat Floor",
    detail: "Opens the flush door handle and zooms straight into the dual-screen cockpit with ambient lighting.",
    cta: "Enter Cockpit →",
  },
  {
    id: "boot",
    num: "04",
    label: "548L Power Tailgate",
    metric: "548 L → 1,220 L Folded",
    detail: "Wide-aperture powered hatch framing deep 548 L cargo capacity and exterior V2L power.",
    cta: "Toggle 548L Boot",
  },
];

type HotspotAnchor = { x: number; y: number };

const HOTSPOT_KEYFRAMES: Record<HotspotId, Array<{ f: number; x: number; y: number }>> = {
  optics: [
    { f: 0, x: 25, y: 48 },
    { f: 2, x: 17, y: 47 },
    { f: 5, x: 12, y: 45 },
    { f: 8, x: 85, y: 35 },
    { f: 12, x: 72, y: 39 },
    { f: 15, x: 48.3, y: 39 },
    { f: 18, x: 28, y: 39 },
    { f: 21, x: 14, y: 34 },
    { f: 25, x: 87, y: 45 },
    { f: 28, x: 82, y: 47 },
    { f: 30, x: 69, y: 48 },
    { f: 33, x: 48, y: 48 },
  ],
  battery: [
    { f: 0, x: 64, y: 71 },
    { f: 2, x: 61, y: 70 },
    { f: 5, x: 52, y: 70 },
    { f: 8, x: 40, y: 71 },
    { f: 12, x: 40, y: 69 },
    { f: 15, x: 48.3, y: 73 },
    { f: 18, x: 60, y: 68 },
    { f: 21, x: 62, y: 70 },
    { f: 25, x: 47, y: 70 },
    { f: 28, x: 40, y: 71 },
    { f: 30, x: 36, y: 70 },
    { f: 33, x: 48, y: 76 },
  ],
  doors: [
    { f: 0, x: 64, y: 44 },
    { f: 2, x: 62, y: 44 },
    { f: 5, x: 51, y: 44 },
    { f: 8, x: 47, y: 45 },
    { f: 12, x: 36, y: 45 },
    { f: 18, x: 60, y: 41 },
    { f: 21, x: 54, y: 44 },
    { f: 25, x: 49, y: 41 },
    { f: 28, x: 38, y: 44 },
    { f: 30, x: 33, y: 47 },
  ],
  boot: [
    { f: 5, x: 88, y: 33 },
    { f: 8, x: 87, y: 42 },
    { f: 12, x: 71, y: 49 },
    { f: 15, x: 48.3, y: 49 },
    { f: 18, x: 29, y: 49 },
    { f: 21, x: 14, y: 46 },
    { f: 25, x: 12, y: 33 },
  ],
};

function interpolateHotspot(
  keys: Array<{ f: number; x: number; y: number }>,
  frameIndex: number,
  wrapCircle = true
): HotspotAnchor {
  const f = ((frameIndex % 36) + 36) % 36;
  // Exact hit
  const exact = keys.find((k) => k.f === f);
  if (exact) return { x: exact.x, y: exact.y };

  // Find bounding keyframes
  let prev = keys[keys.length - 1];
  let next = keys[0];
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].f > f) {
      next = keys[i];
      prev = keys[(i - 1 + keys.length) % keys.length];
      break;
    }
  }
  if (!wrapCircle) {
    if (f < keys[0].f) return { x: keys[0].x, y: keys[0].y };
    if (f > keys[keys.length - 1].f) {
      const last = keys[keys.length - 1];
      return { x: last.x, y: last.y };
    }
  }
  const span = (next.f - prev.f + 36) % 36 || 1;
  const dist = (f - prev.f + 36) % 36;
  // Avoid sliding across the car between opposite front/rear optics swaps (f=5->8, f=21->25)
  if (Math.abs(next.x - prev.x) > 45) {
    return dist <= span / 2 ? { x: prev.x, y: prev.y } : { x: next.x, y: next.y };
  }
  const t = Math.max(0, Math.min(1, dist / span));
  return {
    x: prev.x + (next.x - prev.x) * t,
    y: prev.y + (next.y - prev.y) * t,
  };
}

function isHotspotVisible(id: HotspotId, frameIndex: number): boolean {
  const f = ((frameIndex % 36) + 36) % 36;
  if (id === "optics") return true;
  if (id === "battery") return true;
  if (id === "doors") {
    // Hide when straight-on rear (14..16) or straight-on front (32..35)
    return !(f >= 14 && f <= 16) && !(f >= 32 && f <= 35);
  }
  // Rear tailgate only visible from side through rear views (5..25)
  return f >= 5 && f <= 25;
}

function getHotspotCoordinates(frameIndex: number): Record<HotspotId, HotspotAnchor> {
  return {
    optics: interpolateHotspot(HOTSPOT_KEYFRAMES.optics, frameIndex, true),
    battery: interpolateHotspot(HOTSPOT_KEYFRAMES.battery, frameIndex, true),
    doors: interpolateHotspot(HOTSPOT_KEYFRAMES.doors, frameIndex, true),
    boot: interpolateHotspot(HOTSPOT_KEYFRAMES.boot, frameIndex, false),
  };
}

export function AlphaThreeShowcase() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const alphaModel = HONDA_INDIA_LINEUP[0];
  const [selectedColorIdx, setSelectedColorIdx] = useState(4); // Radiant Red Metallic
  const [selectedGradeIdx, setSelectedGradeIdx] = useState(2);
  const [baasMode, setBaasMode] = useState(false);
  const [studioTheme, setStudioTheme] = useState<"parcmoor" | "midnight">("parcmoor");

  // 360 turntable state
  const [frameIndex, setFrameIndex] = useState(0);
  const [isAutoSpinning, setIsAutoSpinning] = useState(true);
  const [activePresetId, setActivePresetId] = useState<AlphaPresetId>("hero-34");
  const [displayedFrameSrc, setDisplayedFrameSrc] = useState(
    "media/alpha360/radiant-red-metallic/00.webp"
  );
  const [activeHotspotId, setActiveHotspotId] = useState<HotspotId | null>(null);
  const [stageTilt, setStageTilt] = useState({ x: 0, y: 0 });

  // Interactive Showroom Feature Controls (Headlights, Doors & Cabin, 548L Boot, LFP X-Ray)
  const [lightsOn, setLightsOn] = useState(false);
  const [activeMotionFeature, setActiveMotionFeature] = useState<"none" | "doors" | "boot">("none");
  const [stageCutaway, setStageCutaway] = useState<"none" | "interior" | "boot" | "optics">("none");
  const [tailgateOpen, setTailgateOpen] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [cabinView, setCabinView] = useState<"cockpit" | "driver" | "passenger" | "seats" | "all-open">("cockpit");
  const [lfpXrayOpen, setLfpXrayOpen] = useState(false);

  const ALPHA_CABIN_VIEWS: Array<{
    id: "cockpit" | "driver" | "passenger" | "seats" | "all-open";
    label: string;
    src: string;
    source: string;
    caption: string;
    alt: string;
    isVirtualShowroomRed?: boolean;
  }> = [
    {
      id: "cockpit",
      label: "Cockpit",
      src: "media/alpha/feature-interior.webp",
      source: "Official Honda ALPHA Interior",
      caption: "Dual-Screen Cockpit • Multi-Color Ambient Illumination • Flat Floor",
      alt: "Honda ALPHA Interior Cockpit & Purple Ambient Lighting",
    },
    {
      id: "driver",
      label: "Driver Side",
      src: "media/alpha/cabin-doors-right.webp",
      source: "Honda ALPHA Virtual Showroom • Radiant Red",
      caption: "RHD Open Doors • Digital Cluster • Ambient Violet Footwell & Pedals",
      alt: "Honda ALPHA Driver-Side Open Doors Showing Steering Wheel, Cluster & Lit Pedals",
      isVirtualShowroomRed: true,
    },
    {
      id: "passenger",
      label: "Passenger Side",
      src: "media/alpha/cabin-doors-left.webp",
      source: "Honda ALPHA Virtual Showroom • Radiant Red",
      caption: "Two-Tone Ivory Dash • Floating Touchscreen • Rear AC Vents",
      alt: "Honda ALPHA Passenger-Side Open Doors Showing Two-Tone Dash & Ivory Seats",
      isVirtualShowroomRed: true,
    },
    {
      id: "seats",
      label: "Seats",
      src: "media/cabins/honda-alpha/seats.webp",
      source: "Official Honda ALPHA Cabin",
      caption: "Perforated Ivory Leather • Sculpted Headrests • Rear Center Armrest",
      alt: "Honda ALPHA Perforated Ivory Leather Front & Rear Lounge Seats",
    },
    {
      id: "all-open",
      label: "All Open",
      src: "media/alpha/cabin-all-open.webp",
      source: "Honda ALPHA Virtual Showroom • Radiant Red",
      caption: "All 4 Doors & Power Tailgate Open • Rear-3/4 Studio View",
      alt: "Honda ALPHA With All Doors and Power Tailgate Open",
      isVirtualShowroomRed: true,
    },
  ];
  const activeCabinView =
    ALPHA_CABIN_VIEWS.find((v) => v.id === cabinView) ?? ALPHA_CABIN_VIEWS[0];
  const [shellOpacity, setShellOpacity] = useState(36);
  const pendingTailgateOpenRef = useRef(false);
  const tailgateTimerRef = useRef<number | null>(null);
  const pendingCabinOpenRef = useRef(false);
  const cabinTimerRef = useRef<number | null>(null);

  // Full Spec Drawer (kept neatly tucked behind 1 click to prevent page clutter)
  const [specsExpanded, setSpecsExpanded] = useState(false);
  const [activeSpecTab, setActiveSpecTab] = useState(ALPHA_TECH_SPEC_TABS[0].key);

  const dragRef = useRef<{ active: boolean; startX: number; accum: number }>({
    active: false,
    startX: 0,
    accum: 0,
  });
  const tweenTimerRef = useRef<number | null>(null);
  const archSectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: archScrollProgress } = useScroll({
    target: archSectionRef,
    offset: ["start end", "end start"],
  });
  const archParallaxY = useTransform(archScrollProgress, [0, 1], [18, -18]);

  const activeColor = alphaModel.colors[selectedColorIdx] ?? alphaModel.colors[0];
  const activeSlug = activeColor.slug ?? "moonlit-white-black-roof";
  const activeGrade = ALPHA_PRICING_GRADES[selectedGradeIdx] ?? ALPHA_PRICING_GRADES[2];
  const currentPreset = VIEW_PRESETS.find((p) => p.id === activePresetId) ?? VIEW_PRESETS[0];
  const isLightStage = studioTheme === "parcmoor";

  // Preload all 36 frames of selected paint
  useEffect(() => {
    for (let i = 0; i < 36; i++) {
      const img = new Image();
      img.src = `media/alpha360/${activeSlug}/${String(i).padStart(2, "0")}.webp`;
    }
  }, [activeSlug]);

  // Freeze current visible frame until replacement frame is loaded & decoded (zero flash/blank state)
  const targetFrameSrc = `media/alpha360/${activeSlug}/${String(frameIndex).padStart(2, "0")}.webp`;
  useEffect(() => {
    let cancelled = false;
    const loader = new Image();
    loader.src = targetFrameSrc;
    if (loader.complete && loader.naturalWidth > 0) {
      setDisplayedFrameSrc(targetFrameSrc);
      return;
    }
    const commit = () => {
      if (!cancelled) setDisplayedFrameSrc(targetFrameSrc);
    };
    loader.onload = () => {
      if (typeof loader.decode === "function") {
        loader.decode().then(commit).catch(commit);
      } else {
        commit();
      }
    };
    loader.onerror = commit;
    return () => {
      cancelled = true;
    };
  }, [targetFrameSrc]);

  // Respect prefers-reduced-motion for default spin cadence
  useEffect(() => {
    if (shouldReduceMotion) {
      setIsAutoSpinning(false);
    }
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (!isAutoSpinning || shouldReduceMotion) return;
    const id = window.setInterval(() => {
      if (!dragRef.current.active) {
        setFrameIndex((prev) => (prev + 1) % 36);
      }
    }, 150);
    return () => window.clearInterval(id);
  }, [isAutoSpinning, shouldReduceMotion]);

  // Escape-to-close support for spec modal, cutaway view, and open hotspots
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (specsExpanded) {
        setSpecsExpanded(false);
      } else if (stageCutaway !== "none") {
        setStageCutaway("none");
      } else if (activeHotspotId) {
        setActiveHotspotId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [specsExpanded, stageCutaway, activeHotspotId]);

  const clearPendingDoorAndBoot = () => {
    pendingTailgateOpenRef.current = false;
    pendingCabinOpenRef.current = false;
    if (tailgateTimerRef.current) {
      window.clearTimeout(tailgateTimerRef.current);
      tailgateTimerRef.current = null;
    }
    if (cabinTimerRef.current) {
      window.clearTimeout(cabinTimerRef.current);
      cabinTimerRef.current = null;
    }
  };

  const selectPreset = (
    preset: ViewPreset,
    opts?: { openTailgateOnArrive?: boolean; openCabinOnArrive?: boolean }
  ) => {
    setStageCutaway("none");
    setActivePresetId(preset.id);
    if (!opts?.openTailgateOnArrive) {
      pendingTailgateOpenRef.current = false;
      if (tailgateTimerRef.current) {
        window.clearTimeout(tailgateTimerRef.current);
        tailgateTimerRef.current = null;
      }
      setTailgateOpen(false);
    }
    if (!opts?.openCabinOnArrive) {
      pendingCabinOpenRef.current = false;
      if (cabinTimerRef.current) {
        window.clearTimeout(cabinTimerRef.current);
        cabinTimerRef.current = null;
      }
      setDoorsOpen(false);
    }
    if (tweenTimerRef.current) {
      window.clearInterval(tweenTimerRef.current);
      tweenTimerRef.current = null;
    }
    setIsAutoSpinning(false);
    const target = preset.frame;
    if (shouldReduceMotion || frameIndex === target) {
      setFrameIndex(target);
      if (opts?.openTailgateOnArrive) {
        pendingTailgateOpenRef.current = false;
        setTailgateOpen(true);
      }
      if (opts?.openCabinOnArrive) {
        pendingCabinOpenRef.current = false;
        if (shouldReduceMotion) {
          setDoorsOpen(false);
          setActiveMotionFeature("none");
          setStageCutaway("interior");
        } else {
          setDoorsOpen(true);
          cabinTimerRef.current = window.setTimeout(() => {
            setActiveMotionFeature("none");
            setStageCutaway("interior");
          }, 1350);
        }
      }
      return;
    }
    pendingTailgateOpenRef.current = Boolean(opts?.openTailgateOnArrive);
    pendingCabinOpenRef.current = Boolean(opts?.openCabinOnArrive);
    tweenTimerRef.current = window.setInterval(() => {
      setFrameIndex((curr) => {
        if (curr === target) {
          if (tweenTimerRef.current) {
            window.clearInterval(tweenTimerRef.current);
            tweenTimerRef.current = null;
          }
          if (pendingTailgateOpenRef.current) {
            pendingTailgateOpenRef.current = false;
            setTailgateOpen(true);
          }
          if (pendingCabinOpenRef.current) {
            pendingCabinOpenRef.current = false;
            setDoorsOpen(true);
            cabinTimerRef.current = window.setTimeout(() => {
              setActiveMotionFeature("none");
              setStageCutaway("interior");
            }, 1350);
          }
          return curr;
        }
        const diffCW = (target - curr + 36) % 36;
        const diffCCW = (curr - target + 36) % 36;
        const next = diffCW <= diffCCW ? (curr + 1) % 36 : (curr - 1 + 36) % 36;
        if (next === target && (pendingTailgateOpenRef.current || pendingCabinOpenRef.current)) {
          if (tweenTimerRef.current) {
            window.clearInterval(tweenTimerRef.current);
            tweenTimerRef.current = null;
          }
          if (pendingTailgateOpenRef.current) {
            pendingTailgateOpenRef.current = false;
            if (tailgateTimerRef.current) window.clearTimeout(tailgateTimerRef.current);
            tailgateTimerRef.current = window.setTimeout(() => setTailgateOpen(true), 120);
          }
          if (pendingCabinOpenRef.current) {
            pendingCabinOpenRef.current = false;
            setDoorsOpen(true);
            if (cabinTimerRef.current) window.clearTimeout(cabinTimerRef.current);
            cabinTimerRef.current = window.setTimeout(() => {
              setActiveMotionFeature("none");
              setStageCutaway("interior");
            }, 1350);
          }
        }
        return next;
      });
    }, 32);
  };

  useEffect(() => {
    return () => {
      if (tweenTimerRef.current) window.clearInterval(tweenTimerRef.current);
      clearPendingDoorAndBoot();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    window.getSelection()?.removeAllRanges();
    setIsAutoSpinning(false);
    clearPendingDoorAndBoot();
    setTailgateOpen(false);
    setDoorsOpen(false);
    if (activeMotionFeature === "doors") setActiveMotionFeature("none");
    if (tweenTimerRef.current) {
      window.clearInterval(tweenTimerRef.current);
      tweenTimerRef.current = null;
    }
    dragRef.current = { active: true, startX: e.clientX, accum: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.startX = e.clientX;
    dragRef.current.accum += dx;
    const stepPx = 14;
    if (Math.abs(dragRef.current.accum) >= stepPx) {
      const steps = Math.trunc(dragRef.current.accum / stepPx);
      dragRef.current.accum -= steps * stepPx;
      setFrameIndex((prev) => (((prev - steps) % 36) + 36) % 36);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const toggleLights = () => {
    setStageCutaway("none");
    setLightsOn((prev) => {
      const next = !prev;
      if (next && frameIndex > 3 && frameIndex < 29 && !(frameIndex >= 11 && frameIndex <= 22)) {
        selectPreset(VIEW_PRESETS[1]); // Glide toward Front & Light Bar if mid-side
      }
      return next;
    });
  };

  const enterCabinSequence = () => {
    if (stageCutaway === "interior") {
      clearPendingDoorAndBoot();
      setStageCutaway("none");
      setDoorsOpen(false);
      setActiveMotionFeature("none");
      return;
    }
    clearPendingDoorAndBoot();
    setTailgateOpen(false);
    setLfpXrayOpen(false);
    setActiveHotspotId(null);
    setCabinView("cockpit");
    setActiveMotionFeature("doors");
    selectPreset(VIEW_PRESETS[2], { openCabinOnArrive: true });
  };

  const toggleBootMotion = () => {
    setStageCutaway("none");
    pendingCabinOpenRef.current = false;
    if (cabinTimerRef.current) {
      window.clearTimeout(cabinTimerRef.current);
      cabinTimerRef.current = null;
    }
    setDoorsOpen(false);
    setActiveMotionFeature((prev) => {
      const next = prev === "boot" ? "none" : "boot";
      if (next === "boot") {
        setLfpXrayOpen(false);
        selectPreset(VIEW_PRESETS[3], { openTailgateOnArrive: true }); // Spin from any stance to rear & animate hatch open!
      } else {
        pendingTailgateOpenRef.current = false;
        setTailgateOpen(false);
      }
      return next;
    });
  };

  const toggleLfpXray = () => {
    setStageCutaway("none");
    clearPendingDoorAndBoot();
    setTailgateOpen(false);
    setDoorsOpen(false);
    setLfpXrayOpen((prev) => {
      const next = !prev;
      if (next) setActiveMotionFeature("none");
      return next;
    });
  };

  const isRearQuarterAngle = frameIndex >= 8 && frameIndex <= 21;
  const isFrontLightingAngle = frameIndex <= 6 || frameIndex >= 24;
  const isSideDoorAngle =
    (frameIndex >= 2 && frameIndex <= 8) || (frameIndex >= 22 && frameIndex <= 28);
  const isRightSideFacing = frameIndex >= 22;

  const hotspotPositions = getHotspotCoordinates(frameIndex);
  const activeHotspotRaw =
    activeHotspotId && isHotspotVisible(activeHotspotId, frameIndex)
      ? STAGE_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? null
      : null;
  const activeHotspot =
    activeHotspotRaw?.id === "optics" && isRearQuarterAngle
      ? {
          ...activeHotspotRaw,
          label: "Crimson LED Tail Halo",
          metric: "Full-Width Wrap-Around",
          detail:
            "Continuous wrap-around crimson LED tail halo framing the rear hatch glass and visor.",
          cta: "Toggle Tail Lights",
        }
      : activeHotspotRaw;

  useEffect(() => {
    // Preload open-door cavities and virtual showroom cabin photos once idle for zero-flash transitions
    const imgs: HTMLImageElement[] = [];
    const urls = [
      "media/alpha/open-door-cavity.webp",
      "media/alpha/open-door-cavity-neutral.webp",
      "media/alpha/cabin-doors-right.webp",
      "media/alpha/cabin-doors-left.webp",
      "media/alpha/cabin-all-open.webp",
      "media/cabins/honda-alpha/seats.webp",
    ];
    for (const u of urls) {
      const img = new Image();
      img.decoding = "async";
      img.src = u;
      imgs.push(img);
    }
    return () => {
      imgs.length = 0;
    };
  }, []);

  const triggerHotspotFeature = (id: HotspotId) => {
    setActiveHotspotId(id);
    if (id === "optics") toggleLights();
    else if (id === "battery") toggleLfpXray();
    else if (id === "doors") enterCabinSequence();
    else if (id === "boot") toggleBootMotion();
  };

  const handleViewerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (stageCutaway === "interior") {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const ids = ALPHA_CABIN_VIEWS.map((v) => v.id);
        const currIdx = Math.max(0, ids.indexOf(cabinView));
        const delta = e.key === "ArrowRight" ? 1 : -1;
        const nextIdx = (currIdx + delta + ids.length) % ids.length;
        setCabinView(ids[nextIdx]);
      } else if (e.key === "Escape") {
        e.preventDefault();
        clearPendingDoorAndBoot();
        setStageCutaway("none");
        setDoorsOpen(false);
        setCabinView("cockpit");
        setActiveMotionFeature("none");
      }
      return;
    }
    if (stageCutaway !== "none") {
      if (e.key === "Escape") {
        e.preventDefault();
        clearPendingDoorAndBoot();
        setStageCutaway("none");
        setActiveMotionFeature("none");
      }
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setIsAutoSpinning(false);
      clearPendingDoorAndBoot();
      setTailgateOpen(false);
      setDoorsOpen(false);
      if (activeMotionFeature === "doors") setActiveMotionFeature("none");
      setFrameIndex((prev) => (prev + 1) % 36);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setIsAutoSpinning(false);
      clearPendingDoorAndBoot();
      setTailgateOpen(false);
      setDoorsOpen(false);
      if (activeMotionFeature === "doors") setActiveMotionFeature("none");
      setFrameIndex((prev) => (prev - 1 + 36) % 36);
    } else if (e.key === "Home") {
      e.preventDefault();
      setIsAutoSpinning(false);
      clearPendingDoorAndBoot();
      setTailgateOpen(false);
      setDoorsOpen(false);
      if (activeMotionFeature === "doors") setActiveMotionFeature("none");
      setFrameIndex(0);
    } else if (e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      setIsAutoSpinning((v) => {
        if (!v) {
          pendingTailgateOpenRef.current = false;
          setTailgateOpen(false);
        }
        return !v;
      });
    }
  };

  const activeSpecObj =
    ALPHA_TECH_SPEC_TABS.find((t) => t.key === activeSpecTab) ?? ALPHA_TECH_SPEC_TABS[0];

  return (
    <div className="space-y-10">
      {/* ACT 1: PARCMOOR-INSPIRED CLEAN 360° HONDA ALPHA TURNTABLE + VEYRA MOTION LAYER */}
      <motion.section
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={`relative rounded-3xl overflow-hidden border transition-colors duration-500 shadow-[0_30px_90px_rgba(0,0,0,0.42)] ${
          isLightStage
            ? "bg-[#f5f2eb] text-[#14161b] border-black/10"
            : "bg-[#080c15] text-[#eef2f7] border-white/12"
        }`}
      >
        {/* Minimal Editorial Top Registration Bar */}
        <div
          className={`px-4 sm:px-8 py-3 border-b flex flex-wrap items-center justify-between gap-2.5 ${
            isLightStage ? "border-black/10 bg-[#ebe7de]/75" : "border-white/10 bg-white/[0.02]"
          }`}
        >
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] font-semibold ${
              isLightStage
                ? "bg-[#14161b] text-[#f5f2eb]"
                : "bg-[#e4b04a]/15 border border-[#e4b04a]/40 text-[#e4b04a]"
            }`}
          >
            360° Original Honda ALPHA Studio
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setStudioTheme((t) => (t === "parcmoor" ? "midnight" : "parcmoor"))
              }
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                isLightStage
                  ? "bg-white border-black/15 text-[#14161b] hover:bg-black/5"
                  : "bg-white/5 border-white/15 text-white hover:border-[#e4b04a]/50"
              }`}
            >
              {isLightStage ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Midnight</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Daylight</span>
                </>
              )}
            </button>

            <a
              href={alphaModel.virtualShowroomUrl}
              target="_blank"
              rel="noreferrer"
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                isLightStage
                  ? "bg-[#14161b] text-white hover:bg-[#b91c1c]"
                  : "bg-white text-[#07090d] hover:bg-[#e4b04a]"
              }`}
            >
              <span>Official VR</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT: Breathable Configurator (Clean Parcmoor Rhythm) */}
          <div
            className={`lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r ${
              isLightStage ? "border-black/10" : "border-white/10"
            }`}
          >
            <div>
              <span
                className={`text-[11px] font-mono uppercase tracking-[0.18em] ${
                  isLightStage ? "text-[#9a5c13]" : "text-[#e4b04a]"
                }`}
              >
                Flagship EV • Prismatic LFP
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
                2026 Honda ALPHA
              </h2>
              <p
                className={`text-xs sm:text-sm mt-1 ${
                  isLightStage ? "text-black/65" : "text-white/65"
                }`}
              >
                {activeColor.name}
              </p>

              {/* 4 Compact Stat Chips */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {["51.3 kWh LFP", "502 km MIDC", "121 kW (165 PS)", "548 L Boot"].map((pill) => (
                  <span
                    key={pill}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium border ${
                      isLightStage
                        ? "bg-[#eae5db] border-black/10 text-[#14161b]"
                        : "bg-white/5 border-white/10 text-white/85"
                    }`}
                  >
                    {pill}
                  </span>
                ))}
              </div>

              {/* Grade Pills */}
              <div className="mt-6 grid grid-cols-3 gap-2">
                {ALPHA_PRICING_GRADES.map((g, idx) => (
                  <motion.button
                    key={g.grade}
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    onClick={() => setSelectedGradeIdx(idx)}
                    aria-pressed={selectedGradeIdx === idx}
                    className={`min-h-[44px] py-2 px-2.5 sm:px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                      selectedGradeIdx === idx
                        ? isLightStage
                          ? "bg-[#14161b] text-white border-[#14161b]"
                          : "bg-[#e4b04a] text-[#07090d] border-[#e4b04a]"
                        : isLightStage
                        ? "bg-white/80 border-black/12 text-[#14161b] hover:border-black/35"
                        : "bg-white/[0.03] border-white/12 text-white/75 hover:border-white/30"
                    }`}
                  >
                    <div className="font-bold">{g.grade}</div>
                    <div className="text-[10px] font-mono opacity-80">{g.standardPrice}</div>
                  </motion.button>
                ))}
              </div>

              {/* Twin Ownership vs BaaS Cards */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setBaasMode(false)}
                  aria-pressed={!baasMode}
                  className={`min-h-[44px] p-4 rounded-2xl border text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                    !baasMode
                      ? isLightStage
                        ? "bg-white border-[#14161b] ring-2 ring-[#14161b]/15 shadow-xs"
                        : "bg-white/[0.08] border-[#e4b04a]"
                      : isLightStage
                      ? "bg-white/60 border-black/10 hover:bg-white"
                      : "bg-white/[0.02] border-white/10"
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono uppercase tracking-[0.16em] block ${
                      isLightStage ? "text-black/55" : "text-white/50"
                    }`}
                  >
                    Full Ownership
                  </span>
                  <div className="text-xl font-bold font-mono mt-1">{activeGrade.standardPrice}</div>
                  <span
                    className={`text-[11px] block mt-0.5 ${
                      isLightStage ? "text-black/60" : "text-white/55"
                    }`}
                  >
                    Ex-showroom {activeGrade.grade}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setBaasMode(true)}
                  aria-pressed={baasMode}
                  className={`min-h-[44px] p-4 rounded-2xl border text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                    baasMode
                      ? isLightStage
                        ? "bg-white border-[#c26e12] ring-2 ring-[#c26e12]/20 shadow-xs"
                        : "bg-emerald-500/12 border-emerald-400"
                      : isLightStage
                      ? "bg-white/60 border-black/10 hover:bg-white"
                      : "bg-white/[0.02] border-white/10"
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono uppercase tracking-[0.16em] flex items-center gap-1 ${
                      isLightStage ? "text-[#9a5c13]" : "text-emerald-400"
                    }`}
                  >
                    <Zap className="w-3 h-3" />
                    BaaS / Dual Loan
                  </span>
                  <div className="text-xl font-bold font-mono mt-1">{activeGrade.baasUpfront}</div>
                  <span
                    className={`text-[11px] block mt-0.5 ${
                      isLightStage ? "text-black/60" : "text-white/55"
                    }`}
                  >
                    Upfront + {activeGrade.baasPerKm}
                  </span>
                </button>
              </div>
            </div>

            {/* Concise 3-Line Grade Highlights + Full Spec Sheet Drawer Trigger */}
            <div className="space-y-4">
              <ul className="space-y-2">
                {activeGrade.highlights.slice(0, 3).map((item) => (
                  <li
                    key={item}
                    className={`flex items-start gap-2 text-xs ${
                      isLightStage ? "text-black/80" : "text-white/80"
                    }`}
                  >
                    <Check
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        isLightStage ? "text-[#b91c1c]" : "text-[#e4b04a]"
                      }`}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => setSpecsExpanded(true)}
                className={`min-h-[44px] px-3 -mx-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                  isLightStage
                    ? "text-[#14161b] hover:text-[#b91c1c]"
                    : "text-[#e4b04a] hover:text-[#f2c464]"
                }`}
              >
                <span>Open Full Engineering Spec Sheet</span>
                <ChevronDown className="w-3.5 h-3.5 -rotate-90" />
              </button>
            </div>
          </div>

          {/* RIGHT: REAL ROTATING HONDA ALPHA + TRANSLUCENT CHASSIS LFP X-RAY */}
          <div className="lg:col-span-7 p-4 sm:p-8 flex flex-col justify-between relative">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setIsAutoSpinning((v) => {
                      if (!v) {
                        pendingTailgateOpenRef.current = false;
                        setTailgateOpen(false);
                      }
                      return !v;
                    })
                  }
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                    isAutoSpinning
                      ? isLightStage
                        ? "bg-[#14161b] text-white border-[#14161b]"
                        : "bg-[#e4b04a] text-[#07090d] border-[#e4b04a]"
                      : isLightStage
                      ? "bg-white border-black/15 text-[#14161b]"
                      : "bg-white/5 border-white/15 text-white"
                  }`}
                >
                  {isAutoSpinning ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Auto-Spin</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Spin 360°</span>
                    </>
                  )}
                </button>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-mono tabular-nums ${
                    isLightStage ? "bg-black/6 text-black/65" : "bg-white/5 text-white/60"
                  }`}
                >
                  <RotateCw className="w-3 h-3" />
                  <span>{String(frameIndex * 10).padStart(3, "0")}°</span>
                </span>
              </div>

              {/* Compact Motion Feature Pill Strip (Headlights, Doors, 548L Boot, LFP X-Ray) */}
              <div className="flex flex-wrap items-center gap-1.5">
                <motion.button
                  type="button"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                  onClick={toggleLights}
                  aria-pressed={lightsOn}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                    lightsOn
                      ? "bg-amber-400 text-[#14161b] border-amber-300 shadow-[0_6px_16px_rgba(251,191,36,0.3)]"
                      : isLightStage
                      ? "bg-white border-black/15 text-[#14161b] hover:border-amber-500/60"
                      : "bg-white/5 border-white/15 text-white/80 hover:text-white"
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>
                    {isRearQuarterAngle
                      ? lightsOn
                        ? "Tail Lights: ON"
                        : "Tail Lights"
                      : lightsOn
                      ? "Headlights: ON"
                      : "Headlights"}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                  onClick={enterCabinSequence}
                  aria-pressed={stageCutaway === "interior" || activeMotionFeature === "doors"}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                    stageCutaway === "interior" || activeMotionFeature === "doors"
                      ? "bg-purple-500 text-white border-purple-400 shadow-[0_6px_16px_rgba(168,85,247,0.3)]"
                      : isLightStage
                      ? "bg-white border-black/15 text-[#14161b] hover:border-purple-500/50"
                      : "bg-white/5 border-white/15 text-white/80 hover:text-white"
                  }`}
                >
                  <DoorOpen className="w-3.5 h-3.5" />
                  <span>{stageCutaway === "interior" ? "Exit Cabin" : "Enter Cabin"}</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                  onClick={toggleBootMotion}
                  aria-pressed={activeMotionFeature === "boot"}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                    activeMotionFeature === "boot"
                      ? "bg-[#b91c1c] text-white border-red-400 shadow-[0_6px_16px_rgba(220,38,38,0.32)]"
                      : isLightStage
                      ? "bg-white border-black/15 text-[#14161b] hover:border-[#b91c1c]/60"
                      : "bg-white/5 border-white/15 text-white/80 hover:text-white"
                  }`}
                >
                  <PackageOpen className="w-3.5 h-3.5" />
                  <span>{activeMotionFeature === "boot" ? "Close Boot" : "548L Boot"}</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                  onClick={toggleLfpXray}
                  aria-pressed={lfpXrayOpen}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                    lfpXrayOpen
                      ? "bg-sky-500 text-white border-sky-400 shadow-[0_6px_16px_rgba(14,165,233,0.35)]"
                      : isLightStage
                      ? "bg-white border-sky-600/40 text-sky-700 hover:bg-sky-50"
                      : "bg-sky-500/15 border-sky-400/50 text-sky-300 hover:bg-sky-500/25"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>LFP X-Ray</span>
                </motion.button>
              </div>
            </div>

            <div
              role="region"
              tabIndex={0}
              aria-label="Honda ALPHA 360 degree interactive viewer. Drag horizontally or use Left and Right arrow keys to rotate."
              onKeyDown={handleViewerKeyDown}
              onPointerDown={stageCutaway === "none" ? handlePointerDown : undefined}
              onPointerMove={(e) => {
                if (stageCutaway === "none") handlePointerMove(e);
                if (!shouldReduceMotion) {
                  const r = e.currentTarget.getBoundingClientRect();
                  const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
                  const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
                  setStageTilt({ x: nx * 10, y: ny * 6 });
                }
              }}
              onPointerLeave={() => setStageTilt({ x: 0, y: 0 })}
              onPointerUp={stageCutaway === "none" ? handlePointerUp : undefined}
              onPointerCancel={stageCutaway === "none" ? handlePointerUp : undefined}
              className={`relative flex-1 min-h-[260px] sm:min-h-[340px] flex flex-col items-center justify-center select-none py-2 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                stageCutaway === "none" ? "cursor-grab active:cursor-grabbing" : ""
              }`}
            >
              {/* Permanent 360 Stage (never unmounted — preserves current frozen frame under cutaways) */}
              <div className="relative w-full max-w-[740px] aspect-[8/3] mx-auto flex items-center justify-center overflow-hidden rounded-2xl">
                {/* VEYRA thin architectural backdrop horizon lines & gentle pointer depth */}
                <div
                  className="pointer-events-none absolute inset-0 transition-transform duration-300 ease-out"
                  style={{
                    transform: shouldReduceMotion
                      ? undefined
                      : `translate3d(${-stageTilt.x}px, ${-stageTilt.y}px, 0)`,
                  }}
                >
                  <div
                    className={`absolute inset-x-8 top-1/2 h-px ${
                      isLightStage ? "bg-black/8" : "bg-white/8"
                    }`}
                  />
                  <div
                    className={`absolute inset-y-4 left-1/2 w-px ${
                      isLightStage ? "bg-black/6" : "bg-white/6"
                    }`}
                  />
                </div>

                {/* Dynamic Floor Pool / Headlight Ground Projection */}
                <div
                  className="w-4/5 h-14 rounded-[100%] absolute bottom-1 pointer-events-none blur-md transition-all duration-300"
                  style={{
                    opacity: lfpXrayOpen || lightsOn ? 0.8 : 0.42,
                    background: lfpXrayOpen
                      ? "radial-gradient(ellipse at center, rgba(14,165,233,0.48), transparent 72%)"
                      : lightsOn
                      ? isRearQuarterAngle
                        ? "radial-gradient(ellipse at center, rgba(239,68,68,0.45), transparent 72%)"
                        : "radial-gradient(ellipse at center, rgba(253,224,71,0.52), transparent 72%)"
                      : isLightStage
                      ? "radial-gradient(ellipse at center, rgba(20,22,27,0.32), transparent 72%)"
                      : `radial-gradient(ellipse at center, ${activeColor.hex}55, transparent 72%)`,
                  }}
                />

                <AnimatePresence>
                  {lfpXrayOpen && (
                    <LfpBatteryOverlay
                      key="lfp-xray-canvas"
                      frameIndex={frameIndex}
                      active={lfpXrayOpen}
                      isLightStage={isLightStage}
                      reducedMotion={shouldReduceMotion}
                    />
                  )}
                </AnimatePresence>

                {/* LFP Technical Architecture Caliper Reveal */}
                <AnimatePresence>
                  {lfpXrayOpen && (
                    <motion.div
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0.01 : 0.3 }}
                      className="pointer-events-none absolute top-2.5 inset-x-4 z-30 flex items-center justify-between text-[10px] font-mono tracking-[0.16em] uppercase"
                    >
                      <span
                        className={`px-2 py-0.5 rounded border ${
                          isLightStage
                            ? "bg-white/85 border-sky-600/30 text-sky-800"
                            : "bg-[#07111f]/85 border-[#e4b04a]/35 text-[#e4b04a]"
                        }`}
                      >
                        2,660 mm Wheelbase • Flat CTP
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border ${
                          isLightStage
                            ? "bg-white/85 border-black/15 text-[#14161b]"
                            : "bg-[#07111f]/85 border-white/15 text-white/85"
                        }`}
                      >
                        51.3 kWh LFP
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Double-Buffered Frozen 360° Vehicle Image */}
                <img
                  src={displayedFrameSrc}
                  alt={`Honda ALPHA in ${activeColor.name} — angle ${frameIndex * 10}°`}
                  draggable={false}
                  style={{ opacity: lfpXrayOpen ? shellOpacity / 100 : 1 }}
                  className={`relative z-20 w-full h-full object-contain pointer-events-none transition-opacity duration-300 ${
                    lfpXrayOpen ? "drop-shadow-[0_0_12px_rgba(14,165,233,0.35)]" : ""
                  }`}
                />

                {/* COLOR-MATCHED 3D ANIMATED POWER TAILGATE (exact frame 15 hatch cutout!) */}
                <AnimatePresence>
                  {frameIndex === 15 && (tailgateOpen || activeMotionFeature === "boot") && !lfpXrayOpen && stageCutaway === "none" && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-[24]"
                      style={{
                        perspective: "760px",
                        perspectiveOrigin: "48.3% 24%",
                      }}
                    >
                      {/* Recessed 548 L Cargo Bay Cavity (revealed smoothly beneath the lifting hatch) */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: tailgateOpen ? 1 : 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: shouldReduceMotion ? 0.01 : 0.38 }}
                        className="absolute inset-0"
                        style={{
                          clipPath:
                            "polygon(37.6% 15.6%, 59.0% 15.6%, 60.6% 24%, 60.9% 40%, 60.3% 52.5%, 36.5% 52.5%, 35.9% 40%, 36.2% 24%)",
                        }}
                      >
                        {/* Dark interior cargo recess with warm dome lamp glow */}
                        <div
                          className="w-full h-full relative"
                          style={{
                            background:
                              "radial-gradient(ellipse 46% 32% at 48.3% 21%, rgba(254,243,199,0.22) 0%, rgba(18,22,29,0.92) 48%, #07090d 100%)",
                          }}
                        >
                          {/* Subtle inner rubber weatherstrip frame */}
                          <div className="absolute inset-x-[36.5%] top-[16.2%] bottom-[47.8%] border border-white/10 shadow-[inset_0_12px_28px_rgba(0,0,0,0.85)]" />

                          {/* Rear bench seatbacks + dual headrests inside the cabin */}
                          <div className="absolute left-[39.2%] right-[41.8%] top-[23.5%] h-[13.5%] rounded-t-md bg-gradient-to-b from-[#2b303a] to-[#171b22] border-t border-white/10 flex justify-around items-start px-3 pt-0.5">
                            <div className="w-4 h-2.5 rounded-t bg-[#353b46] -mt-2 border-t border-white/15" />
                            <div className="w-4 h-2.5 rounded-t bg-[#353b46] -mt-2 border-t border-white/15" />
                          </div>

                          {/* Flat load floor + 2 subtle touring suitcases for 548 L scale */}
                          <div
                            className="absolute left-[37.2%] right-[39.8%] bottom-[47.6%] h-[15%] flex items-end justify-center gap-1.5 pb-1 px-2"
                            style={{
                              background:
                                "linear-gradient(180deg, #1b2029 0%, #0d1016 100%)",
                              borderTop: "1px solid rgba(255,255,255,0.12)",
                            }}
                          >
                            <div className="w-[38%] h-[78%] rounded-[3px] bg-gradient-to-br from-[#3f4654] to-[#20242c] border border-white/15 shadow-lg relative">
                              <div className="absolute inset-x-1 top-1 h-px bg-white/15" />
                            </div>
                            <div className="w-[30%] h-[62%] rounded-[3px] bg-gradient-to-br from-[#2a313d] to-[#151920] border border-white/12 shadow-md relative">
                              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-1 rounded-b bg-black/50" />
                            </div>
                            <span className="absolute right-2 top-1 text-[7px] font-mono text-[#e4b04a]/90 tracking-wider">
                              548L
                            </span>
                          </div>

                          {/* Dual hydraulic gas struts connecting side walls up to the raised hatch */}
                          <svg viewBox="0 0 1080 405" className="absolute inset-0 w-full h-full">
                            <line
                              x1="406"
                              y1="146"
                              x2="414"
                              y2="86"
                              stroke="#cbd5e1"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                            />
                            <line
                              x1="638"
                              y1="146"
                              x2="630"
                              y2="86"
                              stroke="#cbd5e1"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      </motion.div>

                      {/* Hinged 3D Painted Hatch Lid — lifts smoothly in exact selected paint color! */}
                      <motion.div
                        initial={false}
                        animate={{
                          rotateX: tailgateOpen ? 80 : 0,
                        }}
                        transition={{
                          duration: shouldReduceMotion ? 0.01 : 0.95,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute inset-0"
                        style={{
                          transformOrigin: "48.3% 15.6%",
                          transformStyle: "preserve-3d",
                        }}
                      >
                        {/* Front Painted Face (exact color-matched slice of current WebP frame!) */}
                        <div
                          className="absolute inset-0"
                          style={{
                            clipPath:
                              "polygon(37.6% 15.6%, 59.0% 15.6%, 60.6% 24%, 60.9% 40%, 60.3% 52.5%, 36.5% 52.5%, 35.9% 40%, 36.2% 24%)",
                            backfaceVisibility: "hidden",
                            WebkitBackfaceVisibility: "hidden",
                            filter: tailgateOpen ? "brightness(0.92)" : "none",
                          }}
                        >
                          <img
                            src={displayedFrameSrc}
                            alt=""
                            draggable={false}
                            className="w-full h-full object-contain"
                          />
                        </div>

                        {/* Inner Dark Molded Tailgate Liner (visible once hatch swings past 90°) */}
                        <div
                          className="absolute inset-0"
                          style={{
                            clipPath:
                              "polygon(37.6% 15.6%, 59.0% 15.6%, 60.6% 24%, 60.9% 40%, 60.3% 52.5%, 36.5% 52.5%, 35.9% 40%, 36.2% 24%)",
                            transform: "rotateX(180deg)",
                            backfaceVisibility: "hidden",
                            WebkitBackfaceVisibility: "hidden",
                            background:
                              "linear-gradient(180deg, #1b1f27 0%, #0f131a 60%, #07090d 100%)",
                            boxShadow: "inset 0 -8px 20px rgba(0,0,0,0.8)",
                          }}
                        >
                          <div className="absolute left-[46.5%] bottom-[49%] w-[3.8%] h-[2.2%] rounded-full bg-[#e4b04a]/80 shadow-[0_0_8px_rgba(228,176,74,0.8)]" />
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

                {/* COLOR-MATCHED 3D ANIMATED FRONT & REAR DOORS (exact virtual-showroom geometry & real aligned seats on frame 05!) */}
                <AnimatePresence>
                  {frameIndex === 5 && (doorsOpen || activeMotionFeature === "doors") && !lfpXrayOpen && stageCutaway === "none" && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-[24]"
                      style={{
                        perspective: "960px",
                        perspectiveOrigin: "48% 46%",
                      }}
                    >
                      {/* Real Aligned Honda Alpha Open-Door Interior Cavity (seats, headrests, armrest, jambs & ambient glow) */}
                      <motion.img
                        src={
                          activeSlug === "radiant-red-metallic"
                            ? "media/alpha/open-door-cavity.webp"
                            : "media/alpha/open-door-cavity-neutral.webp"
                        }
                        alt=""
                        draggable={false}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: doorsOpen ? 1 : 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: shouldReduceMotion ? 0.01 : 0.28 }}
                        className="absolute inset-0 w-full h-full object-contain"
                      />

                      {/* Hinged 3D Painted Rear Door — exact swept shark-fin curve, C-pillar handle & wheel-arch flare */}
                      <motion.div
                        initial={{ rotateY: 0 }}
                        animate={{
                          rotateY: doorsOpen ? -46 : 0,
                        }}
                        transition={{
                          duration: shouldReduceMotion ? 0.01 : 0.78,
                          delay: shouldReduceMotion ? 0 : doorsOpen ? 0.1 : 0,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute inset-0"
                        style={{
                          transformOrigin: "55.6% 45%",
                          transformStyle: "preserve-3d",
                        }}
                      >
                        <div
                          className="absolute inset-0"
                          style={{
                            clipPath:
                              "polygon(55.6% 76.5%, 55.6% 10.5%, 61.0% 10.9%, 66.5% 11.8%, 71.5% 12.8%, 74.8% 13.5%, 75.3% 18.0%, 75.8% 22.5%, 76.0% 27.0%, 75.8% 34.0%, 74.6% 42.0%, 73.1% 49.5%, 71.1% 57.5%, 69.5% 65.5%, 68.0% 76.5%)",
                            filter: doorsOpen
                              ? "brightness(0.88) drop-shadow(-10px 6px 14px rgba(0,0,0,0.48))"
                              : "none",
                          }}
                        >
                          <img
                            src={displayedFrameSrc}
                            alt=""
                            draggable={false}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </motion.div>

                      {/* Hinged 3D Painted Front Door — exact fender seam, side mirror & black rocker cladding */}
                      <motion.div
                        initial={{ rotateY: 0 }}
                        animate={{
                          rotateY: doorsOpen ? -54 : 0,
                        }}
                        transition={{
                          duration: shouldReduceMotion ? 0.01 : 0.74,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute inset-0"
                        style={{
                          transformOrigin: "35.3% 45%",
                          transformStyle: "preserve-3d",
                        }}
                      >
                        <div
                          className="absolute inset-0"
                          style={{
                            clipPath:
                              "polygon(35.3% 76.5%, 35.3% 31.0%, 38.5% 24.5%, 42.0% 17.5%, 45.0% 13.0%, 48.5% 11.2%, 51.5% 10.6%, 55.0% 10.3%, 54.7% 31.0%, 54.5% 60.0%, 54.5% 76.5%)",
                            filter: doorsOpen
                              ? "brightness(0.92) drop-shadow(-12px 8px 18px rgba(0,0,0,0.52))"
                              : "none",
                          }}
                        >
                          <img
                            src={displayedFrameSrc}
                            alt=""
                            draggable={false}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

                {/* VEYRA Subtle Specular Light Sweep Across the Car */}
                {!shouldReduceMotion && !lfpXrayOpen && stageCutaway === "none" && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: "-125%" }}
                    animate={{ x: ["-125%", "145%"] }}
                    transition={{
                      duration: 3.6,
                      repeat: Infinity,
                      repeatDelay: 4.5,
                      ease: [0.25, 0.1, 0.25, 1],
                    }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 z-22"
                    style={{
                      background: isLightStage
                        ? "linear-gradient(105deg, transparent 15%, rgba(255,255,255,0.42) 48%, rgba(14,165,233,0.12) 56%, transparent 85%)"
                        : "linear-gradient(105deg, transparent 15%, rgba(255,255,255,0.14) 48%, rgba(56,189,248,0.12) 56%, transparent 85%)",
                      transform: "skewX(-18deg)",
                    }}
                  />
                )}

                {/* MOTION GRAPHICS LAYER 1: VOLUMETRIC LED HEADLIGHT & TAIL HALO IGNITION */}
                <AnimatePresence>
                  {lightsOn && (
                    <motion.svg
                      key={`lights-${isRearQuarterAngle ? "rear" : "front"}`}
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0.01 : 0.3 }}
                      viewBox="0 0 800 300"
                      className="absolute inset-0 z-25 w-full h-full pointer-events-none"
                    >
                      <defs>
                        <radialGradient id="headBeamGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                          <stop offset="35%" stopColor="#bae6fd" stopOpacity="0.55" />
                          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                        </radialGradient>
                        <radialGradient id="tailHaloGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#ff4d4d" stopOpacity="0.85" />
                          <stop offset="45%" stopColor="#dc2626" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
                        </radialGradient>
                      </defs>

                      {isFrontLightingAngle && (() => {
                        const lx = (hotspotPositions.optics.x / 100) * 800;
                        const ly = (hotspotPositions.optics.y / 100) * 300;
                        const isDeadFront = frameIndex >= 31 && frameIndex <= 35;
                        const rx = isDeadFront ? 105 : frameIndex <= 4 || frameIndex >= 27 ? 78 : 34;
                        return (
                          <motion.g
                            animate={shouldReduceMotion ? { opacity: 0.9 } : { opacity: [0.72, 1, 0.78] }}
                            transition={shouldReduceMotion ? undefined : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                          >
                            <ellipse
                              cx={lx}
                              cy={ly}
                              rx={rx}
                              ry={22}
                              fill="url(#headBeamGlow)"
                            />
                            <polygon
                              points={
                                isDeadFront
                                  ? `${lx - 105},${ly + 10} ${lx + 105},${ly + 10} ${lx + 215},295 ${lx - 215},295`
                                  : frameIndex <= 6
                                  ? `${lx - 48},${ly + 10} ${lx + 42},${ly + 10} ${lx - 10},295 10,295`
                                  : `${lx - 42},${ly + 10} ${lx + 48},${ly + 10} 790,295 ${lx + 10},295`
                              }
                              fill="#e0f2fe"
                              fillOpacity={isLightStage ? 0.16 : 0.22}
                            />
                          </motion.g>
                        );
                      })()}

                      {isRearQuarterAngle && (() => {
                        const tx = (hotspotPositions.optics.x / 100) * 800;
                        const ty = (hotspotPositions.optics.y / 100) * 300;
                        const isDeadRear = frameIndex >= 14 && frameIndex <= 16;
                        const rx = isDeadRear ? 112 : frameIndex <= 10 || frameIndex >= 20 ? 44 : 88;
                        return (
                          <motion.g
                            animate={shouldReduceMotion ? { opacity: 0.9 } : { opacity: [0.65, 1, 0.7] }}
                            transition={shouldReduceMotion ? undefined : { duration: 2.0, repeat: Infinity }}
                          >
                            <ellipse cx={tx} cy={ty - 4} rx={rx} ry={34} fill="url(#tailHaloGlow)" />
                          </motion.g>
                        );
                      })()}
                    </motion.svg>
                  )}
                </AnimatePresence>

                {/* MOTION GRAPHICS LAYER 2: CALIBRATED FLUSH HANDLE PULSES + AMBIENT CABIN GLOW */}
                <AnimatePresence>
                  {activeMotionFeature === "doors" && isSideDoorAngle && !doorsOpen && (() => {
                    const frontHandle = isRightSideFacing
                      ? { cx: 392, cy: 123 }
                      : { cx: 408, cy: 132 };
                    const rearLatch = isRightSideFacing
                      ? { cx: 216, cy: 69 }
                      : { cx: 584, cy: 69 };
                    const cabinCx = isRightSideFacing ? 370 : 430;
                    const frontArc = isRightSideFacing
                      ? "M 488 126 Q 515 198 424 196"
                      : "M 314 134 Q 285 204 376 202";
                    const rearArc = isRightSideFacing
                      ? "M 358 126 Q 382 198 294 196"
                      : "M 446 134 Q 422 204 510 202";
                    return (
                      <motion.svg
                        key={`doors-${isRightSideFacing ? "right" : "left"}`}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: shouldReduceMotion ? 0.01 : 0.32 }}
                        viewBox="0 0 800 300"
                        className="absolute inset-0 z-25 w-full h-full pointer-events-none"
                      >
                        <motion.ellipse
                          cx={cabinCx}
                          cy={82}
                          rx={162}
                          ry={24}
                          fill="#a855f7"
                          animate={shouldReduceMotion ? { fillOpacity: 0.24 } : { fillOpacity: [0.16, 0.34, 0.16] }}
                          transition={shouldReduceMotion ? undefined : { duration: 2.4, repeat: Infinity }}
                        />
                        <motion.path
                          d={frontArc}
                          fill="none"
                          stroke="#c084fc"
                          strokeWidth="2.5"
                          strokeDasharray="6 5"
                          initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: shouldReduceMotion ? 0.01 : 0.85, ease: "easeOut" }}
                        />
                        <motion.path
                          d={rearArc}
                          fill="none"
                          stroke="#c084fc"
                          strokeWidth="2.5"
                          strokeDasharray="6 5"
                          initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: shouldReduceMotion ? 0.01 : 0.85, delay: shouldReduceMotion ? 0 : 0.15, ease: "easeOut" }}
                        />
                        {[frontHandle, rearLatch].map((pt, idx) => (
                          <g key={idx}>
                            {!shouldReduceMotion && (
                              <motion.circle
                                cx={pt.cx}
                                cy={pt.cy}
                                r={11}
                                fill="none"
                                stroke="#e9d5ff"
                                strokeWidth="2"
                                initial={{ scale: 0.65, opacity: 0.9 }}
                                animate={{ scale: 1.7, opacity: 0 }}
                                transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.3 }}
                                style={{ transformOrigin: `${pt.cx}px ${pt.cy}px` }}
                              />
                            )}
                            <circle cx={pt.cx} cy={pt.cy} r={4.5} fill="#c084fc" stroke="#ffffff" strokeWidth="1" />
                          </g>
                        ))}
                      </motion.svg>
                    );
                  })()}
                </AnimatePresence>

                {/* MOTION GRAPHICS LAYER 3: 548L POWER TAILGATE LIFT ARC (hidden once hatch is physically raised) */}
                <AnimatePresence>
                  {activeMotionFeature === "boot" && !tailgateOpen && isRearQuarterAngle && (
                    <motion.svg
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0.01 : 0.32 }}
                      viewBox="0 0 800 300"
                      className="absolute inset-0 z-25 w-full h-full pointer-events-none"
                    >
                      <motion.rect
                        x={345}
                        y={84}
                        width={126}
                        height={96}
                        rx={10}
                        fill="#ef4444"
                        stroke="#fca5a5"
                        strokeWidth="2"
                        strokeDasharray="6 4"
                        animate={shouldReduceMotion ? { fillOpacity: 0.2 } : { fillOpacity: [0.12, 0.28, 0.12] }}
                        transition={shouldReduceMotion ? undefined : { duration: 2.0, repeat: Infinity }}
                      />
                      <motion.path
                        d="M 408 82 Q 408 26 465 32"
                        fill="none"
                        stroke="#f87171"
                        strokeWidth="3"
                        strokeLinecap="round"
                        initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: shouldReduceMotion ? 0.01 : 0.8, ease: "easeOut" }}
                      />
                      <motion.text
                        x={408}
                        y={136}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="15"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, ui-monospace, monospace"
                        initial={{ opacity: shouldReduceMotion ? 1 : 0 }}
                        animate={{ opacity: 1 }}
                      >
                        548 L → 1,220 L
                      </motion.text>
                    </motion.svg>
                  )}
                </AnimatePresence>

                {/* VEYRA Animated Image-Relative Interactive Hotspots (44px accessible hit targets) */}
                {stageCutaway === "none" && !lfpXrayOpen && (
                  <div
                    className="absolute inset-0 z-30 pointer-events-none"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    {STAGE_HOTSPOTS.filter((hs) => isHotspotVisible(hs.id, frameIndex)).map((hs) => {
                      const pos = hotspotPositions[hs.id];
                      const isSelected = activeHotspotId === hs.id;
                      const hsLabel =
                        hs.id === "optics" && isRearQuarterAngle
                          ? "Crimson LED Tail Halo"
                          : hs.label;
                      const hsMetric =
                        hs.id === "optics" && isRearQuarterAngle
                          ? "Full-Width Wrap-Around"
                          : hs.metric;
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveHotspotId((curr) => (curr === hs.id ? null : hs.id));
                          }}
                          aria-label={`${hs.num} ${hsLabel} — ${hsMetric}`}
                          aria-expanded={isSelected}
                          style={{
                            left: `${pos.x}%`,
                            top: `${pos.y}%`,
                          }}
                          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-[left,top] duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a]"
                        >
                          {!shouldReduceMotion && !isSelected && (
                            <motion.span
                              aria-hidden="true"
                              animate={{ scale: [1, 1.85], opacity: [0.55, 0] }}
                              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                              className="absolute w-4 h-4 rounded-full border border-[#e4b04a]"
                            />
                          )}
                          <span
                            aria-hidden="true"
                            className={`relative w-3.5 h-3.5 rounded-full border transition-all duration-200 ${
                              isSelected
                                ? "bg-[#b91c1c] border-white scale-125 shadow-[0_0_0_3px_rgba(185,28,28,0.28)]"
                                : isLightStage
                                ? "bg-white/95 border-[#14161b] hover:scale-115 shadow-xs"
                                : "bg-[#0c121d]/90 border-[#e4b04a] hover:scale-115 shadow-xs"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Official Cutaway View Overlay (Mounted cleanly above frozen 360 frame — zero blank/black flash) */}
                <AnimatePresence>
                  {stageCutaway !== "none" && (
                    <motion.div
                      key={stageCutaway}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : stageCutaway === "interior"
                          ? { clipPath: "circle(0% at 46% 42%)", opacity: 1 }
                          : { opacity: 0, scale: 0.985 }
                      }
                      animate={
                        stageCutaway === "interior"
                          ? { clipPath: "circle(155% at 46% 42%)", opacity: 1 }
                          : { opacity: 1, scale: 1 }
                      }
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : stageCutaway === "interior"
                          ? { clipPath: "circle(0% at 46% 42%)", opacity: 0.85 }
                          : { opacity: 0, scale: 0.985 }
                      }
                      transition={{
                        duration: shouldReduceMotion
                          ? 0.01
                          : stageCutaway === "interior"
                          ? 0.72
                          : 0.28,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onPointerDown={(e) => e.stopPropagation()}
                      role="dialog"
                      aria-modal="true"
                      aria-label={stageCutaway === "interior" ? activeCabinView.alt : "Honda ALPHA Detail Cutaway"}
                      className="absolute inset-0 z-40 rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-[#070b14]"
                    >
                      <motion.img
                        key={stageCutaway === "interior" ? activeCabinView.id : stageCutaway}
                        initial={
                          shouldReduceMotion || stageCutaway !== "interior"
                            ? { opacity: 0.7, scale: 1 }
                            : activeCabinView.id === "cockpit"
                            ? { opacity: 1, scale: 1.85 }
                            : { opacity: 0.25, scale: 1.03 }
                        }
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                          duration: shouldReduceMotion
                            ? 0.01
                            : stageCutaway === "interior" && activeCabinView.id === "cockpit"
                            ? 0.85
                            : 0.32,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          transformOrigin:
                            stageCutaway === "interior" && activeCabinView.id === "cockpit"
                              ? "46% 42%"
                              : "50% 50%",
                        }}
                        src={
                          stageCutaway === "interior"
                            ? activeCabinView.src
                            : stageCutaway === "boot"
                            ? "media/alpha/feature-boot.webp"
                            : isRearQuarterAngle
                            ? "media/alpha/feature-taillamps.webp"
                            : "media/alpha/feature-headlamps.webp"
                        }
                        alt={
                          stageCutaway === "interior"
                            ? activeCabinView.alt
                            : stageCutaway === "boot"
                            ? "Honda ALPHA Power Tailgate & 548 L Luggage Volume"
                            : "Honda ALPHA Signature LED Optics"
                        }
                        className="w-full h-full object-cover"
                      />

                      {/* Multi-angle Virtual Showroom Cabin Switcher */}
                      {stageCutaway === "interior" && (
                        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-1.5 z-10">
                          {ALPHA_CABIN_VIEWS.map((view) => {
                            const selected = view.id === activeCabinView.id;
                            return (
                              <button
                                key={view.id}
                                type="button"
                                onClick={() => setCabinView(view.id)}
                                className={`min-h-[34px] px-3 py-1.5 rounded-full text-[11px] font-semibold backdrop-blur-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                                  selected
                                    ? "bg-[#e4b04a] border-[#e4b04a] text-[#07090d]"
                                    : "bg-black/55 border-white/20 text-white/90 hover:bg-black/75"
                                }`}
                              >
                                {view.label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 bg-gradient-to-t from-black/92 via-black/55 to-transparent flex flex-wrap items-center justify-between gap-2 text-white">
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#e4b04a] block">
                            {stageCutaway === "interior"
                              ? activeCabinView.isVirtualShowroomRed &&
                                activeSlug !== "radiant-red-metallic"
                                ? "Virtual Showroom Reference • Radiant Red"
                                : activeCabinView.source
                              : "Official Honda ALPHA Stage Cut"}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold block truncate">
                            {stageCutaway === "interior"
                              ? activeCabinView.caption
                              : stageCutaway === "boot"
                              ? "Power Tailgate • 548 L Boot (Expandable to 1,220 L Folded)"
                              : isRearQuarterAngle
                              ? "Full-Width Crimson Wrap-Around LED Tail Halo"
                              : "Illuminated H Emblem • U-Pixel LED Headlamps & DRL Brow"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            clearPendingDoorAndBoot();
                            setStageCutaway("none");
                            setDoorsOpen(false);
                            setCabinView("cockpit");
                            setActiveMotionFeature("none");
                          }}
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#14161b] text-xs font-bold hover:bg-[#e4b04a] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a]"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>Return to 360°</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Screen-reader live region for dynamic showroom state announcements */}
              <div className="sr-only" aria-live="polite" aria-atomic="true">
                {stageCutaway === "interior"
                  ? `Showing ${activeCabinView.label}: ${activeCabinView.caption}`
                  : doorsOpen
                  ? `Opening front and rear doors on ${activeColor.name}`
                  : tailgateOpen
                  ? `Power tailgate open on ${activeColor.name}`
                  : activeHotspot
                  ? `${activeHotspot.label}: ${activeHotspot.metric}`
                  : ""}
              </div>

              {/* Active Hotspot Accessible Readout Popover Bar (Non-hover-only; works on tap & keyboard focus) */}
              <AnimatePresence mode="wait">
                {stageCutaway === "none" && activeHotspot && (
                  <motion.div
                    key={`hs-card-${activeHotspot.id}`}
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: shouldReduceMotion ? 0.01 : 0.2 }}
                    onPointerDown={(e) => e.stopPropagation()}
                    role="status"
                    className={`relative z-30 mt-2 w-full max-w-xl rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
                      isLightStage
                        ? "bg-white/95 border-black/15 text-[#14161b] shadow-sm"
                        : "bg-[#0d1422]/95 border-[#e4b04a]/40 text-white"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-[#b91c1c]">
                          {activeHotspot.num}
                        </span>
                        <span className="font-bold text-xs sm:text-sm truncate">
                          {activeHotspot.label}
                        </span>
                        <span className="text-[10px] font-mono opacity-65 hidden sm:inline">
                          • {activeHotspot.metric}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-75 mt-0.5 leading-snug">
                        {activeHotspot.detail}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => triggerHotspotFeature(activeHotspot.id)}
                      className={`min-h-[44px] px-3 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                        activeHotspot.id === "doors"
                          ? "bg-purple-600 text-white hover:bg-purple-500"
                          : isLightStage
                          ? "bg-[#14161b] text-white hover:bg-[#b91c1c]"
                          : "bg-[#e4b04a] text-[#07090d] hover:bg-[#f2c464]"
                      }`}
                    >
                      {activeHotspot.id === "boot" && (tailgateOpen || activeMotionFeature === "boot")
                        ? "Close 548L Boot"
                        : activeHotspot.id === "battery" && lfpXrayOpen
                        ? "Hide LFP X-Ray"
                        : activeHotspot.id === "optics" && lightsOn
                        ? isRearQuarterAngle
                          ? "Turn Off Tail Lights"
                          : "Turn Off Headlights"
                        : activeHotspot.cta}
                    </button>
                      <button
                        type="button"
                        onClick={() => setActiveHotspotId(null)}
                        aria-label="Dismiss hotspot detail"
                        className={`min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                          isLightStage
                            ? "border-black/15 text-[#14161b] hover:bg-black/5"
                            : "border-white/15 text-white hover:bg-white/10"
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Contextual Action Sub-Bar (Shows only 1 active bar at a time — zero UI clutter) */}
              <AnimatePresence mode="wait">
                {stageCutaway === "none" && lfpXrayOpen && (
                  <motion.div
                    key="xray-bar"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    onPointerDown={(e) => e.stopPropagation()}
                    className={`relative z-30 mt-2 w-full max-w-md min-h-[44px] rounded-full border px-4 py-1.5 flex items-center gap-3 ${
                      isLightStage
                        ? "bg-white/90 border-sky-600/25 shadow-xs"
                        : "bg-[#0c1628]/90 border-[#e4b04a]/35"
                    }`}
                  >
                    <span className="text-[11px] font-mono font-semibold text-sky-600 whitespace-nowrap">
                      Body Shell: {shellOpacity}%
                    </span>
                    <input
                      type="range"
                      min={15}
                      max={75}
                      step={1}
                      value={shellOpacity}
                      onChange={(e) => setShellOpacity(Number(e.target.value))}
                      aria-label="Adjust car body shell transparency"
                      className="flex-1 h-2 accent-sky-500 cursor-pointer"
                    />
                  </motion.div>
                )}

                {stageCutaway === "none" && !lfpXrayOpen && activeMotionFeature === "doors" && (
                  <motion.div
                    key="doors-bar"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    onPointerDown={(e) => e.stopPropagation()}
                    className={`relative z-30 mt-2 rounded-full border px-4 py-2 text-[11px] font-mono ${
                      isLightStage
                        ? "bg-white/95 border-purple-500/30 text-[#14161b] shadow-xs"
                        : "bg-[#191029]/90 border-purple-400/40 text-white"
                    }`}
                  >
                    {doorsOpen
                      ? `Doors Open · ${activeColor.name} — entering cockpit…`
                      : "Rotating to side profile to open doors…"}
                  </motion.div>
                )}

                {stageCutaway === "none" && !lfpXrayOpen && activeMotionFeature === "boot" && (
                  <motion.div
                    key="boot-bar"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    onPointerDown={(e) => e.stopPropagation()}
                    className={`relative z-30 mt-2 rounded-full border px-4 py-2 text-[11px] font-mono ${
                      isLightStage
                        ? "bg-white/95 border-[#b91c1c]/30 text-[#14161b] shadow-xs"
                        : "bg-[#220b10]/90 border-red-400/40 text-white"
                    }`}
                  >
                    {tailgateOpen
                      ? `Power Tailgate Open · ${activeColor.name} · 548 L → 1,220 L`
                      : "Rotating to rear hatch · 548 L → 1,220 L"}
                  </motion.div>
                )}

                {stageCutaway === "none" &&
                  !lfpXrayOpen &&
                  activeMotionFeature === "none" &&
                  lightsOn && (
                    <motion.div
                      key="lights-bar"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      onPointerDown={(e) => e.stopPropagation()}
                      className={`relative z-30 mt-2 rounded-full border px-4 py-1.5 flex flex-wrap items-center justify-center gap-3 text-xs ${
                        isLightStage
                          ? "bg-white/95 border-amber-500/40 text-[#14161b] shadow-xs"
                          : "bg-[#1a1508]/90 border-amber-400/40 text-white"
                      }`}
                    >
                      <span className="font-mono text-[11px]">
                        {isRearQuarterAngle
                          ? "Crimson LED Tail Halo Active"
                          : "U-Pixel DRLs + Illuminated H Emblem Active"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStageCutaway("optics")}
                        className="min-h-[44px] px-3.5 py-1.5 rounded-full bg-amber-400 text-[#14161b] font-bold hover:bg-amber-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a]"
                      >
                        {isRearQuarterAngle
                          ? "Close-Up Tail Lamps →"
                          : "Close-Up LED Optics →"}
                      </button>
                    </motion.div>
                  )}
              </AnimatePresence>

              {stageCutaway === "none" && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="relative z-20 w-full max-w-xs mt-3 min-h-[44px] flex items-center gap-3"
                >
                  <span className="text-[10px] font-mono opacity-45">0°</span>
                  <input
                    type="range"
                    min={0}
                    max={35}
                    value={frameIndex}
                    onChange={(e) => {
                      setIsAutoSpinning(false);
                      pendingTailgateOpenRef.current = false;
                      setTailgateOpen(false);
                      setFrameIndex(Number(e.target.value));
                    }}
                    aria-label="Rotate Honda ALPHA 360 degrees"
                    className="flex-1 h-2 accent-[#b91c1c] cursor-pointer"
                  />
                  <span className="text-[10px] font-mono opacity-45">350°</span>
                </div>
              )}
            </div>

            {/* Clean Bottom Camera Presets + Paint Swatches */}
            <div className="space-y-3 mt-2">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {VIEW_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    aria-pressed={activePresetId === preset.id}
                    className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                      activePresetId === preset.id
                        ? isLightStage
                          ? "bg-[#14161b] text-white border-[#14161b]"
                          : "bg-[#e4b04a] text-[#07090d] border-[#e4b04a]"
                        : isLightStage
                        ? "bg-white/85 border-black/12 text-[#14161b]/75 hover:text-[#14161b]"
                        : "bg-white/5 border-white/10 text-white/75 hover:text-white"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div
                className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isLightStage
                    ? "bg-white/85 border-black/10"
                    : "bg-white/[0.03] border-white/10"
                }`}
              >
                <div>
                  <span
                    className={`text-[10px] font-mono uppercase tracking-[0.18em] block ${
                      isLightStage ? "text-black/50" : "text-white/45"
                    }`}
                  >
                    {lfpXrayOpen ? currentPreset.caption : "Click Paint Swatch"}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold">{activeColor.name}</span>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {alphaModel.colors.map((col, idx) => (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      title={col.name}
                      aria-label={col.name}
                      aria-pressed={selectedColorIdx === idx}
                      className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a]"
                    >
                      <span
                        className={`w-7 h-7 rounded-full border-2 transition-transform block ${
                          selectedColorIdx === idx
                            ? "border-[#b91c1c] ring-2 ring-[#b91c1c]/35 scale-110"
                            : isLightStage
                            ? "border-black/20 hover:scale-105"
                            : "border-white/25 hover:scale-105"
                        }`}
                        style={{
                          background: col.roofHex
                            ? `linear-gradient(135deg, ${col.roofHex} 45%, ${col.hex} 48%)`
                            : col.hex,
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ACT 2: VEYRA ELECTRIC–INSPIRED ARCHITECTURE DECK ("BUILT TO EVERY ANGLE") */}
      <section
        ref={archSectionRef}
        className="relative rounded-3xl overflow-hidden border border-white/10 text-white py-14 px-5 sm:px-8 shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
        style={{
          background:
            "radial-gradient(circle at 50% 54%, #31353e 0%, #14161b 46%, #090a0d 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto">
          {/* Veyra Signature Symmetric Centered Headline */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            className="text-center mb-10 sm:mb-12"
          >
            <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-white/55 block">
              From the Floor Up • Honda Battery & EV Lineage
            </span>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mt-1.5 text-white">
              Built to Every Angle
            </h2>
          </motion.div>

          {/* 3-Column Symmetric Veyra Architecture Layout: Left 3 Cards | Center Floating Skateboard Cutout | Right 3 Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-5">
            {/* LEFT 3 CARDS */}
            <div className="lg:col-span-4 space-y-4 order-2 lg:order-1">
              {VEYRA_LEFT_CARDS.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ delay: shouldReduceMotion ? 0 : idx * 0.08 }}
                    whileHover={shouldReduceMotion ? undefined : { y: -3, borderColor: "rgba(255,255,255,0.28)" }}
                    className="rounded-2xl bg-white/[0.045] backdrop-blur-md border border-white/10 p-5 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center mb-3 text-[#e4b04a]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-white">{card.title}</h3>
                    <p className="text-xs text-white/60 mt-1.5 leading-relaxed">{card.desc}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* CENTER FLOATING SKATEBOARD EV PLATFORM CUTOUT */}
            <motion.div
              style={shouldReduceMotion ? undefined : { y: archParallaxY }}
              className="lg:col-span-4 order-1 lg:order-2 flex flex-col items-center justify-center py-4 relative"
            >
              <div
                className="w-72 h-72 rounded-full absolute pointer-events-none blur-3xl opacity-35"
                style={{
                  background: "radial-gradient(circle, rgba(56,189,248,0.55), transparent 70%)",
                }}
              />
              <motion.img
                src="media/alpha/arch-platform-cutout.webp"
                alt="Honda ALPHA 51.3 kWh LFP Skateboard Platform & 3-in-1 e-Axle"
                animate={shouldReduceMotion ? undefined : { y: [0, -8, 0] }}
                transition={
                  shouldReduceMotion
                    ? undefined
                    : { duration: 5.5, ease: "easeInOut", repeat: Infinity }
                }
                className="relative z-10 w-full max-w-[380px] lg:max-w-full object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.85)]"
              />
              <span className="relative z-10 mt-3 px-3 py-1 rounded-full bg-white/[0.06] border border-white/12 text-[10px] font-mono uppercase tracking-[0.18em] text-[#e4b04a]">
                Actual HCIL ALPHA Skateboard Cutaway
              </span>
            </motion.div>

            {/* RIGHT 3 CARDS */}
            <div className="lg:col-span-4 space-y-4 order-3">
              {VEYRA_RIGHT_CARDS.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ delay: shouldReduceMotion ? 0 : idx * 0.08 }}
                    whileHover={shouldReduceMotion ? undefined : { y: -3, borderColor: "rgba(255,255,255,0.28)" }}
                    className="rounded-2xl bg-white/[0.045] backdrop-blur-md border border-white/10 p-5 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center mb-3 text-[#e4b04a]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-white">{card.title}</h3>
                    <p className="text-xs text-white/60 mt-1.5 leading-relaxed">{card.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* EXPANDABLE FULL TECHNICAL SPEC DRAWER (Keeps main layout super clean!) */}
      <AnimatePresence>
        {specsExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSpecsExpanded(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Honda ALPHA Full Specifications"
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0b101b] text-white p-5 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 mb-5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-sky-400">
                    Verified HCIL Factory Sheet
                  </span>
                  <h3 className="text-xl font-bold mt-0.5">Honda ALPHA Full Specifications</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSpecsExpanded(false)}
                  aria-label="Close specifications sheet"
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {ALPHA_TECH_SPEC_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveSpecTab(tab.key)}
                    aria-pressed={activeSpecTab === tab.key}
                    className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4b04a] ${
                      activeSpecTab === tab.key
                        ? "bg-[#e4b04a] text-[#07090d] border-[#e4b04a]"
                        : "bg-white/5 border-white/10 text-white/75 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] divide-y divide-white/10">
                {activeSpecObj.rows.map(([label, val]) => (
                  <div
                    key={label}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                  >
                    <span className="font-mono text-white/55">{label}</span>
                    <span className="font-medium sm:text-right">{val}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between text-[11px] text-white/50">
                <span>Source: virtualshowroom.hondacarindia.com</span>
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
