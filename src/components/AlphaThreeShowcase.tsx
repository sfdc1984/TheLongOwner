import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import {
  Zap,
  BatteryCharging,
  ShieldCheck,
  Layers,
  Eye,
  Gauge,
  Sparkles,
  ExternalLink,
  Check,
  SlidersHorizontal,
} from "lucide-react";
import {
  HONDA_INDIA_LINEUP,
  ALPHA_PRICING_GRADES,
  ALPHA_SENSING_SUITE,
  ALPHA_TECH_SPEC_TABS,
} from "../data/hondaCatalogData";

type AlphaCameraPreset = "stance" | "front-visor" | "xray-battery" | "boot-chassis" | "top-aero";

interface PresetConfig {
  id: AlphaCameraPreset;
  label: string;
  sublabel: string;
  camPos: [number, number, number];
  target: [number, number, number];
  xray: boolean;
}

const CAMERA_PRESETS: PresetConfig[] = [
  {
    id: "stance",
    label: "Hero 3/4 Stance",
    sublabel: "Sculpted EV SUV Silhouette",
    camPos: [5.4, 2.2, 6.2],
    target: [0, 0.75, 0],
    xray: false,
  },
  {
    id: "front-visor",
    label: "Aero Light Bar",
    sublabel: "Illuminated H + Pixel DRLs",
    camPos: [0.3, 1.45, 6.4],
    target: [0, 0.9, 1.4],
    xray: false,
  },
  {
    id: "xray-battery",
    label: "51.3 kWh LFP X-Ray",
    sublabel: "Liquid-Cooled IP67/IPX9K Floor Pack",
    camPos: [4.6, 3.6, 4.4],
    target: [0, 0.42, 0],
    xray: true,
  },
  {
    id: "boot-chassis",
    label: "548 L Boot & Rear",
    sublabel: "Expandable to 1,220 L + Disc Brakes",
    camPos: [-4.8, 2.1, -5.6],
    target: [0, 0.85, -0.3],
    xray: false,
  },
  {
    id: "top-aero",
    label: "Floating Roof & Wheelbase",
    sublabel: "4,359 mm Length • 2,660 mm Wheelbase",
    camPos: [0.1, 7.2, 2.1],
    target: [0, 0.6, 0],
    xray: true,
  },
];

export function AlphaThreeShowcase() {
  const alphaModel = HONDA_INDIA_LINEUP[0];
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedGradeIdx, setSelectedGradeIdx] = useState(2); // Ultra highlighted
  const [baasMode, setBaasMode] = useState(false);
  const [monthlyKm, setMonthlyKm] = useState(1200);
  const [stageMode, setStageMode] = useState<"webgl" | "official">("webgl");
  const [cameraPreset, setCameraPreset] = useState<AlphaCameraPreset>("stance");
  const [activeSpecTab, setActiveSpecTab] = useState(ALPHA_TECH_SPEC_TABS[0].key);
  const [activeChargeMode, setActiveChargeMode] = useState<"dc90" | "ac11" | "ac7" | "portable">("dc90");

  const activeColor = alphaModel.colors[selectedColorIdx] ?? alphaModel.colors[0];
  const activeGrade = ALPHA_PRICING_GRADES[selectedGradeIdx] ?? ALPHA_PRICING_GRADES[2];
  const presetObj = CAMERA_PRESETS.find((p) => p.id === cameraPreset) ?? CAMERA_PRESETS[0];

  const mountRef = useRef<HTMLDivElement>(null);
  const paintMaterialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const roofMaterialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const batteryGroupRef = useRef<THREE.Group | null>(null);
  const bodyShellRef = useRef<THREE.Group | null>(null);
  const wheelsRef = useRef<THREE.Group[]>([]);
  const cameraTargetGoal = useRef({
    pos: new THREE.Vector3(...CAMERA_PRESETS[0].camPos),
    lookAt: new THREE.Vector3(...CAMERA_PRESETS[0].target),
  });
  const dragRotationRef = useRef({ yaw: 0, isDragging: false, lastX: 0 });
  const xrayGoalRef = useRef(0);

  // Sync camera preset & xray goal into Three.js animation loop
  useEffect(() => {
    cameraTargetGoal.current = {
      pos: new THREE.Vector3(...presetObj.camPos),
      lookAt: new THREE.Vector3(...presetObj.target),
    };
    xrayGoalRef.current = presetObj.xray ? 1 : 0;
  }, [presetObj]);

  // Sync paint + roof color live into WebGL materials
  useEffect(() => {
    if (paintMaterialRef.current) {
      paintMaterialRef.current.color.set(activeColor.hex);
    }
    if (roofMaterialRef.current) {
      roofMaterialRef.current.color.set(activeColor.roofHex ?? activeColor.hex);
    }
  }, [activeColor]);

  // Initialize Three.js WebGL interactive Honda ALPHA stage
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060912);
    scene.fog = new THREE.FogExp2(0x060912, 0.045);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS[0].camPos);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Showroom studio lighting rig
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x38bdf8, 4.5, 18);
    cyanRim.position.set(-4.5, 2.6, 3.8);
    scene.add(cyanRim);

    const warmRim = new THREE.PointLight(0xf59e0b, 2.4, 16);
    warmRim.position.set(5, 1.8, -5);
    scene.add(warmRim);

    // Illuminated EV pedestal ring + grid floor
    const grid = new THREE.GridHelper(28, 34, 0x1e3a5f, 0x0f172a);
    grid.position.y = 0;
    scene.add(grid);

    const ringGeo = new THREE.RingGeometry(2.75, 2.86, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.015;
    scene.add(ring);

    const innerRingGeo = new THREE.RingGeometry(2.4, 2.43, 80);
    const innerRing = new THREE.Mesh(
      innerRingGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.25,
      })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.016;
    scene.add(innerRing);

    // Car master pivot
    const carRoot = new THREE.Group();
    scene.add(carRoot);

    // 1. UNDERFLOOR SKATEBOARD CHASSIS & 51.3 kWh LFP BATTERY PACK
    const batteryGroup = new THREE.Group();
    batteryGroupRef.current = batteryGroup;
    carRoot.add(batteryGroup);

    const trayGeo = new THREE.BoxGeometry(1.75, 0.16, 2.75);
    const trayMat = new THREE.MeshStandardMaterial({
      color: 0x0b1628,
      metalness: 0.7,
      roughness: 0.25,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
    });
    const tray = new THREE.Mesh(trayGeo, trayMat);
    tray.position.set(0, 0.36, 0);
    batteryGroup.add(tray);

    // Prismatic LFP Cell Modules (10 illuminated cyan bars)
    for (let i = -4; i <= 4; i++) {
      const cell = new THREE.Mesh(
        new THREE.BoxGeometry(1.48, 0.06, 0.18),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 1.5,
        })
      );
      cell.position.set(0, 0.45, i * 0.27);
      batteryGroup.add(cell);
    }

    // Front E-Axle Motor block (121 kW)
    const motorMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.72, 24),
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.6,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    motorMesh.rotation.z = Math.PI / 2;
    motorMesh.position.set(0, 0.42, 1.48);
    batteryGroup.add(motorMesh);

    // 2. SCULPTED HONDA ALPHA EV CROSSOVER BODY SHELL
    const bodyShell = new THREE.Group();
    bodyShellRef.current = bodyShell;
    carRoot.add(bodyShell);

    const paintMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(alphaModel.colors[0].hex),
      metalness: 0.42,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 1,
    });
    paintMaterialRef.current = paintMat;

    const roofMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(alphaModel.colors[0].roofHex ?? alphaModel.colors[0].hex),
      metalness: 0.35,
      roughness: 0.15,
      clearcoat: 1.0,
      transparent: true,
      opacity: 1,
    });
    roofMaterialRef.current = roofMat;

    const trimBlackMat = new THREE.MeshStandardMaterial({
      color: 0x0d1016,
      metalness: 0.25,
      roughness: 0.45,
      transparent: true,
      opacity: 1,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x080e1a,
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.42,
      transparent: true,
      opacity: 0.9,
    });

    // Lower bumper & aero skirt cladding
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.28, 4.32), trimBlackMat);
    skirt.position.set(0, 0.48, 0);
    bodyShell.add(skirt);

    // Main sculpted lower body fuselage (extruded EV profile along Z)
    const lowerBodyGeo = new THREE.BoxGeometry(1.9, 0.62, 4.24);
    const lowerBody = new THREE.Mesh(lowerBodyGeo, paintMat);
    lowerBody.position.set(0, 0.88, 0);
    bodyShell.add(lowerBody);

    // Aerodynamic sloped front hood
    const hoodGeo = new THREE.BoxGeometry(1.84, 0.22, 1.32);
    const hood = new THREE.Mesh(hoodGeo, paintMat);
    hood.position.set(0, 1.15, 1.42);
    hood.rotation.x = 0.12;
    bodyShell.add(hood);

    // Upper cabin greenhouse (dual-tone Crystal Black / body color)
    const cabinGeo = new THREE.BoxGeometry(1.66, 0.46, 2.38);
    const cabinGlass = new THREE.Mesh(cabinGeo, glassMat);
    cabinGlass.position.set(0, 1.38, -0.22);
    bodyShell.add(cabinGlass);

    // Crisp CAD Wireframe Outlines revealed during X-Ray presets
    const wireframeMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
    });
    const addEdge = (geo: THREE.BufferGeometry, parentMesh: THREE.Mesh) => {
      const edges = new THREE.EdgesGeometry(geo);
      const line = new THREE.LineSegments(edges, wireframeMat);
      parentMesh.add(line);
    };
    addEdge(lowerBodyGeo, lowerBody);
    addEdge(hoodGeo, hood);
    addEdge(cabinGeo, cabinGlass);

    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 2.12), roofMat);
    roofCap.position.set(0, 1.63, -0.25);
    bodyShell.add(roofCap);

    // Rear fastback hatch spoiler
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.36), roofMat);
    spoiler.position.set(0, 1.59, -1.52);
    spoiler.rotation.x = -0.18;
    bodyShell.add(spoiler);

    // Front Gloss Black Visor Grille + Full-Width Signature Light Bar + H Logo Glow
    const frontVisor = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.36, 0.08), trimBlackMat);
    frontVisor.position.set(0, 0.96, 2.13);
    bodyShell.add(frontVisor);

    const lightMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const upperLightBar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.035, 0.04), lightMat);
    upperLightBar.position.set(0, 1.11, 2.165);
    bodyShell.add(upperLightBar);

    const drlLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.045), lightMat);
    drlLeft.position.set(-0.78, 0.96, 2.165);
    bodyShell.add(drlLeft);

    const drlRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.045), lightMat);
    drlRight.position.set(0.78, 0.96, 2.165);
    bodyShell.add(drlRight);

    // Center illuminated H badge block
    const hBadge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.05), lightMat);
    hBadge.position.set(0, 0.96, 2.168);
    bodyShell.add(hBadge);

    // Rear full-width Crimson LED Tail Bar
    const tailBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.055, 0.05),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    tailBar.position.set(0, 1.12, -2.14);
    bodyShell.add(tailBar);

    // Side Aero Mirrors
    [-1, 1].forEach((side) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.14), paintMat);
      mirror.position.set(side * 1.0, 1.24, 0.75);
      bodyShell.add(mirror);
    });

    // 4 Aero 18-inch 5-Spoke Wheels
    wheelsRef.current = [];
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111419, roughness: 0.75 });
    const alloyMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      metalness: 0.88,
      roughness: 0.18,
    });
    const wheelCoords: [number, number][] = [
      [-0.94, 1.38],
      [0.94, 1.38],
      [-0.94, -1.38],
      [0.94, -1.38],
    ];
    wheelCoords.forEach(([wx, wz]) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(wx, 0.37, wz);

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.24, 32), tireMat);
      tire.rotation.z = Math.PI / 2;
      wGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.255, 16), alloyMat);
      rim.rotation.z = Math.PI / 2;
      wGroup.add(rim);

      carRoot.add(wGroup);
      wheelsRef.current.push(wGroup);
    });

    // Mouse / touch drag orbit controls
    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      dragRotationRef.current.isDragging = true;
      dragRotationRef.current.lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRotationRef.current.isDragging) return;
      const dx = e.clientX - dragRotationRef.current.lastX;
      dragRotationRef.current.lastX = e.clientX;
      dragRotationRef.current.yaw += dx * 0.008;
    };
    const onPointerUp = () => {
      dragRotationRef.current.isDragging = false;
    };
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    let rafId = 0;
    let currentXray = 0;
    const lookTarget = new THREE.Vector3(...CAMERA_PRESETS[0].target);

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      // Smoothly interpolate camera & target
      camera.position.lerp(cameraTargetGoal.current.pos, 0.075);
      lookTarget.lerp(cameraTargetGoal.current.lookAt, 0.075);
      camera.lookAt(lookTarget);

      // Gentle auto-turntable when not dragging
      if (!dragRotationRef.current.isDragging) {
        dragRotationRef.current.yaw += 0.0024;
      }
      carRoot.rotation.y = dragRotationRef.current.yaw;

      // Spin aero wheels slowly & pulse battery telemetry
      wheelsRef.current.forEach((w) => {
        w.rotation.x += 0.015;
      });

      currentXray += (xrayGoalRef.current - currentXray) * 0.08;
      const targetOpacity = 1 - currentXray * 0.8;
      paintMat.opacity = targetOpacity;
      roofMat.opacity = targetOpacity;
      trimBlackMat.opacity = targetOpacity;
      wireframeMat.opacity = currentXray * 0.65;
      trayMat.emissiveIntensity = 0.55 + currentXray * 1.45;

      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.dispose();
    };
  }, [stageMode]);

  const activeSpecObj =
    ALPHA_TECH_SPEC_TABS.find((t) => t.key === activeSpecTab) ?? ALPHA_TECH_SPEC_TABS[0];

  const baasMonthlyEstimate = Math.round(monthlyKm * 3.89);

  return (
    <section className="relative rounded-3xl overflow-hidden border border-white/12 bg-[#060912] text-[#eef2f7] shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
      {/* Subtle EV Cyan Radial Aurora Backdrop */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 65% 50% at 32% 20%, rgba(56,189,248,0.14), transparent 70%), radial-gradient(ellipse 55% 45% at 80% 75%, rgba(220,38,38,0.08), transparent 70%)",
        }}
      />

      {/* TOP STAGE HEADER + GRADE & BAAS PRICING BAR */}
      <div className="relative z-10 p-6 sm:p-8 border-b border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-300 text-[10px] font-mono uppercase tracking-[0.2em]">
              Transformed 3D EV Concept Studio
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/65 text-[10px] font-mono uppercase tracking-[0.18em]">
              51.3 kWh LFP • 502 km MIDC
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Honda ALPHA <span className="text-sky-400 font-light">Spatial Showroom</span>
          </h2>
          <p className="text-xs sm:text-sm text-white/60 mt-1 max-w-2xl">
            Reimagined for dealership showroom floors: switch effortlessly between an interactive
            WebGL 3D X-Ray chassis rig and official paint studio renders — complete with live BaaS
            pricing and Honda SENSING telemetry.
          </p>
        </div>

        {/* Grade & Pricing Switcher */}
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              {ALPHA_PRICING_GRADES.map((g, idx) => (
                <button
                  key={g.grade}
                  type="button"
                  onClick={() => setSelectedGradeIdx(idx)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    selectedGradeIdx === idx
                      ? "bg-sky-400 text-[#060912]"
                      : "bg-white/5 text-white/70 hover:text-white"
                  }`}
                >
                  {g.grade}
                </button>
              ))}
            </div>
            <div className="flex items-baseline gap-2">
              <motion.span
                key={`${activeGrade.grade}-${baasMode}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl sm:text-3xl font-bold font-mono text-white"
              >
                {baasMode ? activeGrade.baasUpfront : activeGrade.standardPrice}
              </motion.span>
              <span className="text-[11px] font-mono text-white/50">
                {baasMode ? `+ ${activeGrade.baasPerKm} Battery` : "Ex-showroom"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setBaasMode((v) => !v)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              baasMode
                ? "bg-emerald-500/15 border-emerald-400/50 text-emerald-300"
                : "bg-white/5 border-white/15 text-white/80 hover:border-sky-400/50"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{baasMode ? "BaaS Mode Active" : "Compare w/ BaaS"}</span>
          </button>
        </div>
      </div>

      {/* MAIN STAGE GRID: LEFT INTERACTIVE 3D / OFFICIAL STUDIO, RIGHT CONTROLS */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT: 3D WEBGL + OFFICIAL RENDER VIEWPORT */}
        <div className="lg:col-span-8 p-4 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
          {/* Stage View Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="inline-flex p-1 rounded-full bg-white/5 border border-white/10">
              <button
                type="button"
                onClick={() => setStageMode("webgl")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  stageMode === "webgl"
                    ? "bg-sky-400 text-[#060912]"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>3D WebGL X-Ray Rig</span>
              </button>
              <button
                type="button"
                onClick={() => setStageMode("official")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  stageMode === "official"
                    ? "bg-sky-400 text-[#060912]"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Official 8-Color Renders</span>
              </button>
            </div>

            <span className="text-[11px] font-mono text-white/50">
              {stageMode === "webgl"
                ? "Drag 3D viewport to orbit • Select camera presets below"
                : `Official HCIL Exterior • ${activeColor.name}`}
            </span>
          </div>

          {/* Interactive Viewport */}
          <div className="relative w-full h-[360px] sm:h-[450px] rounded-2xl overflow-hidden border border-white/10 bg-[#050810]">
            {stageMode === "webgl" ? (
              <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center relative p-6 overflow-hidden"
                style={{
                  background: `radial-gradient(ellipse 75% 60% at 50% 60%, ${activeColor.hex}35 0%, #090d16 65%, #050810 100%)`,
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeColor.image}
                    src={activeColor.image}
                    alt={`Honda ALPHA in ${activeColor.name}`}
                    initial={{ opacity: 0, scale: 0.94, x: 24 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.96, x: -24 }}
                    transition={{ type: "spring", stiffness: 220, damping: 24 }}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.85)] relative z-10"
                  />
                </AnimatePresence>
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur border border-white/15 text-xs font-medium text-white">
                    {activeColor.name}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-sky-400/20 border border-sky-400/40 text-xs font-mono text-sky-300">
                    165 PS • 196 Nm FWD
                  </span>
                </div>
              </div>
            )}

            {/* Top-left floating telemetry HUD inside viewport */}
            <div className="absolute top-3 left-3 pointer-events-none flex flex-wrap gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-black/65 backdrop-blur border border-white/10 text-[11px] font-mono">
                <span className="text-sky-400">RANGE</span>{" "}
                <strong className="text-white">502 km</strong>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-black/65 backdrop-blur border border-white/10 text-[11px] font-mono">
                <span className="text-emerald-400">DC FAST</span>{" "}
                <strong className="text-white">90 kW • 32m</strong>
              </div>
            </div>
          </div>

          {/* Bottom Camera Presets (WebGL) + Paint Selector */}
          <div className="mt-4 space-y-4">
            {stageMode === "webgl" && (
              <div className="flex flex-wrap gap-2">
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCameraPreset(preset.id)}
                    className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      cameraPreset === preset.id
                        ? "bg-sky-400/15 border-sky-400 text-white"
                        : "bg-white/[0.03] border-white/10 text-white/65 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <div className="text-xs font-semibold flex items-center gap-1.5">
                      <span>{preset.label}</span>
                      {preset.xray && (
                        <span className="px-1.5 py-0.2 rounded bg-sky-400/20 text-sky-300 text-[9px] font-mono">
                          X-RAY
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-white/45">{preset.sublabel}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Official 8-Color Palette Bar */}
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/45 block">
                  Official HCIL Paint Palette (Updates 3D + Official Studio)
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white">
                  {activeColor.name}
                </span>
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
                        ? "border-sky-400 scale-115 shadow-[0_0_16px_rgba(56,189,248,0.5)]"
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

        {/* RIGHT: DEALERSHIP GRADE SPECS, BAAS SIMULATOR & CHARGING CURVE */}
        <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between gap-6 bg-white/[0.02]">
          {/* Active Grade Key Features */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-sky-400">
                Honda ALPHA {activeGrade.grade} Highlights
              </span>
              <Sparkles className="w-4 h-4 text-sky-400" />
            </div>
            <ul className="space-y-2.5">
              {activeGrade.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-white/80">
                  <Check className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive BaaS Running Cost Calculator */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold flex items-center gap-1.5 text-white">
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                Dealership BaaS Estimator
              </span>
              <span className="text-xs font-mono text-emerald-400">
                {monthlyKm.toLocaleString("en-IN")} km / mo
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
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="mt-2.5 flex items-center justify-between text-xs">
              <span className="text-white/55">Est. Battery Rental (@ ₹3.89/km):</span>
              <strong className="font-mono text-white">
                ₹ {baasMonthlyEstimate.toLocaleString("en-IN")} / mo
              </strong>
            </div>
          </div>

          {/* 90 kW Charging Speed Interactive Card */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold flex items-center gap-1.5 text-white">
                <BatteryCharging className="w-4 h-4 text-sky-400" />
                CCS2 Charge Speed Benchmarks
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mb-3">
              {(
                [
                  { id: "dc90", label: "90 kW DC Fast", time: "~32 min", span: "15% → 80%", pct: 80 },
                  { id: "ac11", label: "11 kW 3-Phase", time: "~5 hours", span: "15% → 100%", pct: 100 },
                  { id: "ac7", label: "7.4 kW Wall-Box", time: "~7 hours", span: "15% → 100%", pct: 100 },
                  { id: "portable", label: "3.3 kW P-EVSE", time: "~16 hours", span: "15% → 100%", pct: 100 },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveChargeMode(c.id)}
                  className={`p-2 rounded-xl border text-left cursor-pointer transition-all ${
                    activeChargeMode === c.id
                      ? "bg-sky-400/15 border-sky-400 text-white"
                      : "bg-white/[0.02] border-white/10 text-white/60 hover:text-white"
                  }`}
                >
                  <div className="text-[11px] font-semibold">{c.label}</div>
                  <div className="text-[10px] font-mono text-sky-300">{c.time}</div>
                </button>
              ))}
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                key={activeChargeMode}
                initial={{ width: "15%" }}
                animate={{ width: activeChargeMode === "dc90" ? "80%" : "100%" }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-sky-400 to-emerald-400"
              />
            </div>
            <p className="text-[11px] text-white/55 mt-2">
              {activeChargeMode === "dc90"
                ? "90 kW / 250A CCS2 Combo replenishes 15% to 80% in approx. 32 minutes for NH44 coffee stops."
                : activeChargeMode === "ac11"
                ? "Optional 11 kW 230V / 16Ax3 Three-Phase AC box charges 15% to 100% in ~5 hours."
                : activeChargeMode === "ac7"
                ? "Optional 7.4 kW 230V / 32Ax1 Single-Phase AC box charges 15% to 100% in ~7 hours."
                : "Provided 3.3 kW 230V / 14.3A portable charger for standard overnight plugs (~16 hours)."}
            </p>
          </div>

          {/* Official Virtual Showroom Deep Link */}
          <div className="flex flex-wrap gap-2">
            <a
              href={alphaModel.virtualShowroomUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 px-4 rounded-full bg-white text-[#060912] text-xs font-bold uppercase tracking-[0.14em] hover:bg-sky-300 transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <span>Compare Official VR</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: VERIFIED TECH SPECS MATRIX + 9-FUNCTION HONDA SENSING */}
      <div className="relative z-10 border-t border-white/10 p-6 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-8 bg-[#070b14]">
        {/* Official Technical Spec Inspector */}
        <div className="xl:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-mono uppercase tracking-[0.18em] text-sky-400 flex items-center gap-2">
              <Gauge className="w-4 h-4" />
              Verified Honda ALPHA Engineering Specs
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {ALPHA_TECH_SPEC_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveSpecTab(tab.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors border ${
                  activeSpecTab === tab.key
                    ? "bg-sky-400 text-[#060912] border-sky-400"
                    : "bg-white/5 text-white/70 border-white/10 hover:text-white"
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
                <span className="text-white/55 font-mono">{label}</span>
                <span className="text-white font-medium sm:text-right">{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 9-Function Honda SENSING ADAS Matrix */}
        <div className="xl:col-span-6">
          <h3 className="text-sm font-mono uppercase tracking-[0.18em] text-[#e4b04a] flex items-center gap-2 mb-4">
            <ShieldCheck className="w-4 h-4" />
            Honda SENSING 9-Layer ADAS Radar & Camera Suite
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {ALPHA_SENSING_SUITE.map((adas) => (
              <motion.div
                key={adas.code}
                whileHover={{ y: -3, borderColor: "rgba(56,189,248,0.5)" }}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-3 transition-colors"
              >
                <span className="text-[10px] font-mono font-bold text-sky-400 tracking-widest">
                  {adas.code}
                </span>
                <h4 className="text-xs font-semibold text-white mt-0.5 leading-snug">
                  {adas.name}
                </h4>
                <p className="text-[11px] text-white/55 mt-1 leading-relaxed">{adas.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
