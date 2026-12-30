import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Eye, Compass, Gauge, Activity } from "lucide-react";

interface DiagramProps {
  compact?: boolean;
  layout?: "stacked" | "split";
  footer?: ReactNode;
}

/**
 * Interactive Animated Engineering Diagrams for DriveLab & Telemetry:
 * 1. Bonnet Flanks Sightline Simulator (animated truck clearance / lane-edge FOV)
 * 2. H-Point Posture Vector Comparison (Elevate H-Point vs Upright Chair SUV)
 * 3. Live Sweeping Honda Elevate MID Gauge Cluster (0 -> 80 km/h, 20.2 km/l)
 */
export function HPointDiagram({ compact = false, layout = "stacked", footer }: DiagramProps) {
  const [postureMode, setPostureMode] = useState<"elevate" | "upright">("elevate");

  const svgStage = (
    <div className="rounded-xl bg-[#05080d] border border-white/10 overflow-hidden p-2.5 h-full flex items-center">
      <svg viewBox="0 0 320 185" className="w-full h-auto block">
          {/* Floor & Pedal */}
          <line x1="20" y1="158" x2="300" y2="158" stroke="#334155" strokeWidth="3" />
          <line x1="255" y1="158" x2="275" y2="128" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />

          {/* Seat Base */}
          <motion.path
            initial={{ d: "M 65 128 L 135 128 L 62 72" }}
            animate={{
              d:
                postureMode === "elevate"
                  ? "M 65 128 L 135 128 L 62 72"
                  : "M 65 102 L 130 102 L 70 48",
            }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            fill="none"
            stroke="#475569"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Steering Wheel */}
          <line x1="215" y1="88" x2="242" y2="108" stroke="#64748b" strokeWidth="4" />
          <line x1="206" y1="98" x2="224" y2="78" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />

          {/* Driver Skeleton Vectors (Torso -> Hip -> Knee -> Ankle) */}
          <motion.path
            initial={{ d: "M 82 54 L 96 112 L 176 114 L 252 148" }}
            animate={{
              d:
                postureMode === "elevate"
                  ? "M 82 54 L 96 112 L 176 114 L 252 148"
                  : "M 84 36 L 92 88 L 164 96 L 246 148",
            }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            fill="none"
            stroke={postureMode === "elevate" ? "#34A853" : "#EA4335"}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Hip H-Point Node */}
          <motion.circle
            initial={{ cx: 96, cy: 112 }}
            animate={{
              cx: postureMode === "elevate" ? 96 : 92,
              cy: postureMode === "elevate" ? 112 : 88,
            }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            r="7"
            fill="#ffd100"
          />
          <motion.text
            initial={{ x: 96, y: 142 }}
            animate={{
              x: postureMode === "elevate" ? 96 : 92,
              y: postureMode === "elevate" ? 142 : 122,
            }}
            fill="#ffd100"
            fontSize="10"
            fontFamily="JetBrains Mono, ui-monospace, monospace"
            textAnchor="middle"
          >
            H-POINT
          </motion.text>

          {/* Head */}
          <motion.circle
            initial={{ cx: 80, cy: 38 }}
            animate={{
              cx: postureMode === "elevate" ? 80 : 84,
              cy: postureMode === "elevate" ? 38 : 22,
            }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            r="11"
            fill={postureMode === "elevate" ? "#34A853" : "#EA4335"}
          />

          {/* Status label */}
          <text
            x="160"
            y="18"
            fill={postureMode === "elevate" ? "#34A853" : "#EA4335"}
            fontSize="9.5"
            fontFamily="JetBrains Mono, ui-monospace, monospace"
            fontWeight="bold"
            textAnchor="middle"
          >
            {postureMode === "elevate"
              ? "RELAXED KNEE ANGLE • ILLUSTRATIVE"
              : "STEEPER ANKLE FLEX • ILLUSTRATIVE"}
          </text>
      </svg>
    </div>
  );

  const controls = (
    <div className="inline-flex rounded-full bg-white/5 border border-white/10 p-0.5 shrink-0 self-start">
      <button
        type="button"
        onClick={() => setPostureMode("elevate")}
        className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
          postureMode === "elevate"
            ? "bg-[#e4b04a] text-[#07090d]"
            : "text-white/70 hover:text-white"
        }`}
      >
        Elevate
      </button>
      <button
        type="button"
        onClick={() => setPostureMode("upright")}
        className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
          postureMode === "upright"
            ? "bg-[#EA4335] text-white"
            : "text-white/70 hover:text-white"
        }`}
      >
        Chair SUV
      </button>
    </div>
  );

  const description = (
    <p className="text-xs sm:text-sm text-[#a5b2c2] leading-relaxed">
      {postureMode === "elevate"
        ? "Felt like sedan-natural pedal reach with elevated SUV sightlines — shoulders and ankles stayed comfortable across the 7h 34m stint. (Illustrative sketch, not a CAD measurement.)"
        : "Tall upright chair-style seating typically places hips higher above the pedals, which can feel stiffer over multi-hour highway runs. (Illustrative sketch, not a CAD measurement.)"}
    </p>
  );

  if (layout === "split") {
    return (
      <div className="rounded-2xl bg-[#141b24] border border-white/10 p-4 sm:p-5 grid md:grid-cols-12 gap-5 items-stretch">
        <div className="md:col-span-7">{svgStage}</div>
        <div className="md:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#58a6ff]">
                <Compass className="w-3.5 h-3.5" />
                <span>Interactive Companion Diagram</span>
              </div>
              <h3 className="text-lg font-semibold text-white mt-1">
                H-Point Ergonomic Geometry
              </h3>
            </div>
            {controls}
            {description}
          </div>
          {footer && <div className="pt-3 border-t border-white/10">{footer}</div>}
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? "rounded-2xl bg-[#070a0f] border border-white/10 p-3.5 space-y-3"
          : "rounded-3xl bg-[#111722] border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4"
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#58a6ff]">
            <Compass className="w-3.5 h-3.5" />
            <span>{compact ? "Illustrative Posture Sketch" : "Interactive Diagram 02"}</span>
          </div>
          <h3 className={`${compact ? "text-sm" : "text-base"} font-semibold text-white mt-0.5`}>
            H-Point Ergonomic Geometry
          </h3>
        </div>
        {controls}
      </div>

      {svgStage}
      {description}
    </div>
  );
}

export function BonnetSightlineDiagram({ compact = false, layout = "stacked", footer }: DiagramProps) {
  const [passingTruck, setPassingTruck] = useState(true);

  const svgStage = (
    <div className="rounded-xl bg-[#05080d] border border-white/10 overflow-hidden p-2.5 h-full flex items-center">
      <svg viewBox="0 0 320 185" className="w-full h-auto block">
          {/* Sky & Horizon */}
          <rect width="320" height="82" fill="#0d1522" />
          <rect y="82" width="320" height="103" fill="#171d27" />
          {/* Highway Lanes */}
          <polygon points="115,82 205,82 310,185 10,185" fill="#1d2430" />
          <line
            x1="160"
            y1="82"
            x2="160"
            y2="185"
            stroke="#e4b04a"
            strokeWidth="2"
            strokeDasharray="8 8"
          />
          {/* Passing Truck on Left Lane */}
          <motion.g
            animate={{
              x: passingTruck ? 0 : -45,
              opacity: passingTruck ? 1 : 0.25,
            }}
            transition={{ type: "spring", stiffness: 90, damping: 16 }}
          >
            <rect x="65" y="45" width="44" height="44" rx="4" fill="#d97706" />
            <rect x="70" y="51" width="34" height="18" rx="2" fill="#fbbf24" opacity="0.35" />
            <rect x="69" y="87" width="8" height="6" rx="1" fill="#111" />
            <rect x="97" y="87" width="8" height="6" rx="1" fill="#111" />
          </motion.g>

          {/* Glowing Sightline Cones from Elevate Bonnet Flanks */}
          <motion.line
            x1="92"
            y1="158"
            x2="112"
            y2="82"
            stroke="#58a6ff"
            strokeWidth="2"
            strokeDasharray="4 4"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 2.2 }}
          />
          <motion.line
            x1="228"
            y1="158"
            x2="245"
            y2="82"
            stroke="#58a6ff"
            strokeWidth="2"
            strokeDasharray="4 4"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 2.2, delay: 0.4 }}
          />

          {/* Clearance Gap Indicator */}
          {passingTruck && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <line x1="109" y1="95" x2="128" y2="95" stroke="#34A853" strokeWidth="2.5" />
              <text x="118" y="108" fill="#34A853" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono, ui-monospace, monospace">
                SAFE MARGIN
              </text>
            </motion.g>
          )}

          {/* White Elevate Sculpted Hood */}
          <path
            d="M 55 185 L 82 145 Q 160 138 238 145 L 265 185 Z"
            fill="#e2e8f0"
          />
          {/* Raised Twin Bonnet Flank Ridges */}
          <path d="M 88 185 L 95 147" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <path d="M 232 185 L 225 147" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <circle cx="95" cy="147" r="4" fill="#ffd100" />
          <circle cx="225" cy="147" r="4" fill="#ffd100" />
      </svg>
    </div>
  );

  const controls = (
    <button
      type="button"
      onClick={() => setPassingTruck((v) => !v)}
      className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-[11px] font-semibold text-white hover:border-[#e4b04a] transition-colors cursor-pointer shrink-0 self-start"
    >
      {passingTruck ? "Truck Pass" : "Open Lane"}
    </button>
  );

  const description = (
    <p className="text-xs sm:text-sm text-[#a5b2c2] leading-relaxed">
      Raised twin hood ridges help project your forward sightlines, making left-front
      clearance easier to judge alongside NH 44 haulers. (Illustrative sketch.)
    </p>
  );

  if (layout === "split") {
    return (
      <div className="rounded-2xl bg-[#141b24] border border-white/10 p-4 sm:p-5 grid md:grid-cols-12 gap-5 items-stretch">
        <div className="md:col-span-7">{svgStage}</div>
        <div className="md:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#e4b04a]">
                <Eye className="w-3.5 h-3.5" />
                <span>Interactive Companion Diagram</span>
              </div>
              <h3 className="text-lg font-semibold text-white mt-1">
                Bonnet Flanks Sightline
              </h3>
            </div>
            {controls}
            {description}
          </div>
          {footer && <div className="pt-3 border-t border-white/10">{footer}</div>}
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? "rounded-2xl bg-[#070a0f] border border-white/10 p-3.5 space-y-3"
          : "rounded-3xl bg-[#111722] border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4"
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#e4b04a]">
            <Eye className="w-3.5 h-3.5" />
            <span>{compact ? "Interactive Sightline Sketch" : "Interactive Diagram 01"}</span>
          </div>
          <h3 className={`${compact ? "text-sm" : "text-base"} font-semibold text-white mt-0.5`}>
            Bonnet Flanks Sightline
          </h3>
        </div>
        {controls}
      </div>

      {svgStage}
      {description}
    </div>
  );
}

export function MidClusterDiagram({ compact = false, layout = "stacked", footer }: DiagramProps) {
  const [clusterMode, setClusterMode] = useState<"eco" | "sport">("eco");

  const speed = clusterMode === "eco" ? 80 : 78;
  const rpmRatio = clusterMode === "eco" ? 0.22 : 0.36; // D cruise vs S pass hold
  const speedAngle = -125 + (speed / 180) * 250;
  const rpmAngle = -125 + rpmRatio * 250;
  const avgMileage = clusterMode === "eco" ? "20.2" : "19.2";
  const odoText = clusterMode === "eco" ? "023949 km" : "024241 km";

  const svgStage = (
    <div className="rounded-xl bg-[#05070b] border border-white/10 overflow-hidden p-2.5 h-full flex items-center">
      <svg viewBox="0 0 320 185" className="w-full h-auto block">
          {/* Left Tachometer Dial */}
          <circle cx="82" cy="96" r="56" fill="none" stroke="#1e293b" strokeWidth="6" />
          <circle
            cx="82"
            cy="96"
            r="56"
            fill="none"
            stroke={clusterMode === "eco" ? "#34A853" : "#f59e0b"}
            strokeWidth="4"
            strokeDasharray="240"
            strokeDashoffset="90"
            transform="rotate(140 82 96)"
            opacity="0.7"
          />
          <text x="82" y="84" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono, ui-monospace, monospace">
            AVG FUEL
          </text>
          <text x="82" y="102" fill="#ffffff" fontSize="15" fontWeight="bold" textAnchor="middle" fontFamily="JetBrains Mono, ui-monospace, monospace">
            {avgMileage}
          </text>
          <text x="82" y="114" fill="#34A853" fontSize="8.5" textAnchor="middle" fontFamily="JetBrains Mono, ui-monospace, monospace">
            km/l
          </text>

          {/* Tachometer Needle (pivoted exactly around 82, 96) */}
          <g transform="translate(82, 96)">
            <motion.g
              animate={{ rotate: rpmAngle }}
              transition={{ type: "spring", stiffness: 70, damping: 14 }}
            >
              <line x1="0" y1="-26" x2="0" y2="-50" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
            </motion.g>
          </g>
          <circle cx="82" cy="96" r="4" fill="#cbd5e1" opacity="0.25" />

          {/* Center Digital Speed Readout */}
          <text x="160" y="76" fill="#ffffff" fontSize="30" fontWeight="bold" textAnchor="middle" fontFamily="Inter, system-ui, sans-serif">
            {speed}
          </text>
          <text x="160" y="92" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="JetBrains Mono, ui-monospace, monospace">
            km/h
          </text>
          <rect
            x="146"
            y="108"
            width="28"
            height="20"
            rx="5"
            fill={clusterMode === "eco" ? "#14532d" : "#78350f"}
          />
          <text
            x="160"
            y="122"
            fill={clusterMode === "eco" ? "#4ade80" : "#fbbf24"}
            fontSize="12"
            fontWeight="bold"
            textAnchor="middle"
            fontFamily="JetBrains Mono, ui-monospace, monospace"
          >
            {clusterMode === "eco" ? "D" : "S"}
          </text>
          <text x="160" y="148" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono, ui-monospace, monospace">
            {odoText}
          </text>

          {/* Right Speedometer Dial */}
          <circle cx="238" cy="96" r="56" fill="none" stroke="#1e293b" strokeWidth="6" />
          <circle
            cx="238"
            cy="96"
            r="56"
            fill="none"
            stroke="#58a6ff"
            strokeWidth="3.5"
            strokeDasharray="240"
            strokeDashoffset="110"
            transform="rotate(140 238 96)"
            opacity="0.45"
          />
          <g transform="translate(238, 96)">
            <motion.g
              animate={{ rotate: speedAngle }}
              transition={{ type: "spring", stiffness: 70, damping: 14 }}
            >
              <line x1="0" y1="0" x2="0" y2="-48" stroke="#58a6ff" strokeWidth="2.5" strokeLinecap="round" />
            </motion.g>
          </g>
          <circle cx="238" cy="96" r="5" fill="#58a6ff" />
          <text x="238" y="138" fill="#64748b" fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono, ui-monospace, monospace">
            0 — 180 km/h
          </text>
      </svg>
    </div>
  );

  const controls = (
    <div className="inline-flex rounded-full bg-white/5 border border-white/10 p-0.5 shrink-0 self-start">
      <button
        type="button"
        onClick={() => setClusterMode("eco")}
        className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
          clusterMode === "eco"
            ? "bg-[#34A853] text-white"
            : "text-white/70 hover:text-white"
        }`}
      >
        D • Cruise
      </button>
      <button
        type="button"
        onClick={() => setClusterMode("sport")}
        className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
          clusterMode === "sport"
            ? "bg-[#f59e0b] text-[#07090d]"
            : "text-white/70 hover:text-white"
        }`}
      >
        S • Pass
      </button>
    </div>
  );

  const description = (
    <p className="text-xs sm:text-sm text-[#a5b2c2] leading-relaxed flex items-start gap-2">
      <Activity className="w-3.5 h-3.5 text-[#34A853] shrink-0 mt-1" />
      <span>
        Compare logged <strong>D • Cruise</strong> (80 km/h, 20.2 km/l, 023949 km) vs{" "}
        <strong>S • Pass</strong> (78 km/h, 19.2 km/l, 024241 km) from the actual MID photos.
      </span>
    </p>
  );

  if (layout === "split") {
    return (
      <div className="rounded-2xl bg-[#141b24] border border-white/10 p-4 sm:p-5 grid md:grid-cols-12 gap-5 items-stretch">
        <div className="md:col-span-7">{svgStage}</div>
        <div className="md:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#34A853]">
                <Gauge className="w-3.5 h-3.5" />
                <span>Interactive Companion Diagram</span>
              </div>
              <h3 className="text-lg font-semibold text-white mt-1">
                Live MID Cruise Telemetry
              </h3>
            </div>
            {controls}
            {description}
          </div>
          {footer && <div className="pt-3 border-t border-white/10">{footer}</div>}
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? "rounded-2xl bg-[#070a0f] border border-white/10 p-3.5 space-y-3"
          : "rounded-3xl bg-[#111722] border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4"
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#34A853]">
            <Gauge className="w-3.5 h-3.5" />
            <span>{compact ? "Interactive MID Sketch" : "Interactive Diagram 03"}</span>
          </div>
          <h3 className={`${compact ? "text-sm" : "text-base"} font-semibold text-white mt-0.5`}>
            Live MID Cruise Telemetry
          </h3>
        </div>
        {controls}
      </div>

      {svgStage}
      {description}
    </div>
  );
}

export function DriveLabDiagrams() {
  return (
    <div className="grid lg:grid-cols-3 gap-5 pt-4">
      <BonnetSightlineDiagram />
      <HPointDiagram />
      <MidClusterDiagram />
    </div>
  );
}
