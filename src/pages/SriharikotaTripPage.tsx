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
  CheckCircle2,
  Receipt,
  Sparkles,
  ChevronRight,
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
    "radial-gradient(ellipse 80% 50% at 25% 15%, rgba(251, 146, 60, 0.16), transparent 68%)",
  morning:
    "radial-gradient(ellipse 80% 50% at 65% 18%, rgba(56, 189, 248, 0.16), transparent 68%)",
  launch:
    "radial-gradient(ellipse 80% 50% at 50% 18%, rgba(249, 115, 22, 0.2), transparent 68%)",
  afternoon:
    "radial-gradient(ellipse 80% 50% at 35% 15%, rgba(45, 212, 191, 0.15), transparent 68%)",
};

const MOOD_TAG: Record<TimeOfDayMood, string> = {
  evening: "Late Evening Highway Mood",
  morning: "Early Morning Coastal Air",
  launch: "Ignition & Liftoff Atmospheric Peak",
  afternoon: "Warm Afternoon NH 71 Bypass",
};

export function SriharikotaTripPage({ onNavigateHome }: SriharikotaTripPageProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [overviewMode, setOverviewMode] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [activeSeqIdx, setActiveSeqIdx] = useState(2); // Default T-00:00 Ignition & Liftoff
  const [activeTheaterClip, setActiveTheaterClip] = useState<"liftoff" | "mc">("liftoff");
  const [lightbox, setLightbox] = useState<{ src: string; title: string; subtitle?: string } | null>(
    null
  );

  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

  const activeChapter = SRIHARIKOTA_CHAPTERS[activeIdx];
  const activeSeq = LAUNCH_SEQUENCE_STEPS[activeSeqIdx];

  const selectChapter = (idx: number) => {
    const changed = idx !== activeIdx;
    setActiveIdx(idx);
    setShowVideo(false);
    if (soundOn && changed) {
      playIvtecCruisePull(audioCtxRef.current, SRIHARIKOTA_CHAPTERS[idx].distanceKm || 120);
    }
  };

  const selectChapterById = (id: string) => {
    const found = SRIHARIKOTA_CHAPTERS.findIndex((c) => c.id === id);
    if (found >= 0) selectChapter(found);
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

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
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
        </motion.div>

        {/* Interactive Chapter Selector + 3D Corridor Diorama */}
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
                    onClick={() => selectChapter(idx)}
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
                onClick={() => setOverviewMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                  overviewMode
                    ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                    : "bg-white/5 border-white/15 text-[#cbd5e1] hover:text-white"
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>{overviewMode ? "Corridor Overview" : "Chapter Zoom"}</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                  autoPlay
                    ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                    : "bg-white/5 border-white/15 text-[#cbd5e1] hover:text-white"
                }`}
              >
                {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoPlay ? "Pause Tour" : "Auto-Drive"}</span>
              </button>

              <button
                type="button"
                onClick={toggleSound}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                  soundOn
                    ? "bg-[#e4b04a]/20 border-[#e4b04a] text-[#f5d07a]"
                    : "bg-white/5 border-white/15 text-[#cbd5e1] hover:text-white"
                }`}
              >
                {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>i-VTEC</span>
              </button>
            </div>
          </div>

          {/* 3D Map + Active Chapter Story Panel */}
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left: Interactive 3D Corridor Stage */}
            <div className="lg:col-span-7 rounded-3xl bg-[#0c1118] border border-white/12 p-3 sm:p-4 space-y-3 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 text-xs text-[#9fb0c3]">
                  <span className="w-2 h-2 rounded-full bg-[#e4b04a] animate-pulse" />
                  <span className="font-mono">{MOOD_TAG[activeChapter.mood]}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#94a3b8]">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-1 rounded bg-[#e4b04a]" /> Outbound via Srikalahasti
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-1 rounded bg-teal-400" /> Return NH 71 Bypass
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1">
                    <Move className="w-3 h-3" /> Drag Orbit
                  </span>
                </div>
              </div>

              <SriharikotaThreeScene
                activeChapterId={activeChapter.id}
                mood={activeChapter.mood}
                overviewMode={overviewMode}
                onSelectChapter={selectChapterById}
              />

              {/* Active Chapter Visual Proof Hero + Video Toggle */}
              <div className="rounded-2xl overflow-hidden bg-[#080b10] border border-white/10">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-white/[0.02]">
                  <span className="text-xs font-mono text-[#cbd5e1] truncate pr-2">
                    {showVideo && activeChapter.video
                      ? activeChapter.video.label
                      : activeChapter.heroCaption}
                  </span>
                  {activeChapter.video && (
                    <button
                      type="button"
                      onClick={() => setShowVideo((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e4b04a]/15 border border-[#e4b04a]/40 text-[11px] font-semibold text-[#f5d07a] hover:bg-[#e4b04a]/25 cursor-pointer shrink-0"
                    >
                      {showVideo ? (
                        <>
                          <ImageIcon className="w-3 h-3" />
                          <span>View Stills</span>
                        </>
                      ) : (
                        <>
                          <Film className="w-3 h-3" />
                          <span>Play {activeChapter.video.duration}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="relative aspect-[16/9] bg-black">
                  {showVideo && activeChapter.video ? (
                    <video
                      key={activeChapter.video.src}
                      src={activeChapter.video.src}
                      poster={activeChapter.video.poster}
                      controls
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={activeChapter.heroPhoto}
                      alt={activeChapter.heroCaption}
                      className="w-full h-full object-cover cursor-zoom-in"
                      onClick={() =>
                        setLightbox({
                          src: activeChapter.heroPhoto,
                          title: activeChapter.title,
                          subtitle: activeChapter.heroCaption,
                        })
                      }
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Right: Chapter Details + 4 Timestamped Waypoint Cards */}
            <div className="lg:col-span-5 space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeChapter.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  className="rounded-3xl bg-[#0e141e] border border-white/12 p-6 space-y-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono uppercase tracking-wider text-[#e4b04a]">
                        {activeChapter.dateLabel} • {activeChapter.timeLabel}
                      </div>
                      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1">
                        {activeChapter.title}
                      </h2>
                      <div className="text-xs text-[#9fb0c3] mt-1">{activeChapter.subtitle}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-xs">
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5">
                      <div className="text-[10px] font-mono text-[#94a3b8]">CORRIDOR LEG</div>
                      <div className="font-semibold text-white mt-0.5">
                        {activeChapter.distanceKm > 0 ? `${activeChapter.distanceKm} km` : "At Launch Site"}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5">
                      <div className="text-[10px] font-mono text-[#94a3b8]">ODOMETER</div>
                      <div className="font-semibold text-white mt-0.5">
                        {activeChapter.odometerReading}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5">
                      <div className="text-[10px] font-mono text-[#94a3b8]">MILEAGE / NOTE</div>
                      <div className="font-semibold text-[#e4b04a] mt-0.5">
                        {activeChapter.avgEfficiency}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-[#cbd5e1] leading-relaxed">{activeChapter.story}</p>

                  <ul className="space-y-2">
                    {activeChapter.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-[#dbe5f0]">
                        <CheckCircle2 className="w-4 h-4 text-[#e4b04a] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="rounded-2xl bg-[#131b27] border border-teal-400/25 p-3.5 text-xs text-[#bae6fd] leading-relaxed">
                    <span className="font-mono uppercase text-[10px] text-teal-300 block mb-1">
                      Driver Note
                    </span>
                    {activeChapter.proObservation}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* 4 Waypoint Cards for Current Chapter */}
              <div className="grid grid-cols-2 gap-3">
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
                    className="group text-left rounded-2xl overflow-hidden bg-[#0e141e] border border-white/10 hover:border-[#e4b04a]/50 transition-all cursor-pointer"
                  >
                    <div className="aspect-[16/10] bg-black overflow-hidden relative">
                      <img
                        src={wp.photo}
                        alt={wp.label}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 border border-white/15 text-[10px] font-mono text-white">
                        {wp.time}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-semibold text-white truncate">{wp.label}</div>
                      <div className="text-[11px] text-[#94a3b8] line-clamp-1 mt-0.5">{wp.detail}</div>
                    </div>
                  </button>
                ))}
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
                Skyroot Auto Launch Sequencer to Stage-1 ignition and exhaust trail across SDSC SHAR.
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
                  {activeTheaterClip === "liftoff" ? (
                    <video
                      key="liftoff"
                      src="media/isro/videos/vikram1-launch-liftoff.mp4"
                      poster="media/isro/photos/28-vikram1-exhaust-plume.jpg"
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      key="mc"
                      src="media/isro/videos/vikram1-mission-control.mp4"
                      poster="media/isro/photos/30-mission-control-tplus.jpg"
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  )}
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
                    className="w-12 h-16 rounded-lg overflow-hidden border border-white/20 shrink-0 cursor-zoom-in"
                  >
                    <img
                      src="media/isro/photos/32-revvthemetal-yt-milestone.jpg"
                      alt="@revvthemetal YouTube milestone"
                      className="w-full h-full object-cover"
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
                Click Countdown Phase to Inspect Live Board &amp; Sky Frame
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
                              ? "bg-sky-500/25 text-sky-300"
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

              {/* Active Sequence Photo Preview */}
              <div className="rounded-2xl overflow-hidden bg-[#080b10] border border-white/12">
                <div className="aspect-[16/10] relative bg-black">
                  <img
                    src={activeSeq.photo}
                    alt={activeSeq.title}
                    className="w-full h-full object-cover cursor-zoom-in"
                    onClick={() =>
                      setLightbox({
                        src: activeSeq.photo,
                        title: `${activeSeq.tMinus} — ${activeSeq.title}`,
                        subtitle: activeSeq.detail,
                      })
                    }
                  />
                </div>
                <div className="p-3.5 text-xs text-[#cbd5e1] leading-relaxed">
                  {activeSeq.detail}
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

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                <div className="aspect-[4/3] bg-black relative overflow-hidden">
                  <img
                    src={rec.photo}
                    alt={rec.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] font-mono text-[#e4b04a]">
                    {rec.category}
                  </span>
                </div>
                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono text-[#94a3b8]">{rec.timestamp}</div>
                    <h3 className="text-sm font-semibold text-white mt-0.5">{rec.title}</h3>
                    <div className="text-xs text-[#9fb0c3] mt-0.5">{rec.location}</div>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                    <span className="text-base font-serif font-semibold text-[#e4b04a]">
                      {rec.amount}
                    </span>
                    <span className="text-[10px] font-mono text-white/60 group-hover:text-white">
                      Inspect →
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
                  setLightbox({ src: snap.photo, title: snap.label, subtitle: `Odometer ${snap.odo} • ${snap.avg}` })
                }
                className="rounded-2xl overflow-hidden bg-[#0e141e] border border-white/12 flex flex-col sm:flex-row cursor-zoom-in group"
              >
                <div className="sm:w-52 aspect-video sm:aspect-auto bg-black shrink-0 overflow-hidden">
                  <img
                    src={snap.photo}
                    alt={snap.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex flex-col justify-center space-y-1.5">
                  <div className="text-[11px] font-mono text-[#e4b04a]">{snap.label}</div>
                  <div className="text-xl font-serif font-semibold text-white flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-sky-400" />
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

        {/* Launch Site Moments & Portraits Gallery */}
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

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SITE_GALLERY_FRAMES.map((frame) => (
              <div
                key={frame.src}
                onClick={() =>
                  setLightbox({ src: frame.src, title: frame.title, subtitle: frame.tag })
                }
                className="group relative rounded-2xl overflow-hidden bg-[#0e141e] border border-white/10 aspect-[4/3] cursor-pointer"
              >
                <img
                  src={frame.src}
                  alt={frame.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-full bg-black/65 border border-white/15 text-[10px] font-mono text-[#e4b04a]">
                    {frame.tag}
                  </span>
                </div>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="w-7 h-7 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-white">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="text-sm font-medium text-white">{frame.title}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Clean Route Bypass Summary Strip */}
        <section className="rounded-3xl bg-[#0e141e] border border-teal-400/25 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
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
