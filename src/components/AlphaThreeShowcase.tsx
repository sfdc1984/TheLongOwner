import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import {
  Zap,
  BatteryCharging,
  ShieldCheck,
  Gauge,
  Sparkles,
  ExternalLink,
  Check,
  SlidersHorizontal,
  Play,
  Pause,
  RotateCw,
  Sun,
  Moon,
  Layers,
  X,
} from "lucide-react";
import {
  HONDA_INDIA_LINEUP,
  ALPHA_PRICING_GRADES,
  ALPHA_SENSING_SUITE,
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
    caption: "4,359 mm overall length • 2,660 mm flat-floor wheelbase • flush door handles",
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
    caption: "Sculpted rear fenders with ventilated C-pillar sail & integrated roof spoiler",
  },
];

const ARCH_RENDERS = [
  {
    id: "platform",
    label: "Skateboard EV Chassis",
    image: "media/alpha/arch-platform.png",
    spec: "121 kW [165 PS] Front E-Axle + MacPherson Strut + 51.3 kWh LFP Pack",
  },
  {
    id: "pack",
    label: "51.3 kWh LFP Pack",
    image: "media/alpha/arch-battery-pack.png",
    spec: "502 km MIDC Range • IP67 / IPX9K Sealed • 90 kW DC 15–80% in ~32 min",
  },
  {
    id: "structure",
    label: "G-CON Battery Armour",
    image: "media/alpha/arch-battery-structure.png",
    spec: "Reinforced Multi-Path Cross-Member Underfloor Impact Cage",
  },
];

function LfpBatteryOverlay({
  frameIndex,
  active,
  isLightStage,
}: {
  frameIndex: number;
  active: boolean;
  isLightStage: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const yawGoalRef = useRef(0);
  const pulseMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const hvMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  // Sync Three.js platform yaw cleanly with Honda's 360 frame index (frame 33 = front +Z, frame 05 = nose left -X)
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

    // Real-car millimeter calibrated studio camera matching Honda ALPHA 1080x405 (4.359m length, 2.660m wheelbase)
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

    const ambient = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambient);

    const topLight = new THREE.DirectionalLight(0xe0f2fe, 2.4);
    topLight.position.set(3, 8, 5);
    scene.add(topLight);

    const underGlow = new THREE.PointLight(0x0ea5e9, 4.5, 10);
    underGlow.position.set(0, 0.7, 0.4);
    scene.add(underGlow);

    const rig = new THREE.Group();
    // Ground plane sits at y = 0; wheel hubs at y = 0.35; LFP floorpack sits low at y = 0.24 inside lower sill
    rig.position.set(0, 0, 0);
    scene.add(rig);

    // 1. Aluminum Prismatic 51.3 kWh LFP Battery Enclosure Tray (spans full underfloor bay between 2.66m axles)
    const trayMat = new THREE.MeshStandardMaterial({
      color: isLightStage ? 0x334155 : 0x64748b,
      metalness: 0.8,
      roughness: 0.28,
    });
    const baseTray = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.12, 2.12), trayMat);
    baseTray.position.set(0, 0.24, -0.02);
    rig.add(baseTray);

    // Protective outer side rocker rails (IP67 / IPX9K armored perimeter flush with lower sill cladding)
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

    // Cross-member thermal ribs + 10 glowing Prismatic LFP Cell Modules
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

    // Center spine Structural Divider
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.8,
      roughness: 0.2,
    });
    const centerSpine = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.035, 0.08), spineMat);
    centerSpine.position.set(0, 0.35, 0.02);
    rig.add(centerSpine);

    // 2. Front 121 kW [165 PS] E-Axle Motor + Inverter (+Z is nose forward at +1.33m front axle)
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

    // High-Voltage Orange Busbars linking LFP Pack -> Front Inverter -> CCS2 Charge Port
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

    // CCS2 Charge Port Conduit line toward front-left fender
    const ccsLine = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 12), hvMat);
    ccsLine.rotation.z = Math.PI / 2;
    ccsLine.position.set(-0.44, 0.44, 1.36);
    rig.add(ccsLine);

    // Front & Rear Axle Tubes + Rotor Rings aligned to real 2.660m wheelbase (±1.33m) & 1.55m track (±0.775m)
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

      // Wrap-aware spherical shortest interpolation to follow frame changes smoothly
      const delta = Math.atan2(
        Math.sin(yawGoalRef.current - currentYaw),
        Math.cos(yawGoalRef.current - currentYaw)
      );
      currentYaw += delta * 0.32;
      rig.rotation.y = currentYaw;

      if (pulseMatRef.current) {
        pulseMatRef.current.emissiveIntensity = 1.15 + Math.sin(t * 3.0) * 0.4;
      }
      if (hvMatRef.current) {
        hvMatRef.current.emissiveIntensity = 1.0 + Math.cos(t * 4.2) * 0.45;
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
    <div
      ref={containerRef}
      className="absolute inset-0 z-10 pointer-events-none"
      aria-hidden="true"
    />
  );
}

export function AlphaThreeShowcase() {
  const alphaModel = HONDA_INDIA_LINEUP[0];
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedGradeIdx, setSelectedGradeIdx] = useState(2); // Ultra highlighted
  const [baasMode, setBaasMode] = useState(false);
  const [monthlyKm, setMonthlyKm] = useState(1200);
  const [studioTheme, setStudioTheme] = useState<"parcmoor" | "midnight">("parcmoor");

  // 360 turntable state
  const [frameIndex, setFrameIndex] = useState(0);
  const [isAutoSpinning, setIsAutoSpinning] = useState(true);
  const [activePresetId, setActivePresetId] = useState<AlphaPresetId>("hero-34");

  // X-Ray Translucent Battery Platform Overlay state
  const [lfpXrayOpen, setLfpXrayOpen] = useState(false);
  const [shellOpacity, setShellOpacity] = useState(38); // 38% translucent car shell when LFP X-Ray active
  const [cutawayModalOpen, setCutawayModalOpen] = useState(false);
  const [archRenderIdx, setArchRenderIdx] = useState(0);

  // Bottom engineering tabs
  const [activeSpecTab, setActiveSpecTab] = useState(ALPHA_TECH_SPEC_TABS[0].key);
  const [activeChargeMode, setActiveChargeMode] = useState<"dc90" | "ac11" | "ac7" | "portable">("dc90");

  const dragRef = useRef<{ active: boolean; startX: number; accum: number }>({
    active: false,
    startX: 0,
    accum: 0,
  });
  const tweenTimerRef = useRef<number | null>(null);

  const activeColor = alphaModel.colors[selectedColorIdx] ?? alphaModel.colors[0];
  const activeSlug = activeColor.slug ?? "moonlit-white-black-roof";
  const activeGrade = ALPHA_PRICING_GRADES[selectedGradeIdx] ?? ALPHA_PRICING_GRADES[2];
  const currentPreset = VIEW_PRESETS.find((p) => p.id === activePresetId) ?? VIEW_PRESETS[0];
  const isLightStage = studioTheme === "parcmoor";

  // Preload all 36 frames whenever color changes
  useEffect(() => {
    for (let i = 0; i < 36; i++) {
      const img = new Image();
      img.src = `media/alpha360/${activeSlug}/${String(i).padStart(2, "0")}.webp`;
    }
  }, [activeSlug]);

  // Continuous smooth 360 rotation
  useEffect(() => {
    if (!isAutoSpinning) return;
    const id = window.setInterval(() => {
      if (!dragRef.current.active) {
        setFrameIndex((prev) => (prev + 1) % 36);
      }
    }, 150);
    return () => window.clearInterval(id);
  }, [isAutoSpinning]);

  const selectPreset = (preset: ViewPreset) => {
    setActivePresetId(preset.id);
    if (tweenTimerRef.current) {
      window.clearInterval(tweenTimerRef.current);
      tweenTimerRef.current = null;
    }

    setIsAutoSpinning(false);
    const target = preset.frame;
    tweenTimerRef.current = window.setInterval(() => {
      setFrameIndex((curr) => {
        if (curr === target) {
          if (tweenTimerRef.current) {
            window.clearInterval(tweenTimerRef.current);
            tweenTimerRef.current = null;
          }
          return curr;
        }
        const diffCW = (target - curr + 36) % 36;
        const diffCCW = (curr - target + 36) % 36;
        return diffCW <= diffCCW ? (curr + 1) % 36 : (curr - 1 + 36) % 36;
      });
    }, 32);
  };

  useEffect(() => {
    return () => {
      if (tweenTimerRef.current) window.clearInterval(tweenTimerRef.current);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsAutoSpinning(false);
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
        // ignore if already released
      }
    }
  };

  const currentFrameSrc = `media/alpha360/${activeSlug}/${String(frameIndex).padStart(2, "0")}.webp`;
  const activeSpecObj =
    ALPHA_TECH_SPEC_TABS.find((t) => t.key === activeSpecTab) ?? ALPHA_TECH_SPEC_TABS[0];
  const baasMonthlyEstimate = Math.round(monthlyKm * 3.89);

  return (
    <section
      className={`relative rounded-3xl overflow-hidden border transition-colors duration-500 shadow-[0_30px_90px_rgba(0,0,0,0.45)] ${
        isLightStage
          ? "bg-[#f5f2eb] text-[#14161b] border-black/10"
          : "bg-[#080c15] text-[#eef2f7] border-white/12"
      }`}
    >
      {/* Top Studio Header Bar */}
      <div
        className={`px-6 sm:px-8 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${
          isLightStage ? "border-black/10 bg-[#ebe7de]/75" : "border-white/10 bg-white/[0.02]"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] font-semibold ${
              isLightStage
                ? "bg-[#14161b] text-[#f5f2eb]"
                : "bg-sky-500/15 border border-sky-400/40 text-sky-300"
            }`}
          >
            360° Original Honda ALPHA Experience
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-[0.16em] ${
              isLightStage ? "bg-black/8 text-black/70" : "bg-white/5 text-white/65"
            }`}
          >
            36 Angles × 8 Paints + Synchronized 3D LFP X-Ray
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setStudioTheme((t) => (t === "parcmoor" ? "midnight" : "parcmoor"))
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              isLightStage
                ? "bg-white border-black/15 text-[#14161b] hover:bg-black/5 shadow-xs"
                : "bg-white/5 border-white/15 text-white hover:border-sky-400/50"
            }`}
          >
            {isLightStage ? (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span>Midnight Atelier</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" />
                <span>Gallery Daylight</span>
              </>
            )}
          </button>

          <a
            href={alphaModel.virtualShowroomUrl}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              isLightStage
                ? "bg-[#14161b] text-white hover:bg-[#b91c1c]"
                : "bg-white text-[#080c15] hover:bg-sky-300"
            }`}
          >
            <span>Compare Official VR</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* MAIN SPLIT STAGE */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div
          className={`lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5 border-b lg:border-b-0 lg:border-r ${
            isLightStage ? "border-black/10" : "border-white/10"
          }`}
        >
          <div>
            <span
              className={`text-[11px] font-mono uppercase tracking-[0.18em] ${
                isLightStage ? "text-[#9a5c13]" : "text-[#e4b04a]"
              }`}
            >
              In the Showroom • Flagship EV SUV
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
              2026 Honda ALPHA
            </h2>
            <p
              className={`text-xs sm:text-sm mt-1.5 ${
                isLightStage ? "text-black/65" : "text-white/65"
              }`}
            >
              {activeColor.name} • 18&quot; Aero-Blade Alloys • Illuminated Visor Grille
            </p>

            {/* Quick Spec Pills */}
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

            {/* Grade Selector */}
            <div className="mt-5">
              <span
                className={`text-[10px] font-mono uppercase tracking-[0.16em] block mb-2 ${
                  isLightStage ? "text-black/55" : "text-white/50"
                }`}
              >
                Switch Grade
              </span>
              <div className="grid grid-cols-3 gap-2">
                {ALPHA_PRICING_GRADES.map((g, idx) => (
                  <button
                    key={g.grade}
                    type="button"
                    onClick={() => setSelectedGradeIdx(idx)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-left ${
                      selectedGradeIdx === idx
                        ? isLightStage
                          ? "bg-[#14161b] text-white border-[#14161b] shadow-sm"
                          : "bg-sky-400 text-[#080c15] border-sky-400"
                        : isLightStage
                        ? "bg-white/80 border-black/12 text-[#14161b] hover:border-black/35"
                        : "bg-white/[0.03] border-white/12 text-white/75 hover:border-white/30"
                    }`}
                  >
                    <div className="font-bold">{g.grade}</div>
                    <div className="text-[10px] font-mono opacity-80">{g.standardPrice}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Twin Purchase Option Cards */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBaasMode(false)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  !baasMode
                    ? isLightStage
                      ? "bg-white border-[#14161b] ring-2 ring-[#14161b]/15 shadow-sm"
                      : "bg-white/[0.08] border-sky-400"
                    : isLightStage
                    ? "bg-white/65 border-black/12 hover:bg-white"
                    : "bg-white/[0.02] border-white/10 hover:border-white/25"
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
                  Ex-showroom {activeGrade.grade} • Battery included
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBaasMode(true)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  baasMode
                    ? isLightStage
                      ? "bg-white border-[#c26e12] ring-2 ring-[#c26e12]/20 shadow-sm"
                      : "bg-emerald-500/12 border-emerald-400"
                    : isLightStage
                    ? "bg-white/65 border-black/12 hover:bg-white"
                    : "bg-white/[0.02] border-white/10 hover:border-white/25"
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
                  Upfront + {activeGrade.baasPerKm} Battery EMI
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <ul className="space-y-1.5">
              {activeGrade.highlights.map((item) => (
                <li
                  key={item}
                  className={`flex items-start gap-2 text-xs ${
                    isLightStage ? "text-black/80" : "text-white/80"
                  }`}
                >
                  <Check
                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                      isLightStage ? "text-[#b91c1c]" : "text-sky-400"
                    }`}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div
              className={`rounded-2xl border p-3.5 ${
                isLightStage
                  ? "bg-white/80 border-black/10"
                  : "bg-white/[0.03] border-white/10"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5 text-xs">
                <span className="font-semibold flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                  Monthly BaaS Usage Estimator
                </span>
                <span className="font-mono font-bold text-emerald-700">
                  {monthlyKm.toLocaleString("en-IN")} km/mo → ₹{" "}
                  {baasMonthlyEstimate.toLocaleString("en-IN")}
                </span>
              </div>
              <input
                type="range"
                min={400}
                max={3000}
                step={100}
                value={monthlyKm}
                onChange={(e) => setMonthlyKm(Number(e.target.value))}
                aria-label="Estimated monthly distance in kilometers"
                className="w-full accent-[#14161b] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: REAL ROTATING HONDA ALPHA WITH TRANSLUCENT LFP X-RAY MODE */}
        <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between relative">
          {/* Top Controls Row: Spin + Angle Readout + LFP Platform X-Ray Button */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAutoSpinning((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  isAutoSpinning
                    ? isLightStage
                      ? "bg-[#14161b] text-white border-[#14161b]"
                      : "bg-sky-400 text-[#080c15] border-sky-400"
                    : isLightStage
                    ? "bg-white border-black/15 text-[#14161b]"
                    : "bg-white/5 border-white/15 text-white"
                }`}
              >
                {isAutoSpinning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Auto-Spinning 360°</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Resume 360° Spin</span>
                  </>
                )}
              </button>

              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono ${
                  isLightStage ? "bg-black/6 text-black/65" : "bg-white/5 text-white/60"
                }`}
              >
                <RotateCw className="w-3 h-3" />
                <span>{String(frameIndex * 10).padStart(3, "0")}° • Drag to Orbit</span>
              </span>
            </div>

            {/* LFP Platform X-Ray Toggle Pill right at top-right of car stage */}
            <button
              type="button"
              onClick={() => setLfpXrayOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer shadow-sm ${
                lfpXrayOpen
                  ? "bg-sky-500 text-white border-sky-400 shadow-[0_0_20px_rgba(14,165,233,0.45)]"
                  : isLightStage
                  ? "bg-white border-sky-600/40 text-sky-700 hover:bg-sky-50"
                  : "bg-sky-500/15 border-sky-400/50 text-sky-300 hover:bg-sky-500/25"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{lfpXrayOpen ? "51.3 kWh LFP Platform: ON" : "51.3 kWh LFP Platform"}</span>
            </button>
          </div>

          {/* CENTER STAGE: Locked 8:3 wrapper aligning 3D LFP Battery inside translucent real Honda ALPHA */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative flex-1 min-h-[270px] sm:min-h-[340px] flex flex-col items-center justify-center select-none cursor-grab active:cursor-grabbing py-2"
          >
            <div className="relative w-full max-w-[740px] aspect-[8/3] mx-auto flex items-center justify-center">
              {/* Studio floor glow / battery illumination ring */}
              <div
                className="w-4/5 h-14 rounded-[100%] absolute bottom-1 pointer-events-none blur-md transition-all duration-300"
                style={{
                  opacity: lfpXrayOpen ? 0.72 : 0.42,
                  background: lfpXrayOpen
                    ? "radial-gradient(ellipse at center, rgba(14,165,233,0.45), transparent 72%)"
                    : isLightStage
                    ? "radial-gradient(ellipse at center, rgba(20,22,27,0.34), transparent 72%)"
                    : `radial-gradient(ellipse at center, ${activeColor.hex}55, transparent 72%)`,
                }}
              />

              {/* Layer 1: Synchronized 3D 51.3 kWh LFP Skateboard Battery & E-Axle (spins identically with Honda ALPHA) */}
              <LfpBatteryOverlay
                frameIndex={frameIndex}
                active={lfpXrayOpen}
                isLightStage={isLightStage}
              />

              {/* Layer 2: Real Original Honda ALPHA Photo Shell (translucent when LFP Platform is ON) */}
              <img
                src={currentFrameSrc}
                alt={`Honda ALPHA in ${activeColor.name} — angle ${frameIndex * 10}°`}
                draggable={false}
                style={{
                  opacity: lfpXrayOpen ? shellOpacity / 100 : 1,
                }}
                className={`relative z-20 w-full h-full object-contain pointer-events-none transition-opacity duration-300 ${
                  lfpXrayOpen ? "drop-shadow-[0_0_12px_rgba(14,165,233,0.35)]" : ""
                }`}
              />
            </div>

            {/* Opacity Slider + Cutaway Reference Strip when LFP Platform X-Ray is active */}
            <AnimatePresence>
              {lfpXrayOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className={`relative z-30 mt-2 w-full max-w-xl rounded-2xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 ${
                    isLightStage
                      ? "bg-white/90 border-sky-600/25 shadow-sm"
                      : "bg-[#0c1628]/90 border-sky-400/35"
                  }`}
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                    <span className="text-[11px] font-mono font-semibold text-sky-600 whitespace-nowrap">
                      Shell Opacity: {shellOpacity}%
                    </span>
                    <input
                      type="range"
                      min={15}
                      max={75}
                      step={1}
                      value={shellOpacity}
                      onChange={(e) => setShellOpacity(Number(e.target.value))}
                      aria-label="Adjust car body shell transparency"
                      className="flex-1 h-1.5 accent-sky-500 cursor-pointer"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setCutawayModalOpen(true)}
                    className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/40 text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500 hover:text-white transition-colors cursor-pointer"
                  >
                    Inspect Official LFP Cutaway Renders
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 360° Scrubber below stage */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="relative z-20 w-full max-w-sm mt-3 px-4 flex items-center gap-3"
            >
              <span className="text-[10px] font-mono opacity-45">0°</span>
              <input
                type="range"
                min={0}
                max={35}
                value={frameIndex}
                onChange={(e) => {
                  setIsAutoSpinning(false);
                  setFrameIndex(Number(e.target.value));
                }}
                aria-label="Rotate Honda ALPHA 360 degrees"
                className="flex-1 h-1 accent-[#b91c1c] cursor-pointer"
              />
              <span className="text-[10px] font-mono opacity-45">350°</span>
            </div>
          </div>

          {/* BOTTOM CONTROLS: 1. Camera Preset Pills + 2. Paint Swatches */}
          <div className="space-y-3 mt-2">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {VIEW_PRESETS.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                      active
                        ? isLightStage
                          ? "bg-[#14161b] text-white border-[#14161b] shadow-sm"
                          : "bg-sky-400 text-[#080c15] border-sky-400"
                        : isLightStage
                        ? "bg-white/85 border-black/12 text-[#14161b]/75 hover:text-[#14161b] hover:border-black/30"
                        : "bg-white/5 border-white/10 text-white/75 hover:text-white hover:border-white/25"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              {/* Dedicated 51.3 kWh LFP Platform X-Ray Toggle alongside preset row */}
              <button
                type="button"
                onClick={() => setLfpXrayOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                  lfpXrayOpen
                    ? "bg-sky-500 text-white border-sky-400 shadow-sm"
                    : isLightStage
                    ? "bg-sky-50 border-sky-600/35 text-sky-700 hover:bg-sky-100"
                    : "bg-sky-500/15 border-sky-400/40 text-sky-300 hover:bg-sky-500/25"
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>{lfpXrayOpen ? "LFP X-Ray ON" : "51.3 kWh LFP X-Ray"}</span>
              </button>
            </div>

            <p
              className={`text-center text-[11px] font-mono ${
                isLightStage ? "text-black/55" : "text-white/55"
              }`}
            >
              {lfpXrayOpen
                ? "Translucent body reveals 51.3 kWh Prismatic LFP Pack, Front 121 kW E-Axle & Orange HV Busbars spinning in sync"
                : currentPreset.caption}
            </p>

            {/* Official 8-Color Paint Selector Bar */}
            <div
              className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isLightStage
                  ? "bg-white/85 border-black/10 shadow-xs"
                  : "bg-white/[0.03] border-white/10"
              }`}
            >
              <div>
                <span
                  className={`text-[10px] font-mono uppercase tracking-[0.18em] block ${
                    isLightStage ? "text-black/50" : "text-white/45"
                  }`}
                >
                  Change Spinning Car Colour (All 8 Official HCIL Paints)
                </span>
                <span className="text-xs sm:text-sm font-semibold">{activeColor.name}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {alphaModel.colors.map((col, idx) => (
                  <button
                    key={col.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    title={col.name}
                    aria-label={col.name}
                    className={`w-8 h-8 rounded-full border-2 relative overflow-hidden cursor-pointer transition-transform ${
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
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER DECK: VERIFIED ENGINEERING SPECS + CCS2 CHARGING + 9-FUNCTION HONDA SENSING */}
      <div
        className={`border-t p-6 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-8 ${
          isLightStage ? "border-black/10 bg-[#ece8df]" : "border-white/10 bg-[#060911]"
        }`}
      >
        <div className="xl:col-span-6 space-y-6">
          <div>
            <h3
              className={`text-sm font-mono uppercase tracking-[0.18em] flex items-center gap-2 mb-3 ${
                isLightStage ? "text-[#9a5c13]" : "text-sky-400"
              }`}
            >
              <Gauge className="w-4 h-4" />
              Verified Honda ALPHA Technical Matrix
            </h3>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {ALPHA_TECH_SPEC_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveSpecTab(tab.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors border ${
                    activeSpecTab === tab.key
                      ? isLightStage
                        ? "bg-[#14161b] text-white border-[#14161b]"
                        : "bg-sky-400 text-[#080c15] border-sky-400"
                      : isLightStage
                      ? "bg-white/75 border-black/10 text-black/70 hover:text-black"
                      : "bg-white/5 border-white/10 text-white/70 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              className={`rounded-2xl border divide-y ${
                isLightStage
                  ? "border-black/10 bg-white/80 divide-black/10"
                  : "border-white/10 bg-white/[0.03] divide-white/10"
              }`}
            >
              {activeSpecObj.rows.map(([label, val]) => (
                <div
                  key={label}
                  className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <span
                    className={`font-mono ${isLightStage ? "text-black/55" : "text-white/55"}`}
                  >
                    {label}
                  </span>
                  <span className="font-medium sm:text-right">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 ${
              isLightStage ? "bg-white/80 border-black/10" : "bg-white/[0.03] border-white/10"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <BatteryCharging className="w-4 h-4 text-[#b91c1c]" />
                CCS2 Charge Speed Simulator
              </span>
              <Sparkles className="w-3.5 h-3.5 opacity-60" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-3">
              {(
                [
                  { id: "dc90", label: "90 kW DC", time: "~32 min" },
                  { id: "ac11", label: "11 kW 3-Ph", time: "~5 hours" },
                  { id: "ac7", label: "7.4 kW AC", time: "~7 hours" },
                  { id: "portable", label: "3.3 kW P-EVSE", time: "~16 hrs" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveChargeMode(c.id)}
                  className={`p-2 rounded-xl border text-left cursor-pointer transition-all ${
                    activeChargeMode === c.id
                      ? isLightStage
                        ? "bg-[#14161b] text-white border-[#14161b]"
                        : "bg-sky-400/20 border-sky-400 text-white"
                      : isLightStage
                      ? "bg-[#f5f2eb] border-black/10 text-black/70"
                      : "bg-white/[0.02] border-white/10 text-white/60"
                  }`}
                >
                  <div className="text-[11px] font-semibold">{c.label}</div>
                  <div className="text-[10px] font-mono opacity-80">{c.time}</div>
                </button>
              ))}
            </div>
            <div
              className={`h-2 rounded-full overflow-hidden ${
                isLightStage ? "bg-black/10" : "bg-white/10"
              }`}
            >
              <motion.div
                key={activeChargeMode}
                initial={{ width: "15%" }}
                animate={{ width: activeChargeMode === "dc90" ? "80%" : "100%" }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-[#b91c1c] to-emerald-500"
              />
            </div>
          </div>
        </div>

        <div className="xl:col-span-6">
          <h3
            className={`text-sm font-mono uppercase tracking-[0.18em] flex items-center gap-2 mb-3 ${
              isLightStage ? "text-[#b91c1c]" : "text-[#e4b04a]"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Honda SENSING 9-Layer ADAS Radar & Camera Suite
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {ALPHA_SENSING_SUITE.map((adas) => (
              <motion.div
                key={adas.code}
                whileHover={{ y: -3 }}
                className={`rounded-xl border p-3 transition-colors ${
                  isLightStage
                    ? "bg-white/80 border-black/10 hover:border-black/30"
                    : "bg-white/[0.03] border-white/10 hover:border-sky-400/50"
                }`}
              >
                <span
                  className={`text-[10px] font-mono font-bold tracking-widest ${
                    isLightStage ? "text-[#b91c1c]" : "text-sky-400"
                  }`}
                >
                  {adas.code}
                </span>
                <h4 className="text-xs font-semibold mt-0.5 leading-snug">{adas.name}</h4>
                <p
                  className={`text-[11px] mt-1 leading-relaxed ${
                    isLightStage ? "text-black/60" : "text-white/55"
                  }`}
                >
                  {adas.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* OPTIONAL OFFICIAL HCIL CUTAWAY RENDERS MODAL */}
      <AnimatePresence>
        {cutawayModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCutawayModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-3xl border border-white/15 bg-[#0b1f3b] text-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-sky-300 block">
                    Official Honda ALPHA Engineering Renders
                  </span>
                  <h4 className="text-xl font-bold">{ARCH_RENDERS[archRenderIdx].label}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setCutawayModalOpen(false)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {ARCH_RENDERS.map((r, idx) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setArchRenderIdx(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      archRenderIdx === idx
                        ? "bg-sky-400 text-[#061224]"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <div className="bg-[#061327] rounded-2xl p-4 flex items-center justify-center">
                <img
                  src={ARCH_RENDERS[archRenderIdx].image}
                  alt={ARCH_RENDERS[archRenderIdx].label}
                  className="max-h-80 w-auto object-contain rounded-xl"
                />
              </div>

              <p className="text-xs font-mono text-sky-200 mt-4">
                {ARCH_RENDERS[archRenderIdx].spec}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
