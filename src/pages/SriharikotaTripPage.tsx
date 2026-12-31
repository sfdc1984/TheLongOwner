import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Compass,
  Clock,
  Fuel,
  Gauge,
  Rocket,
  Film,
  Image as ImageIcon,
  MapPin,
  Maximize2,
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Youtube,
  Globe2,
  Move,
  Receipt,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Layers,
  Check,
  Mountain,
} from "lucide-react";
import {
  VIKRAM1_EXPEDITION_META,
  SRIHARIKOTA_CHAPTERS,
  LAUNCH_SEQUENCE_STEPS,
  RECEIPTS_AND_TOLLS,
  SITE_GALLERY_FRAMES,
  type TimeOfDayMood,
} from "../data/isroTripData";
import { SriharikotaThreeScene } from "../components/SriharikotaThreeScene";
import {
  playIvtecIgnition,
  playIvtecCruisePull,
  silenceIvtecAudio,
} from "../utils/ivtecAudio";

interface SriharikotaTripPageProps {
  onNavigateHome: () => void;
}

const MOOD_GLOW: Record<TimeOfDayMood, string> = {
  evening:
    "radial-gradient(ellipse 80% 50% at 25% 15%, rgba(251, 146, 60, 0.14), transparent 68%)",
  morning:
    "radial-gradient(ellipse 80% 50% at 65% 18%, rgba(56, 189, 248, 0.15), transparent 68%)",
  launch:
    "radial-gradient(ellipse 80% 50% at 50% 18%, rgba(249, 115, 22, 0.18), transparent 68%)",
  afternoon:
    "radial-gradient(ellipse 80% 50% at 35% 15%, rgba(45, 212, 191, 0.14), transparent 68%)",
};

const MOOD_TAG: Record<TimeOfDayMood, string> = {
  evening: "Late Evening Highway Mood",
  morning: "Early Morning Coastal Air",
  launch: "Ignition & Liftoff Atmospheric Peak",
  afternoon: "Warm Afternoon NH 71 Bypass",
};

const ELEVATION_PROFILE_NODES = [
  { x: 40, y: 22, city: "Bengaluru", elev: "920m", metric: "1:48 PM Start", chapterId: "evening-run" },
  { x: 185, y: 36, city: "Palamaner", elev: "680m", metric: "20.7 km/l", chapterId: "evening-run" },
  { x: 335, y: 70, city: "Renigunta", elev: "110m", metric: "20.9 km/l Peak", chapterId: "evening-run" },
  { x: 480, y: 82, city: "Srikalahasti", elev: "28m", metric: "7:33 AM Coast", chapterId: "morning-coast" },
  { x: 640, y: 88, city: "SDSC SHAR", elev: "4m", metric: "Vikram-1 Liftoff", chapterId: "vikram1-launch" },
  { x: 795, y: 66, city: "NH 71 Bypass", elev: "180m", metric: "Tirupati Avoided", chapterId: "afternoon-bypass" },
  { x: 960, y: 22, city: "BLR Finish", elev: "920m", metric: "19.3 km/l (774 km)", chapterId: "afternoon-bypass" },
];

/**
 * Prevents vertical/portrait photos (receipts, rocket trails, upright selfies)
 * from being destructively sliced in landscape cards by using a subtle studio blur underlay
 * paired with full un-cropped `object-contain` foreground framing.
 */
function SmartMediaFrame({
  src,
  alt,
  className = "",
  forceContain = false,
  focusTop = false,
  hoverZoom = false,
}: {
  src: string;
  alt: string;
  className?: string;
  forceContain?: boolean;
  focusTop?: boolean;
  hoverZoom?: boolean;
}) {
  const [isPortrait, setIsPortrait] = useState(forceContain);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setIsPortrait(forceContain || img.naturalHeight > img.naturalWidth * 1.05);
    }
  };

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#070b12] ${className}`}>
      {isPortrait && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-35 pointer-events-none select-none"
        />
      )}
      <img
        src={src}
        alt={alt}
        onLoad={handleLoad}
        className={`relative z-10 w-full h-full transition-transform duration-300 ${
          hoverZoom ? "group-hover:scale-105" : ""
        } ${
          isPortrait
            ? "object-contain p-1.5"
            : focusTop
            ? "object-cover object-top"
            : "object-cover object-center"
        }`}
      />
    </div>
  );
}

export function SriharikotaTripPage({ onNavigateHome }: SriharikotaTripPageProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [is3D, setIs3D] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [overviewMode, setOverviewMode] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [visited, setVisited] = useState<Record<string, boolean>>({ "evening-run": true });
  const [activeSeqIdx, setActiveSeqIdx] = useState(2); // Default T-00:00 Ignition & Liftoff
  const [activeTheaterClip, setActiveTheaterClip] = useState<"liftoff" | "mc">("liftoff");
  const [lightbox, setLightbox] = useState<{ src: string; title: string; subtitle?: string } | null>(
    null
  );

  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;
  const theaterVideoRef = useRef<HTMLVideoElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);

  const activeChapter = SRIHARIKOTA_CHAPTERS[activeIdx];
  const activeSeq = LAUNCH_SEQUENCE_STEPS[activeSeqIdx];
  const visitedCount = Object.keys(visited).length;

  const selectChapter = (idx: number) => {
    const chap = SRIHARIKOTA_CHAPTERS[idx];
    const changed = idx !== activeIdx;
    setActiveIdx(idx);
    setShowVideo(false);
    setVisited((prev) => ({ ...prev, [chap.id]: true }));
    if (soundOn && changed) {
      playIvtecCruisePull(audioCtxRef.current, chap.distanceKm || 120);
    }
  };

  const selectChapterById = (id: string) => {
    const found = SRIHARIKOTA_CHAPTERS.findIndex((c) => c.id === id);
    if (found >= 0) selectChapter(found);
  };

  // Sync launch theater clip + seek timestamp from Countdown steps
  const jumpTheaterToMoment = (clip: "liftoff" | "mc", seekSec: number) => {
    if (activeTheaterClip !== clip) {
      pendingSeekRef.current = seekSec;
      setActiveTheaterClip(clip);
    } else if (theaterVideoRef.current) {
      theaterVideoRef.current.currentTime = seekSec;
      void theaterVideoRef.current.play().catch(() => {});
    }
  };

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % SRIHARIKOTA_CHAPTERS.length;
        setShowVideo(false);
        if (soundOnRef.current) {
          playIvtecCruisePull(audioCtxRef.current, SRIHARIKOTA_CHAPTERS[next].distanceKm || 120);
        }
        return next;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && lightbox) {
        setLightbox(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  const toggleSound = () => {
    if (!soundOn) {
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new Ctx();
        } else {
          void audioCtxRef.current.resume();
        }
        playIvtecIgnition(audioCtxRef.current);
        setSoundOn(true);
      } catch {
        setSoundOn(false);
      }
    } else {
      silenceIvtecAudio();
      setSoundOn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090d] text-[#eef2f7] pt-20 pb-24 relative overflow-hidden">
      {/* Subtle atmospheric gradient synced with drive mood */}
      <div
        className="pointer-events-none fixed inset-0 transition-all duration-700"
        style={{ background: MOOD_GLOW[activeChapter.mood] }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6 pt-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-[#cbd5e1] hover:text-white hover:border-white/30 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to NH 44 Journal</span>
            </button>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-400/30 text-xs font-mono text-orange-300">
              <Rocket className="w-3.5 h-3.5" />
              <span>{VIKRAM1_EXPEDITION_META.dates} • {VIKRAM1_EXPEDITION_META.vehicle}</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="text-xs font-mono uppercase tracking-[0.22em] text-[#e4b04a]">
                Expedition Archive 02 • Karnataka → Andhra Barrier Island
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight leading-[1.03]">
                Bengaluru to Sriharikota:{" "}
                <span className="text-[#e4b04a]">Vikram-1 Launch Run</span>
              </h1>
              <p className="text-sm sm:text-lg text-[#b3c0d1] max-w-2xl leading-relaxed">
                A two-day road mission across three distinct driving hours—late evening cruise into{" "}
                <strong className="text-white">Srikalahasti</strong>, early morning coastal push over{" "}
                <strong className="text-white">Pulicat Lake</strong> to witness India&apos;s first
                private orbital-class rocket launch at <strong className="text-white">ISRO SDSC SHAR</strong>,
                and an afternoon blast home bypassing Tirupati town on{" "}
                <strong className="text-teal-300">NH 71</strong>.
              </p>
            </div>

            {/* Compact Telemetry Strip */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#0e131b]/90 border border-white/10 p-3.5">
                <div className="text-[11px] font-mono text-[#94a3b8]">VERIFIED LOOP</div>
                <div className="text-2xl font-serif font-semibold text-white mt-0.5">~774 km</div>
                <div className="text-[11px] text-[#94a3b8]">017,019 → 017,562 km</div>
              </div>
              <div className="rounded-2xl bg-[#0e131b]/90 border border-white/10 p-3.5">
                <div className="text-[11px] font-mono text-[#94a3b8]">PEAK CLUSTER AVG</div>
                <div className="text-2xl font-serif font-semibold text-[#e4b04a] mt-0.5">
                  {VIKRAM1_EXPEDITION_META.bestClusterAvg}
                </div>
                <div className="text-[11px] text-[#94a3b8]">19.3 km/l final return</div>
              </div>
              <div className="rounded-2xl bg-[#0e131b]/90 border border-white/10 p-3.5">
                <div className="text-[11px] font-mono text-[#94a3b8]">DRIVE PHASES</div>
                <div className="text-base font-semibold text-white mt-1">Eve · Morn · Aft</div>
                <div className="text-[11px] text-teal-300">Tirupati town bypassed</div>
              </div>
              <div className="rounded-2xl bg-[#0e131b]/90 border border-red-500/25 p-3.5">
                <div className="text-[11px] font-mono text-red-300 flex items-center gap-1">
                  <Youtube className="w-3 h-3" /> @REVVTHEMETAL
                </div>
                <div className="text-lg font-serif font-semibold text-white mt-0.5">26,000+ Views</div>
                <div className="text-[11px] text-red-200/80">600+ Likes on Launch Clip</div>
              </div>
            </div>
          </div>

          {/* Interactive Topographic Elevation & MID Efficiency Profile Strip */}
          <div className="rounded-2xl bg-[#0c111b]/95 border border-white/12 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="inline-flex items-center gap-2 font-mono text-[#e4b04a] uppercase tracking-wider text-[11px]">
                <Mountain className="w-3.5 h-3.5" />
                <span>Deccan Plateau (920 m) → Eastern Ghats → Bay of Bengal (4 m) Elevation Profile</span>
              </div>
              <span className="text-[11px] text-[#94a3b8] font-mono">
                Click any node to jump chapter
              </span>
            </div>

            <div className="w-full overflow-x-auto pb-1">
              <svg
                viewBox="0 0 1000 132"
                className="w-full min-w-[680px] h-28 select-none"
                role="img"
                aria-label="Interactive Bengaluru to Sriharikota elevation profile"
              >
                <defs>
                  <linearGradient id="elevFill" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
                    <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.28" />
                  </linearGradient>
                  <linearGradient id="elevStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="65%" stopColor="#f97316" />
                    <stop offset="100%" stopColor="#2dd4bf" />
                  </linearGradient>
                </defs>

                <path
                  d="M 40,22 C 110,28 140,34 185,36 C 255,40 285,66 335,70 C 400,76 435,80 480,82 C 550,86 595,88 640,88 C 705,88 745,74 795,66 C 865,54 915,34 960,22 L 960,96 L 40,96 Z"
                  fill="url(#elevFill)"
                />
                <path
                  d="M 40,22 C 110,28 140,34 185,36 C 255,40 285,66 335,70 C 400,76 435,80 480,82 C 550,86 595,88 640,88 C 705,88 745,74 795,66 C 865,54 915,34 960,22"
                  fill="none"
                  stroke="url(#elevStroke)"
                  strokeWidth="2.8"
                />

                {ELEVATION_PROFILE_NODES.map((pt) => {
                  const isCurrent = pt.chapterId === activeChapter.id;
                  return (
                    <g
                      key={pt.city}
                      onClick={() => selectChapterById(pt.chapterId)}
                      className="cursor-pointer"
                    >
                      <line
                        x1={pt.x}
                        y1={pt.y}
                        x2={pt.x}
                        y2={96}
                        stroke={isCurrent ? "#fbbf24" : "rgba(255,255,255,0.12)"}
                        strokeDasharray="3 3"
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isCurrent ? 6.5 : 4.5}
                        fill={isCurrent ? "#fbbf24" : "#0e141e"}
                        stroke={isCurrent ? "#ffffff" : "#94a3b8"}
                        strokeWidth={2}
                      />
                      <text
                        x={pt.x}
                        y={112}
                        textAnchor="middle"
                        fill={isCurrent ? "#ffffff" : "#cbd5e1"}
                        fontSize="10.5"
                        fontWeight={isCurrent ? "700" : "500"}
                        fontFamily="Inter, system-ui, sans-serif"
                      >
                        {pt.city} ({pt.elev})
                      </text>
                      <text
                        x={pt.x}
                        y={126}
                        textAnchor="middle"
                        fill={isCurrent ? "#fbbf24" : "#64748b"}
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, ui-monospace, monospace"
                      >
                        {pt.metric}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </motion.div>

        {/* Interactive Chapter Selector + Expedia Route 66 Style South India Diorama */}
        <section className="space-y-6">
          {/* Chapter Tabs + Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {SRIHARIKOTA_CHAPTERS.map((chap, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => {
                      setOverviewMode(false);
                      selectChapter(idx);
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-2 border ${
                      active
                        ? "bg-[#e4b04a] text-[#080b10] border-[#e4b04a] shadow-lg shadow-[#e4b04a]/20 font-semibold"
                        : "bg-[#0e131c] border-white/12 text-[#b8c4d4] hover:text-white hover:border-white/30"
                    }`}
                  >
                    <span className="font-mono text-[11px] opacity-80">{chap.number}</span>
                    <span>
                      {chap.id === "evening-run" && "Late Evening Drive"}
                      {chap.id === "morning-coast" && "Morning Island Run"}
                      {chap.id === "vikram1-launch" && "Vikram-1 Liftoff"}
                      {chap.id === "afternoon-bypass" && "Afternoon NH 71 Bypass"}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  autoPlay
                    ? "bg-[#d93829] text-white shadow-lg shadow-red-900/30"
                    : "bg-[#e4b04a] text-[#07090d] hover:bg-[#f2c365]"
                }`}
              >
                {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoPlay ? "Pause Tour" : "Auto-Drive Route"}</span>
              </button>

              <button
                type="button"
                onClick={() => setOverviewMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                  overviewMode
                    ? "bg-white text-[#07090d] border-white"
                    : "bg-white/5 border-white/15 text-white hover:bg-white/10"
                }`}
              >
                <Globe2 className="w-3.5 h-3.5 text-[#e4b04a]" />
                <span>{overviewMode ? "Zoom to Leg" : "South India Overview"}</span>
              </button>

              <button
                type="button"
                onClick={() => setIs3D((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#e4b04a]" />
                <span>{is3D ? "3D Diorama On" : "2D Survey Grid"}</span>
              </button>
            </div>
          </div>

          {/* South India Corridor Spine (Expedia Route 66 style) */}
          <div className="rounded-2xl bg-[#11161f] border border-white/10 px-4 py-3 flex items-center justify-between gap-3 overflow-x-auto">
            {[
              { state: "Karnataka", city: "Bengaluru", chapterId: "evening-run", legIdx: 0 },
              { state: "Ghats", city: "Kolar / SH 95", chapterId: "evening-run", legIdx: 0 },
              { state: "Chittoor", city: "Renigunta Dusk", chapterId: "evening-run", legIdx: 0 },
              { state: "Andhra", city: "Srikalahasti", chapterId: "morning-coast", legIdx: 1 },
              { state: "Lagoon", city: "Pulicat Causeway", chapterId: "morning-coast", legIdx: 1 },
              { state: "Spaceport", city: "SDSC SHAR", chapterId: "vikram1-launch", legIdx: 2 },
              { state: "Return Loop", city: "NH 71 Bypass", chapterId: "afternoon-bypass", legIdx: 3 },
            ].map((stop, idx) => {
              const isCurrent = stop.legIdx === activeIdx;
              const isReached = stop.legIdx <= activeIdx;
              return (
                <button
                  key={stop.city}
                  type="button"
                  onClick={() => {
                    setOverviewMode(false);
                    selectChapter(stop.legIdx);
                  }}
                  className="flex items-center gap-2 shrink-0 group cursor-pointer"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      isCurrent
                        ? "bg-[#ffd100] scale-125 shadow-[0_0_10px_#ffd100]"
                        : isReached
                        ? "bg-[#e4b04a]"
                        : "bg-white/20"
                    }`}
                  />
                  <div className="text-left leading-tight">
                    <div
                      className={`text-[10px] font-mono uppercase ${
                        isCurrent ? "text-[#ffd100]" : "text-[#7f8d9e]"
                      }`}
                    >
                      {stop.state}
                    </div>
                    <div
                      className={`text-xs font-semibold ${
                        isCurrent ? "text-white" : "text-white/70 group-hover:text-white"
                      }`}
                    >
                      {stop.city}
                    </div>
                  </div>
                  {idx < 6 && (
                    <span
                      className={`hidden md:block w-5 h-[1px] ml-1 ${
                        stop.legIdx < activeIdx ? "bg-[#e4b04a]" : "bg-white/15"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Route 66-Inspired Interactive South India Diorama Frame */}
          <div className="rounded-3xl overflow-hidden border border-white/15 shadow-[0_32px_100px_rgba(0,0,0,0.7)] bg-[#141a15]">
            {/* Persistent Cream Top HUD Bar */}
            <div className="bg-[#f6f0dc] text-[#1f1c14] px-4 sm:px-6 py-3 border-b border-black/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs font-bold tracking-tight">
                <span className="text-[#0c3c78]">TheLongOwner</span>
                <span className="opacity-30">|</span>
                <span className="px-2 py-0.5 rounded bg-[#1f1c14] text-[#ffd100] font-mono text-[10px]">
                  NH 75 • NH 71
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="font-serif italic text-base sm:text-lg font-semibold">
                  2 Days
                </span>
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md border-2 border-[#1f1c14] bg-white font-mono text-[10px] font-bold leading-none">
                  SHAR
                </span>
                <span className="font-serif italic text-base sm:text-lg font-semibold">
                  774 km
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/5 text-[11px] font-mono font-semibold">
                  <span>PHASE {activeIdx + 1}/4</span>
                </div>
                <div className="px-3 py-1.5 rounded-md bg-[#ffd100] text-[#1f1c14] font-mono text-[11px] font-bold tracking-wide shadow-xs">
                  CHECKPOINTS {visitedCount}/4
                </div>
              </div>
            </div>

            {/* Split Stage: Compact Map Frame Left + Full Unclipped Story & Waypoints Right */}
            <div className="relative grid lg:grid-cols-12 items-start bg-[#161d18] p-3 sm:p-4 gap-4">
              {/* Left: Smaller Framed Three.js 3D Peninsular South India World */}
              <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-white/12 shadow-xl h-[320px] sm:h-[380px] lg:h-[440px]">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#161d18]/75 to-transparent z-20" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#161d18]/85 to-transparent z-20" />

                {/* Floating Active Phase Pill + Controls Hint */}
                <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
                  <div className="px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-[#ffd100]/40 text-xs font-semibold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#ffd100] animate-pulse" />
                    <span>{MOOD_TAG[activeChapter.mood]}</span>
                  </div>
                  <div className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white/80">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-1 rounded bg-[#ffd100]" /> Outbound
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-1 rounded bg-teal-400" /> NH 71 Bypass
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#ffd100]">
                      <Move className="w-3 h-3" /> ORBIT
                    </span>
                  </div>
                </div>

                <SriharikotaThreeScene
                  activeChapterId={activeChapter.id}
                  mood={activeChapter.mood}
                  is3D={is3D}
                  overviewMode={overviewMode}
                  onSelectChapter={(cid) => {
                    setOverviewMode(false);
                    selectChapterById(cid);
                  }}
                />

                {/* Bottom-Left Cream Sound Button (Route 66 homage) */}
                <button
                  type="button"
                  onClick={toggleSound}
                  className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#f6f0dc]/95 text-[#1f1c14] text-xs font-semibold shadow-lg hover:bg-[#f6f0dc] transition-colors cursor-pointer"
                >
                  {soundOn ? (
                    <Volume2 className="w-3.5 h-3.5 text-[#d93829]" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span className="uppercase tracking-wider text-[10px]">
                    {soundOn ? "Sound On" : "Turn On Sound"}
                  </span>
                </button>

                {/* Step Controls Bottom-Right */}
                <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      selectChapter((activeIdx - 1 + SRIHARIKOTA_CHAPTERS.length) % SRIHARIKOTA_CHAPTERS.length)
                    }
                    aria-label="Previous phase"
                    className="p-2 rounded-full bg-black/70 text-white border border-white/15 hover:bg-black cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectChapter((activeIdx + 1) % SRIHARIKOTA_CHAPTERS.length)}
                    aria-label="Next phase"
                    className="p-2 rounded-full bg-black/70 text-white border border-white/15 hover:bg-black cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right: Full Unclipped Warm Cream Story Card + Telemetry + 4 Waypoints + Phase Selector */}
              <div className="lg:col-span-6 bg-[#12171f]/95 rounded-2xl border border-white/10 p-4 flex flex-col justify-between gap-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeChapter.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-3"
                  >
                    {/* Cream Diegetic Landmark Card */}
                    <div className="rounded-xl overflow-hidden bg-[#f6f0dc] text-[#1f1c14] shadow-lg border border-black/10">
                      <div className="relative h-[160px] sm:h-[180px] bg-black">
                        {showVideo && activeChapter.video ? (
                          <video
                            key={activeChapter.video.src}
                            src={activeChapter.video.src}
                            poster={activeChapter.video.poster}
                            preload="metadata"
                            controls
                            autoPlay
                            muted
                            playsInline
                            className="w-full h-full object-contain bg-black"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setLightbox({
                                src: activeChapter.heroPhoto,
                                title: activeChapter.title,
                                subtitle: activeChapter.heroCaption,
                              })
                            }
                            className="w-full h-full cursor-zoom-in block"
                            aria-label={`Inspect ${activeChapter.heroCaption}`}
                          >
                            <SmartMediaFrame
                              src={activeChapter.heroPhoto}
                              alt={activeChapter.heroCaption}
                              focusTop={activeChapter.id === "vikram1-launch"}
                            />
                          </button>
                        )}

                        <div className="pointer-events-none absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded bg-[#1f1c14]/85 text-[#ffd100] font-mono text-[10px] font-bold">
                          {activeChapter.dateLabel} • {activeChapter.timeLabel}
                        </div>

                        {activeChapter.video && (
                          <button
                            type="button"
                            onClick={() => setShowVideo((v) => !v)}
                            className="absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1f1c14]/90 text-white text-[11px] font-semibold hover:bg-black transition-colors cursor-pointer"
                          >
                            {showVideo ? (
                              <>
                                <ImageIcon className="w-3 h-3 text-[#ffd100]" />
                                <span>View Photo</span>
                              </>
                            ) : (
                              <>
                                <Film className="w-3 h-3 text-[#ffd100]" />
                                <span>Play {activeChapter.video.duration}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <div className="p-3.5 space-y-1.5">
                        <div className="text-[11px] font-mono text-[#6a5c43] leading-snug">
                          {activeChapter.subtitle}
                        </div>
                        <h2 className="text-base sm:text-lg font-bold leading-snug text-[#1f1c14]">
                          {activeChapter.title}
                        </h2>
                        <p className="text-xs text-[#3d3629] leading-relaxed">
                          {activeChapter.story}
                        </p>
                        <div className="pt-1.5 border-t border-black/10 text-[11px] font-semibold text-[#8c5209] leading-snug">
                          Driver Note: {activeChapter.proObservation}
                        </div>
                      </div>
                    </div>

                    {/* Telemetry Row — Unclipped */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-2">
                        <div className="text-[9px] font-mono text-[#94a3b8]">CORRIDOR LEG</div>
                        <div className="text-xs font-semibold text-white">
                          {activeChapter.distanceKm > 0 ? `${activeChapter.distanceKm} km` : "At Launch Site"}
                        </div>
                      </div>
                      <div className="rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-2">
                        <div className="text-[9px] font-mono text-[#94a3b8]">ODOMETER</div>
                        <div className="text-xs font-semibold text-white leading-tight">
                          {activeChapter.odometerReading}
                        </div>
                      </div>
                      <div className="rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-2">
                        <div className="text-[9px] font-mono text-[#94a3b8]">EFFICIENCY</div>
                        <div className="text-xs font-semibold text-[#ffd100] leading-tight">
                          {activeChapter.avgEfficiency}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Horizontal 4-Card Waypoint Strip + Compact Phase Selector */}
                <div className="space-y-2 pt-1.5 border-t border-white/10">
                  <div className="grid grid-cols-4 gap-2">
                    {activeChapter.waypoints.map((wp) => (
                      <button
                        key={wp.label}
                        type="button"
                        onClick={() =>
                          setLightbox({
                            src: wp.photo,
                            title: wp.label,
                            subtitle: `${wp.time} • ${wp.detail}`,
                          })
                        }
                        title={`${wp.label} (${wp.time})`}
                        className="group text-left rounded-lg overflow-hidden bg-[#0e141e] border border-white/10 hover:border-[#ffd100]/55 transition-all cursor-pointer"
                      >
                        <div className="aspect-[16/10] bg-black overflow-hidden relative">
                          <SmartMediaFrame src={wp.photo} alt={wp.label} hoverZoom focusTop />
                        </div>
                        <div className="px-1.5 py-1">
                          <div className="text-[10px] font-semibold text-white truncate">{wp.label}</div>
                          <div className="text-[9px] font-mono text-[#94a3b8] truncate">{wp.time}</div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {SRIHARIKOTA_CHAPTERS.map((chap, idx) => {
                      const active = idx === activeIdx;
                      const done = Boolean(visited[chap.id]);
                      return (
                        <button
                          key={chap.id}
                          type="button"
                          onClick={() => selectChapter(idx)}
                          className={`py-1.5 px-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                            active
                              ? "bg-[#ffd100] text-[#1f1c14] shadow-md"
                              : done
                              ? "bg-white/10 text-white hover:bg-white/15"
                              : "bg-white/[0.03] text-white/50 hover:bg-white/10"
                          }`}
                        >
                          <span>{chap.number}</span>
                          {done && !active && <Check className="w-2.5 h-2.5 text-[#e4b04a]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Vikram-1 Countdown Sequence & @revvthemetal Launch Video Theater */}
        <section className="rounded-3xl bg-gradient-to-br from-[#0e131d] via-[#0b0f17] to-[#120d0c] border border-white/12 p-6 sm:p-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-orange-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Final Launch Sequence &amp; Unedited Liftoff Clip</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                Vikram-1 Countdown &amp; @revvthemetal Viral Moment
              </h2>
              <p className="text-sm text-[#a8b6c7]">
                From <span className="font-mono text-white">T-04:59</span> MC Flight Mode on the live
                Skyroot Auto Launch Sequencer to Stage-1 ignition (<span className="font-mono text-white">0:33</span> in clip) and Mission Control tracking.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTheaterClip("liftoff")}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
                  activeTheaterClip === "liftoff"
                    ? "bg-orange-500 text-white border-orange-400"
                    : "bg-white/5 border-white/15 text-[#cbd5e1] hover:text-white"
                }`}
              >
                0:46 Vikram-1 Liftoff Clip
              </button>
              <button
                type="button"
                onClick={() => jumpTheaterToMoment("liftoff", 33)}
                className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer border border-[#e4b04a]/50 bg-[#e4b04a]/15 text-[#fde68a] hover:bg-[#e4b04a]/25 transition-colors inline-flex items-center gap-1.5"
              >
                <Play className="w-3 h-3" />
                <span>Jump to Ignition (0:33)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTheaterClip("mc")}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
                  activeTheaterClip === "mc"
                    ? "bg-orange-500 text-white border-orange-400"
                    : "bg-white/5 border-white/15 text-[#cbd5e1] hover:text-white"
                }`}
              >
                0:17 Mission Control T+ Feed
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Video Player + @revvthemetal Card */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl">
                <div className="aspect-video relative">
                  <video
                    ref={theaterVideoRef}
                    key={activeTheaterClip}
                    src={
                      activeTheaterClip === "liftoff"
                        ? "media/isro/videos/vikram1-launch-liftoff.mp4#t=1.2"
                        : "media/isro/videos/vikram1-mission-control.mp4#t=0.5"
                    }
                    poster={
                      activeTheaterClip === "liftoff"
                        ? "media/isro/photos/28-vikram1-exhaust-plume.jpg"
                        : "media/isro/photos/30-mission-control-tplus.jpg"
                    }
                    preload="metadata"
                    controls
                    playsInline
                    onLoadedMetadata={(e) => {
                      if (pendingSeekRef.current !== null) {
                        e.currentTarget.currentTime = pendingSeekRef.current;
                        pendingSeekRef.current = null;
                        void e.currentTarget.play().catch(() => {});
                      }
                    }}
                    className="w-full h-full object-contain bg-black"
                  />
                </div>
              </div>

              {/* @revvthemetal YouTube Spotlight Bar */}
              <div className="rounded-2xl bg-[#131822] border border-red-500/30 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        src: "media/isro/photos/32-revvthemetal-yt-milestone.jpg",
                        title: "@revvthemetal — YouTube Short Milestone",
                        subtitle:
                          "#Vikram-1 countdown and launch at Sriharikota — Surpassed 26,000+ Views & 600+ Likes",
                      })
                    }
                    className="w-12 h-20 rounded-lg overflow-hidden border border-white/20 shrink-0 cursor-zoom-in bg-black"
                  >
                    <img
                      src="media/isro/photos/32-revvthemetal-yt-milestone.jpg"
                      alt="@revvthemetal YouTube milestone"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain"
                    />
                  </button>
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-red-300">
                      <Youtube className="w-4 h-4 text-red-500" />
                      <span>{VIKRAM1_EXPEDITION_META.youtubeChannel}</span>
                    </div>
                    <div className="text-sm font-semibold text-white mt-0.5">
                      {VIKRAM1_EXPEDITION_META.youtubeTitle}
                    </div>
                    <div className="text-xs text-[#9fb0c3] mt-0.5">
                      Uploaded straight from the Sriharikota Launch View Gallery
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1.5 rounded-xl bg-red-500/15 border border-red-400/35 text-xs font-mono font-semibold text-white">
                    {VIKRAM1_EXPEDITION_META.youtubeViews}
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/15 text-xs font-mono font-semibold text-[#e4b04a]">
                    {VIKRAM1_EXPEDITION_META.youtubeLikes}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Final Launch Sequencing Scrubber */}
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-[#94a3b8]">
                Click Countdown Phase to Sync Board &amp; Video
              </div>
              <div className="space-y-2">
                {LAUNCH_SEQUENCE_STEPS.map((step, idx) => {
                  const selected = idx === activeSeqIdx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setActiveSeqIdx(idx)}
                      className={`w-full text-left rounded-2xl p-3.5 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selected
                          ? "bg-orange-500/15 border-orange-400/60"
                          : "bg-white/[0.03] border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold shrink-0 ${
                            step.status === "ignition"
                              ? "bg-orange-500 text-white"
                              : step.status === "ascent"
                              ? "bg-[#e4b04a]/20 text-[#e4b04a]"
                              : "bg-emerald-500/20 text-emerald-300"
                          }`}
                        >
                          {step.tMinus}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {step.title}
                          </div>
                          <div className="text-[11px] text-[#94a3b8] truncate">{step.system}</div>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          selected ? "text-orange-400" : "text-[#64748b]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Active Sequence Frame Preview (un-cropped for portrait plume) + Quick Video Sync CTA */}
              <div className="rounded-2xl overflow-hidden bg-[#080b10] border border-white/12">
                <div className="aspect-[16/10] relative bg-black">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        src: activeSeq.photo,
                        title: `${activeSeq.tMinus} — ${activeSeq.title}`,
                        subtitle: activeSeq.detail,
                      })
                    }
                    className="w-full h-full cursor-zoom-in block"
                    aria-label={`Inspect ${activeSeq.title}`}
                  >
                    <SmartMediaFrame src={activeSeq.photo} alt={activeSeq.title} />
                  </button>
                </div>
                <div className="p-3.5 space-y-2.5">
                  <div className="text-xs text-[#cbd5e1] leading-relaxed">{activeSeq.detail}</div>
                  {(activeSeq.status === "ignition" || activeSeq.status === "ascent") && (
                    <button
                      type="button"
                      onClick={() =>
                        activeSeq.status === "ignition"
                          ? jumpTheaterToMoment("liftoff", 33)
                          : jumpTheaterToMoment("mc", 0)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/20 border border-orange-400/50 text-[11px] font-semibold text-orange-200 hover:bg-orange-500/30 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      <span>
                        {activeSeq.status === "ignition"
                          ? "Sync Clip to 0:33 Ignition & Roar"
                          : "Play Mission Control T+06:20 Feed"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tolls, Fuel Receipts & Verified Cluster Ledger */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
                Real Highway Paper Trail
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                Tolls, Fuel Bills &amp; Elevate Cluster Proof
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-[#cbd5e1]">
              <Receipt className="w-3.5 h-3.5 text-[#e4b04a]" />
              <span>{VIKRAM1_EXPEDITION_META.tollsAndFuelSummary}</span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {RECEIPTS_AND_TOLLS.map((rec) => (
              <div
                key={rec.id}
                onClick={() =>
                  setLightbox({
                    src: rec.photo,
                    title: rec.title,
                    subtitle: `${rec.location} • ${rec.timestamp}`,
                  })
                }
                className="group rounded-2xl overflow-hidden bg-[#0e141e] border border-white/10 hover:border-[#e4b04a]/45 transition-all cursor-zoom-in flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#070a10] relative overflow-hidden">
                  <SmartMediaFrame
                    src={rec.photo}
                    alt={rec.title}
                    hoverZoom
                  />
                  <span className="absolute top-2.5 left-2.5 z-20 px-2.5 py-1 rounded-full bg-black/80 border border-white/15 text-[10px] font-mono text-[#e4b04a]">
                    {rec.category}
                  </span>
                </div>
                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono text-[#94a3b8]">{rec.timestamp}</div>
                    <h3 className="text-sm font-semibold text-white mt-0.5">{rec.title}</h3>
                    <div className="text-xs text-[#9fb0c3] mt-0.5">{rec.location}</div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {rec.metrics.slice(0, 2).map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-[10px] font-mono text-[#cbd5e1]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                    <span className="text-base font-serif font-semibold text-[#e4b04a]">
                      {rec.amount}
                    </span>
                    <span className="text-[10px] font-mono text-white/60 group-hover:text-white">
                      Inspect Full Bill →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cluster Pair Comparison */}
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                label: "Outbound Cruise • July 17 (4:48 PM IST)",
                odo: "017,019 km",
                avg: "20.7 km/l",
                tripB: "231.5 km",
                temp: "32°C @ 72 km/h",
                photo: "media/isro/photos/05-cluster-outbound-17019.jpg",
              },
              {
                label: "Return Bengaluru Night • July 18 (9:44 PM IST)",
                odo: "017,562 km",
                avg: "19.3 km/l",
                tripB: "240.5 km (since Tirupati)",
                temp: "24°C @ 59 km/h",
                photo: "media/isro/photos/38-cluster-blr-17562.jpg",
              },
            ].map((snap) => (
              <div
                key={snap.odo}
                onClick={() =>
                  setLightbox({
                    src: snap.photo,
                    title: snap.label,
                    subtitle: `Odometer ${snap.odo} • ${snap.avg}`,
                  })
                }
                className="rounded-2xl overflow-hidden bg-[#0e141e] border border-white/12 flex flex-col sm:flex-row cursor-zoom-in group hover:border-[#e4b04a]/45 transition-colors"
              >
                <div className="sm:w-52 aspect-video sm:aspect-auto bg-black shrink-0 overflow-hidden">
                  <img
                    src={snap.photo}
                    alt={snap.label}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex flex-col justify-center space-y-1.5">
                  <div className="text-[11px] font-mono text-[#e4b04a]">{snap.label}</div>
                  <div className="text-xl font-serif font-semibold text-white flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-[#e4b04a]" />
                    <span>{snap.odo}</span>
                    <span className="text-sm font-mono text-emerald-400">({snap.avg})</span>
                  </div>
                  <div className="text-xs text-[#9fb0c3]">
                    Trip B: {snap.tripB} • {snap.temp}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Launch Site Moments & Portraits Gallery (Preserves headroom & vertical portraits cleanly) */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
                SDSC SHAR Portraits &amp; Crowd Energy
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                At the Launch Site With ISRO Leadership &amp; Rockets
              </h2>
            </div>
            <div className="text-xs text-[#94a3b8]">Click any photograph to view full frame</div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SITE_GALLERY_FRAMES.map((frame) => (
              <div
                key={frame.src}
                onClick={() =>
                  setLightbox({ src: frame.src, title: frame.title, subtitle: frame.tag })
                }
                className="group relative rounded-2xl overflow-hidden bg-[#0e141e] border border-white/10 hover:border-[#e4b04a]/45 aspect-[16/10] cursor-pointer transition-colors"
              >
                <SmartMediaFrame
                  src={frame.src}
                  alt={frame.title}
                  focusTop
                  hoverZoom
                />
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute top-2.5 left-2.5 z-20">
                  <span className="px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] font-mono text-[#e4b04a]">
                    {frame.tag}
                  </span>
                </div>
                <div className="absolute top-2.5 right-2.5 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="w-7 h-7 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-white">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="absolute bottom-2.5 left-3 right-3 z-20">
                  <div className="text-sm font-medium text-white drop-shadow">{frame.title}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Clean Route Bypass Summary Strip */}
        <section className="rounded-3xl overflow-hidden bg-[#0e141e] border border-teal-400/25">
          <div
            onClick={() =>
              setLightbox({
                src: "media/isro/photos/39-eastern-ghats-paddy-fields.jpg",
                title: "Eastern Ghats & Paddy Fields — NH 71 Corridor",
                subtitle: "18 Jul Return • Tirupati Bypass",
              })
            }
            className="group relative aspect-[16/7] sm:aspect-[21/6.5] w-full overflow-hidden bg-black cursor-pointer border-b border-teal-400/20"
          >
            <img
              src="media/isro/photos/39-eastern-ghats-paddy-fields.jpg"
              alt="Green paddy fields and misty Eastern Ghats ridge seen from the NH 71 Tirupati Bypass corridor"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-[50%_58%] group-hover:scale-[1.02] transition-transform duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e141e] via-[#0e141e]/15 to-transparent" />
            <div className="absolute top-3 left-3">
              <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-wider text-teal-200">
                NH 71 Corridor • Eastern Ghats
              </span>
            </div>
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="w-7 h-7 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-white">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-teal-300">
              <Compass className="w-4 h-4" />
              <span>Tirupati Town Bypass Strategy (NH 71 → NH 75)</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
              Zero urban choke points on the afternoon return leg
            </h3>
            <p className="text-sm text-[#a8b6c7]">
              Taking NH 71 around the southern flank of Tirupati past the Tirumala hills preserved
              highway momentum after the Sriharikota launch—finishing back in Bengaluru by 9:44 PM
              at <span className="text-white font-mono">19.3 km/l</span>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-[#cbd5e1]">
              <Clock className="w-3.5 h-3.5 text-teal-300" />
              <span>18 Jul • 2:38 PM → 9:44 PM</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-[#cbd5e1]">
              <Fuel className="w-3.5 h-3.5 text-[#e4b04a]" />
              <span>Nayara NH 71 Stop</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-[#cbd5e1]">
              <MapPin className="w-3.5 h-3.5 text-orange-400" />
              <span>BLR Loop Closed</span>
            </div>
          </div>
          </div>
        </section>
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-5xl w-full rounded-2xl overflow-hidden bg-[#0e141e] border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightbox.src}
              alt={lightbox.title}
              className="w-full max-h-[78vh] object-contain bg-black"
            />
            <div className="p-4 flex items-center justify-between gap-4 border-t border-white/10">
              <div>
                <div className="font-semibold text-white text-sm sm:text-base">{lightbox.title}</div>
                {lightbox.subtitle && (
                  <div className="text-xs text-[#9fb0c3] mt-0.5">{lightbox.subtitle}</div>
                )}
              </div>
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={() => setLightbox(null)}
                className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
