import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  MapPin,
  Gauge,
  Clock,
  Award,
  Layers,
  ChevronRight,
  ChevronLeft,
  Film,
  Image as ImageIcon,
  Check,
  Move,
  Globe2,
  Map as MapIcon,
  X,
} from "lucide-react";
import { ROUTE_LEGS, RouteLeg } from "../data/elevateData";
const NH44ThreeScene = lazy(() =>
  import("./NH44ThreeScene").then((m) => ({ default: m.NH44ThreeScene }))
);
import {
  playIvtecIgnition,
  playIvtecCruisePull,
  silenceIvtecAudio,
} from "../utils/ivtecAudio";

export function RouteDiorama() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [is3D, setIs3D] = useState(true);
  const [overviewMode, setOverviewMode] = useState(false);
  const [showGpsModal, setShowGpsModal] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [visited, setVisited] = useState<Record<string, boolean>>({
    "leg-1": true,
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

  const activeLeg: RouteLeg = ROUTE_LEGS[activeIdx];
  const visitedCount = Object.keys(visited).length;

  const selectLeg = (idx: number) => {
    const leg = ROUTE_LEGS[idx];
    const changed = idx !== activeIdx;
    setActiveIdx(idx);
    setShowVideo(false);
    setVisited((prev) => ({ ...prev, [leg.id]: true }));
    if (soundOn && changed) {
      playIvtecCruisePull(audioCtxRef.current, leg.distanceKm);
    }
  };

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % ROUTE_LEGS.length;
        const leg = ROUTE_LEGS[next];
        setVisited((v) => ({ ...v, [leg.id]: true }));
        setShowVideo(false);
        if (soundOnRef.current) {
          playIvtecCruisePull(audioCtxRef.current, leg.distanceKm);
        }
        return next;
      });
    }, 4800);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const toggleSound = () => {
    if (!soundOn) {
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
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

  useEffect(() => {
    return () => {
      silenceIvtecAudio();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  return (
    <section id="expedition" className="relative py-20 sm:py-28 bg-[#090d14] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
              Nov 2026 Grand Expedition • Interactive Corridor Diorama
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-white tracking-tight">
              Jalandhar → Bengaluru on NH 44
            </h2>
            <p className="text-sm sm:text-base text-[#a9b6c7] leading-relaxed">
              Seven days, eight documented highway stints totaling{" "}
              <span className="text-white font-medium">2,563.14 km</span> (plus{" "}
              <span className="text-white font-medium">117.86 km</span> of local city runs for{" "}
              <span className="text-white font-medium">2,681 km</span> total odometer delta). Click any waypoint or launch Auto-Drive to follow the route south across India.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                autoPlay
                  ? "bg-[#d93829] text-white shadow-lg shadow-red-900/30"
                  : "bg-[#e4b04a] text-[#07090d] hover:bg-[#f2c365]"
              }`}
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{autoPlay ? "Pause Expedition" : "Auto-Drive Route"}</span>
            </button>

            <button
              type="button"
              onClick={() => setOverviewMode((v) => !v)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                overviewMode
                  ? "bg-white text-[#07090d] border-white"
                  : "bg-white/5 border-white/15 text-white hover:bg-white/10"
              }`}
            >
              <Globe2 className="w-3.5 h-3.5 text-[#e4b04a]" />
              <span>{overviewMode ? "Zoom to Leg" : "Full India Overview"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGpsModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#58a6ff]" />
              <span>GPS Track Proof</span>
            </button>

            <button
              type="button"
              onClick={() => setIs3D((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-[#e4b04a]" />
              <span>{is3D ? "3D Diorama On" : "2D Survey Grid"}</span>
            </button>
          </div>
        </div>

        {/* 7-State All-India Corridor Spine */}
        <div className="rounded-2xl bg-[#11161f] border border-white/10 px-4 py-3 flex items-center justify-between gap-3 overflow-x-auto">
          {[
            { state: "Punjab", city: "Jalandhar", leg: 0 },
            { state: "Delhi NCR", city: "New Delhi", leg: 1 },
            { state: "Chambal", city: "Gwalior", leg: 2 },
            { state: "Vindhya", city: "Sagar", leg: 3 },
            { state: "Satpura", city: "Narsinghpur", leg: 4 },
            { state: "Vidarbha", city: "Pench/MH", leg: 5 },
            { state: "Deccan", city: "Nirmal/HYD", leg: 6 },
            { state: "Karnataka", city: "Bengaluru", leg: 7 },
          ].map((stop, idx) => {
            const isCurrent = idx === activeIdx;
            const isReached = idx <= activeIdx;
            return (
              <button
                key={stop.city}
                type="button"
                onClick={() => {
                  setOverviewMode(false);
                  selectLeg(stop.leg);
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
                      isCurrent
                        ? "text-white"
                        : "text-white/70 group-hover:text-white"
                    }`}
                  >
                    {stop.city}
                  </div>
                </div>
                {idx < 7 && (
                  <span
                    className={`hidden md:block w-5 h-[1px] ml-1 ${
                      idx < activeIdx ? "bg-[#e4b04a]" : "bg-white/15"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Route 66-Inspired Interactive Diorama Frame */}
        <div className="rounded-3xl overflow-hidden border border-white/15 shadow-[0_32px_100px_rgba(0,0,0,0.7)] bg-[#141a15]">
          {/* Persistent Cream Top HUD Bar (Expedia Route 66 homage) */}
          <div className="bg-[#f6f0dc] text-[#1f1c14] px-4 sm:px-6 py-3 border-b border-black/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs font-bold tracking-tight">
              <span className="text-[#0c3c78]">TheLongOwner</span>
              <span className="opacity-30">|</span>
              <span className="px-2 py-0.5 rounded bg-[#1f1c14] text-[#ffd100] font-mono text-[10px]">
                NH 44
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-serif italic text-base sm:text-lg font-semibold">
                7 Days
              </span>
              <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md border-2 border-[#1f1c14] bg-white font-mono text-[10px] font-bold leading-none">
                NH44
              </span>
              <span className="font-serif italic text-base sm:text-lg font-semibold">
                2,681 km
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/5 text-[11px] font-mono font-semibold">
                <span>LEG {activeIdx + 1}/8</span>
              </div>
              <div className="px-3 py-1.5 rounded-md bg-[#ffd100] text-[#1f1c14] font-mono text-[11px] font-bold tracking-wide shadow-xs">
                CHECKPOINTS {visitedCount}/8
              </div>
            </div>
          </div>

          {/* Main Diorama Canvas + Diegetic Popup Split (locked height so arrows never jump between Leg 01–08) */}
          <div className="relative grid lg:grid-cols-12 lg:h-[740px] bg-[#161d18]">
            {/* Left / Center Real Three.js 3D Tilt-Shift Terrain World */}
            <div className="lg:col-span-7 relative overflow-hidden h-[420px] sm:h-[520px] lg:h-full">
              {/* Tilt-shift depth-of-field soft edge vignette */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#161d18]/80 to-transparent z-20" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#161d18]/90 to-transparent z-20" />

              {/* Top-left floating active waypoint + drag hint */}
              <div className="pointer-events-none absolute top-4 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-2">
                <div className="px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-[#ffd100]/40 text-xs font-semibold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#ffd100] animate-pulse" />
                  <span>
                    {activeLeg.from} → {activeLeg.to}
                  </span>
                </div>
                <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white/75">
                  <Move className="w-3 h-3 text-[#ffd100]" />
                  <span>DRAG TO ORBIT • CLICK BEACONS</span>
                </div>
              </div>

              <Suspense
                fallback={
                  <div className="w-full h-full min-h-[380px] flex flex-col items-center justify-center gap-2 bg-[#07090d] text-[#94a3b8]">
                    <div className="w-6 h-6 rounded-full border-2 border-[#e4b04a]/25 border-t-[#e4b04a] animate-spin" />
                    <span className="text-[11px] font-mono uppercase tracking-[0.18em]">
                      Loading 3D Route…
                    </span>
                  </div>
                }
              >
                <NH44ThreeScene
                  activeIdx={activeIdx}
                  is3D={is3D}
                  overviewMode={overviewMode}
                  onSelectLeg={(idx) => {
                    setOverviewMode(false);
                    selectLeg(idx);
                  }}
                />
              </Suspense>

              {/* Bottom-left Sound Toggle (Route 66 homage) */}
              <button
                type="button"
                onClick={toggleSound}
                className="absolute bottom-4 left-4 z-30 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#f6f0dc]/90 text-[#1f1c14] text-xs font-semibold shadow-lg hover:bg-[#f6f0dc] transition-colors cursor-pointer"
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

              {/* Step Controls bottom-right of map */}
              <div className="absolute bottom-4 right-4 z-30 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    selectLeg((activeIdx - 1 + ROUTE_LEGS.length) % ROUTE_LEGS.length)
                  }
                  aria-label="Previous leg"
                  className="p-2 rounded-full bg-black/65 text-white border border-white/15 hover:bg-black cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => selectLeg((activeIdx + 1) % ROUTE_LEGS.length)}
                  aria-label="Next leg"
                  className="p-2 rounded-full bg-black/65 text-white border border-white/15 hover:bg-black cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Diegetic Cream Landmark Story Card (locked flex column so photo, story, telemetry & leg bar never clip) */}
            <div className="lg:col-span-5 h-full min-h-0 bg-[#12171f]/95 border-t lg:border-t-0 lg:border-l border-white/10 p-4 sm:p-5 flex flex-col justify-between gap-3.5 overflow-hidden">
              <div className="flex-1 min-h-0 flex flex-col">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeLeg.id}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.32 }}
                  className="flex-1 min-h-0 flex flex-col gap-3.5"
                >
                  {/* Warm Cream Diegetic Landmark Card */}
                  <div className="flex-1 min-h-0 rounded-2xl overflow-hidden bg-[#f6f0dc] text-[#1f1c14] shadow-xl border border-black/10 flex flex-col">
                    <div className="relative aspect-[16/9] lg:aspect-[16/8.2] shrink-0 bg-black">
                      {showVideo && activeLeg.video ? (
                        <video
                          key={activeLeg.video}
                          src={activeLeg.video}
                          poster={activeLeg.photo}
                          preload="metadata"
                          controls
                          autoPlay
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={activeLeg.photo}
                          alt={activeLeg.landmarkTitle}
                          className="w-full h-full object-cover"
                        />
                      )}

                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#1f1c14]/85 text-[#ffd100] font-mono text-[10px] font-bold">
                        {activeLeg.landmarkBadge}
                      </div>

                      {activeLeg.video && (
                        <button
                          type="button"
                          onClick={() => setShowVideo((v) => !v)}
                          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1f1c14]/90 text-white text-[11px] font-semibold hover:bg-black transition-colors cursor-pointer"
                        >
                          {showVideo ? (
                            <>
                              <ImageIcon className="w-3.5 h-3.5 text-[#ffd100]" />
                              <span>View Photo</span>
                            </>
                          ) : (
                            <>
                              <Film className="w-3.5 h-3.5 text-[#ffd100]" />
                              <span>Play Road Clip</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="p-4 flex-1 min-h-0 overflow-y-auto flex flex-col justify-between gap-2">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono text-[#6a5c43]">
                          <span className="truncate">{activeLeg.dateRange}</span>
                          <span className="shrink-0 tabular-nums">
                            {activeLeg.coords.lat.toFixed(2)}°N,{" "}
                            {activeLeg.coords.lon.toFixed(2)}°E
                          </span>
                        </div>

                        <h3 className="text-base sm:text-[17px] font-bold leading-snug text-[#1f1c14]">
                          {activeLeg.from} → {activeLeg.to}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[#3d3629] leading-relaxed">
                          {activeLeg.story}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-black/10 text-xs font-semibold text-[#8c5209] leading-snug">
                        <span>Owner Note: {activeLeg.elevatePro}</span>
                      </div>
                    </div>
                  </div>

                  {/* Honda Connect Leg Telemetry Grid — single-line labels & units so all 4 boxes stay equal height */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-2.5 min-w-0">
                      <div className="flex items-center gap-1 text-[9.5px] text-[#9eaab6] uppercase whitespace-nowrap">
                        <MapPin className="w-3 h-3 text-[#e4b04a] shrink-0" />
                        <span>Distance</span>
                      </div>
                      <div className="text-sm font-bold text-white mt-1 tabular-nums whitespace-nowrap">
                        {activeLeg.distanceKm} <span className="text-[11px] font-normal text-white/65">km</span>
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-2.5 min-w-0">
                      <div className="flex items-center gap-1 text-[9.5px] text-[#9eaab6] uppercase whitespace-nowrap">
                        <Gauge className="w-3 h-3 text-[#58a6ff] shrink-0" />
                        <span>Avg Speed</span>
                      </div>
                      <div className="text-sm font-bold text-white mt-1 tabular-nums whitespace-nowrap">
                        {activeLeg.avgSpeedKmh} <span className="text-[11px] font-normal text-white/65">km/h</span>
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-2.5 min-w-0">
                      <div className="flex items-center gap-1 text-[9.5px] text-[#9eaab6] uppercase whitespace-nowrap">
                        <Clock className="w-3 h-3 text-[#34A853] shrink-0" />
                        <span>Duration</span>
                      </div>
                      <div className="text-sm font-bold text-white mt-1 tabular-nums whitespace-nowrap">
                        {activeLeg.duration}
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-2.5 min-w-0">
                      <div className="flex items-center gap-1 text-[9.5px] text-[#9eaab6] uppercase whitespace-nowrap">
                        <Award className="w-3 h-3 text-[#ffd100] shrink-0" />
                        <span>App Score</span>
                      </div>
                      <div className="text-sm font-bold text-[#ffd100] mt-1 tabular-nums whitespace-nowrap">
                        {activeLeg.driveScore} <span className="text-[11px] font-normal text-[#ffd100]/70">/100</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
              </div>

              {/* 8-Leg Quick Switcher Timeline */}
              <div className="space-y-2 pt-2.5 border-t border-white/10 shrink-0">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#9eaab6]">
                  <span>SELECT HIGHWAY LEG</span>
                  <span>{activeLeg.odometerHint}</span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {ROUTE_LEGS.map((l, idx) => {
                    const active = idx === activeIdx;
                    const done = Boolean(visited[l.id]);
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => selectLeg(idx)}
                        className={`py-2 px-1 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer flex flex-col items-center gap-0.5 ${
                          active
                            ? "bg-[#ffd100] text-[#1f1c14] shadow-md"
                            : done
                            ? "bg-white/10 text-white hover:bg-white/15"
                            : "bg-white/[0.03] text-white/50 hover:bg-white/10"
                        }`}
                      >
                        <span>0{idx + 1}</span>
                        {done && !active && <Check className="w-2.5 h-2.5 text-[#e4b04a]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verified All-India GPS Track Modal */}
      <AnimatePresence>
        {showGpsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowGpsModal(false)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl rounded-3xl bg-[#11161f] border border-white/15 p-5 sm:p-7 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-[#e4b04a]">
                    Real Navigation & Ownership Map Logs
                  </div>
                  <h3 className="text-xl font-semibold text-white mt-0.5">
                    Jalandhar → Bengaluru All-India GPS Track
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGpsModal(false)}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white cursor-pointer"
                  aria-label="Close GPS proof"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <figure className="rounded-2xl overflow-hidden border border-white/10 bg-black">
                  <img
                    src="media/photos/route-google-line.jpg"
                    loading="lazy"
                    decoding="async"
                    alt="Jalandhar to Bengaluru full route map"
                    className="w-full max-h-[60vh] object-contain mx-auto"
                  />
                  <figcaption className="px-4 py-2.5 bg-[#0b1016] text-xs text-[#9eaab6]">
                    Planned & driven 2,681 km NH 44 cross-country corridor from Punjab to Karnataka.
                  </figcaption>
                </figure>
                <figure className="rounded-2xl overflow-hidden border border-white/10 bg-black">
                  <img
                    src="media/photos/route-google-pins.jpg"
                    alt="India pin drop coverage map"
                    className="w-full max-h-[60vh] object-contain mx-auto"
                  />
                  <figcaption className="px-4 py-2.5 bg-[#0b1016] text-xs text-[#9eaab6]">
                    Cumulative all-India exploration pins alongside the Nov 2026 central spine.
                  </figcaption>
                </figure>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
