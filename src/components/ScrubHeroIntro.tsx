import { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";

interface ScrubHeroIntroProps {
  onOpenReport: () => void;
  onJumpToSection: (sectionId: string) => void;
}

interface HeroClip {
  id: string;
  label: string;
  meta: string;
  src: string;
  poster: string;
  trimStart?: number;
  trimEnd?: number;
}

const HERO_CLIPS: HeroClip[] = [
  {
    id: "evening-expressway",
    label: "Night Expressway",
    meta: "Sriharikota Run • Clean Paved 3-Lane Highway",
    src: "media/isro/videos/evening-highway-drive.mp4",
    poster: "media/videos/hero-poster-night.jpg",
  },
  {
    id: "tirupati-clean",
    label: "Tirupati Bypass",
    meta: "Clean Bonnet View • Empty Window (0–6s)",
    src: "media/videos/hero-tirupati-trim.mp4",
    poster: "media/videos/hero-poster-tirupati.jpg",
  },
  {
    id: "pulicat-lake",
    label: "Pulicat Bridge",
    meta: "Sriharikota Causeway • Sticker-Free Bonnet",
    src: "media/videos/hero-pulicat-trim.mp4",
    poster: "media/videos/hero-poster-pulicat.jpg",
  },
];

const INTRO_LINE =
  "One owner, real Indian highways, zero sponsorships. Move your mouse across the frame to scrub the drive — or scroll down into the garage.";

function useTypewriter(text: string, speed = 28, startDelay = 350) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplayed(text);
      setDone(true);
      return;
    }

    setDisplayed("");
    setDone(false);
    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      let i = 0;
      intervalId = window.setInterval(() => {
        i += 1;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) {
          setDone(true);
          if (intervalId) window.clearInterval(intervalId);
        }
      }, speed);
    }, startDelay);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [text, speed, startDelay]);

  return { displayed, done };
}

export function ScrubHeroIntro({
  onOpenReport,
  onJumpToSection,
}: ScrubHeroIntroProps) {
  const [clipIdx, setClipIdx] = useState(0);
  const [pillsVisible, setPillsVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [timeText, setTimeText] = useState("00:00.0");
  const [durationText, setDurationText] = useState("--:--.-");
  const [isBuffering, setIsBuffering] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const seekingRef = useRef(false);
  const targetTimeRef = useRef(0);
  const primedRef = useRef(false);
  const primingRef = useRef(false);
  const pendingRatioRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const clip = HERO_CLIPS[clipIdx];
  const { displayed, done } = useTypewriter(INTRO_LINE, 26, 360);

  useEffect(() => {
    const t = window.setTimeout(() => setPillsVisible(true), 320);
    return () => window.clearTimeout(t);
  }, []);

  // Mouse & touch scrubbing mapped directly edge-to-edge (left = 0%, right = 100%)
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    primedRef.current = false;
    primingRef.current = false;
    pendingRatioRef.current = null;
    seekingRef.current = false;
    targetTimeRef.current = 0;
    setIsBuffering(true);

    const formatTime = (secs: number) => {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${String(m).padStart(2, "0")}:${s.toFixed(1).padStart(4, "0")}`;
    };

    const getBounds = (video: HTMLVideoElement) => {
      const start = Math.max(0, clip.trimStart ?? 0);
      const end = Math.min(video.duration, clip.trimEnd ?? video.duration);
      const span = Math.max(0.1, end - start);
      return { start, end, span };
    };

    const flushSeek = () => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      if (seekingRef.current) return;
      const next = targetTimeRef.current;
      if (Math.abs(video.currentTime - next) < 0.015) return;
      seekingRef.current = true;
      try {
        video.currentTime = next;
      } catch {
        seekingRef.current = false;
      }
    };

    // iOS Safari won't decode/paint frames for a paused video until it has played once
    // (even muted). Priming play->pause unlocks instant scrubbing on iPhone.
    const primeVideo = () => {
      const video = videoRef.current;
      if (!video || primedRef.current || primingRef.current) return;
      primingRef.current = true;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      if (video.readyState === 0) {
        video.load();
      }
      const p = video.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          primingRef.current = false;
          primedRef.current = true;
          video.pause();
          if (Number.isFinite(video.duration) && video.duration > 0) {
            const { start, span } = getBounds(video);
            const resumeTime =
              pendingRatioRef.current !== null
                ? start + pendingRatioRef.current * span
                : targetTimeRef.current || start;
            pendingRatioRef.current = null;
            targetTimeRef.current = resumeTime;
            flushSeek();
          }
        }).catch(() => {
          primingRef.current = false;
          // Will retry on next user gesture (touchstart / pointerdown / click)
        });
      } else {
        primingRef.current = false;
      }
    };

    const applyClientX = (clientX: number) => {
      const video = videoRef.current;
      const section = sectionRef.current;
      if (!video || !section) return;
      const rect = section.getBoundingClientRect();
      // Slight 2% edge buffer so reaching near the window edge cleanly snaps to 0% or 100%
      const raw = (clientX - rect.left) / Math.max(1, rect.width);
      const ratio = raw <= 0.02 ? 0 : raw >= 0.98 ? 1 : raw;

      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        pendingRatioRef.current = ratio;
        setProgress(ratio * 100);
        primeVideo();
        return;
      }

      if (!primedRef.current) {
        primeVideo();
      }
      const { start, span } = getBounds(video);
      const clamped = start + ratio * span;
      targetTimeRef.current = clamped;
      setProgress(ratio * 100);
      setTimeText(formatTime(ratio * span));
      flushSeek();
    };

    const onMouseMove = (e: MouseEvent) => applyClientX(e.clientX);
    const onPointerDown = () => primeVideo();
    const onTouchStart = (e: TouchEvent) => {
      primeVideo();
      if (e.touches[0]) {
        touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || !touchStartRef.current) return;
      const dx = Math.abs(t.clientX - touchStartRef.current.x);
      const dy = Math.abs(t.clientY - touchStartRef.current.y);
      // Only scrub on intentional horizontal/diagonal drags, not straight vertical scrolls
      if (dx > 8 && dx >= dy * 0.7) {
        applyClientX(t.clientX);
      }
    };
    const onTouchEnd = () => {
      touchStartRef.current = null;
    };
    const onSeeked = () => {
      seekingRef.current = false;
      setIsBuffering(false);
      const video = videoRef.current;
      if (video && Math.abs(video.currentTime - targetTimeRef.current) >= 0.015) {
        flushSeek();
      }
    };
    const onCanPlay = () => {
      setIsBuffering(false);
      flushSeek();
    };
    const onWaiting = () => {
      setIsBuffering(true);
    };
    const onLoadedMeta = () => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration)) return;
      const { start, span } = getBounds(video);
      const ratio = pendingRatioRef.current ?? 0;
      const initTime = start + ratio * span;
      targetTimeRef.current = initTime;
      seekingRef.current = false;
      setProgress(ratio * 100);
      setTimeText(formatTime(ratio * span));
      setDurationText(formatTime(span));
      if (primedRef.current) {
        flushSeek();
      } else {
        try {
          video.currentTime = Math.min(initTime + 0.05, video.duration);
        } catch {
          // ignore seek before ready
        }
      }
    };

    const section = sectionRef.current;
    const video = videoRef.current;
    if (video) {
      // Set imperatively so iOS Safari honors autoplay-muted unlock reliably
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.setAttribute("webkit-playsinline", "true");
      video.addEventListener("seeked", onSeeked);
      video.addEventListener("canplay", onCanPlay);
      video.addEventListener("loadeddata", onCanPlay);
      video.addEventListener("waiting", onWaiting);
      video.addEventListener("loadedmetadata", onLoadedMeta);
      if (video.readyState === 0) {
        video.load();
      } else {
        onLoadedMeta();
        if (video.readyState >= 2) setIsBuffering(false);
      }
      // Attempt silent prime right away on mount
      primeVideo();
    }
    if (section) {
      section.addEventListener("mousemove", onMouseMove, { passive: true });
      section.addEventListener("pointerdown", onPointerDown, { passive: true });
      section.addEventListener("touchstart", onTouchStart, { passive: true });
      section.addEventListener("touchmove", onTouchMove, { passive: true });
      section.addEventListener("touchend", onTouchEnd, { passive: true });
    }

    return () => {
      if (video) {
        video.removeEventListener("seeked", onSeeked);
        video.removeEventListener("canplay", onCanPlay);
        video.removeEventListener("loadeddata", onCanPlay);
        video.removeEventListener("waiting", onWaiting);
        video.removeEventListener("loadedmetadata", onLoadedMeta);
      }
      if (section) {
        section.removeEventListener("mousemove", onMouseMove);
        section.removeEventListener("pointerdown", onPointerDown);
        section.removeEventListener("touchstart", onTouchStart);
        section.removeEventListener("touchmove", onTouchMove);
        section.removeEventListener("touchend", onTouchEnd);
      }
    };
  }, [clipIdx]);

  return (
    <section
      ref={sectionRef}
      id="intro"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#07090d] text-white flex flex-col justify-between"
    >
      {/* Contained full-bleed mouse-scrubbed road video (scrolls away cleanly) */}
      <video
        key={clip.id}
        ref={videoRef}
        src={clip.src}
        poster={clip.poster}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 z-0 h-full w-full object-cover object-center"
      />

      {/* Top/left/bottom editorial gradient scrim so Navbar and text stay crisp */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "linear-gradient(95deg, rgba(7,9,13,0.86) 0%, rgba(7,9,13,0.56) 44%, rgba(7,9,13,0.18) 100%), linear-gradient(180deg, rgba(7,9,13,0.72) 0%, rgba(7,9,13,0.08) 26%, transparent 66%, rgba(7,9,13,0.95) 100%)",
        }}
      />

      {/* Spacer for fixed Navbar */}
      <div className="h-20 shrink-0" aria-hidden="true" />

      {/* Calm Light-Phone-inspired editorial center */}
      <div className="relative z-[2] max-w-7xl w-full mx-auto px-5 sm:px-8 flex-1 flex flex-col justify-end md:justify-center pb-8 md:pb-6">
        <div className="max-w-2xl space-y-4 sm:space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[11px] font-mono uppercase tracking-[0.14em] text-[#e4b04a]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e4b04a] shrink-0" />
            <span>Independent owner project • Not affiliated with Honda</span>
          </div>

          <h1 className="font-serif text-5xl sm:text-6xl xl:text-7xl font-semibold tracking-tight leading-[0.96] text-white">
            <span className="text-[#e4b04a]">25,249 km</span> in a
            <br />
            Honda Elevate ZX CVT
          </h1>

          <p className="text-sm sm:text-base md:text-lg leading-relaxed font-normal text-[#d8e0ea] max-w-xl min-h-[54px] sm:min-h-[60px]">
            {displayed}
            {!done && (
              <span
                className="inline-block w-[2px] h-[1.05em] bg-[#e4b04a] align-middle ml-1 animate-pulse"
                aria-hidden="true"
              />
            )}
          </p>

          <div
            className="flex flex-wrap items-center gap-2 pt-1"
            style={{
              opacity: pillsVisible ? 1 : 0,
              transform: pillsVisible ? "translateY(0)" : "translateY(8px)",
              transition: "opacity 0.4s ease, transform 0.4s ease",
            }}
          >
            <button
              type="button"
              onClick={onOpenReport}
              className="px-5 py-2.5 rounded-full bg-white text-[#07090d] text-xs sm:text-sm font-semibold hover:bg-[#e4b04a] transition-colors cursor-pointer whitespace-nowrap"
            >
              Read Field Report
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection("showroom")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Explore Garage</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection("expedition")}
              className="px-4 py-2.5 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer whitespace-nowrap"
            >
              NH 44 Route
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection("second-test-drive")}
              className="px-4 py-2.5 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer whitespace-nowrap"
            >
              Second Test Drive
            </button>
          </div>
        </div>
      </div>

      {/* Bottom thin gold scrub bar + clip switcher + scroll cue */}
      <div className="relative z-[2] max-w-7xl w-full mx-auto px-5 sm:px-8 pb-5 pt-2 space-y-3">
        <div className="h-[2px] w-full bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#e4b04a]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {HERO_CLIPS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setClipIdx(idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                  idx === clipIdx
                    ? "bg-[#e4b04a] text-[#07090d] font-bold"
                    : "bg-black/55 backdrop-blur-md border border-white/15 text-white/80 hover:border-white/45"
                }`}
              >
                {idx === clipIdx && isBuffering && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#07090d] animate-ping"
                    aria-hidden="true"
                  />
                )}
                <span>{c.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex text-[11px] font-mono text-white/80 bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full tabular-nums">
              Move mouse ↔ to scrub • {timeText} / {durationText}
            </span>
            <button
              type="button"
              onClick={() => onJumpToSection("showroom")}
              aria-label="Scroll down to showroom garage"
              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-white/75 hover:text-[#e4b04a] transition-colors px-2 py-1 cursor-pointer"
            >
              <span>Scroll</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
