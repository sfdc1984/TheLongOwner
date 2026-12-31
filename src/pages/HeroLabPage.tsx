import { useEffect, useRef, useState } from "react";
import { OWNERSHIP_PASSPORT } from "../data/elevateData";

interface HeroLabPageProps {
  onOpenReport: () => void;
  onOpenSection: (sectionId: string) => void;
  onBackHome: () => void;
}

const LAB_CLIPS = [
  {
    id: "mp-bonnet",
    label: "MP Bonnet Horizon",
    meta: "Bundelkhand NH 44 • 13:19",
    src: "media/videos/mp-bonnet-horizon.mp4",
    poster: "media/photos/bonnet-mp-crest.jpg",
  },
  {
    id: "betwa",
    label: "Betwa River Bridge",
    meta: "Central India • 14:10",
    src: "media/videos/betwa-bridge.mp4",
    poster: "media/photos/river-bridge-mp.jpg",
  },
  {
    id: "blr-night",
    label: "02:08 AM Bengaluru",
    meta: "Airport Approach • Leg 08",
    src: "media/videos/bangalore-2am-approach.mp4",
    poster: "media/photos/blr-airport-sign.jpg",
  },
];

const TYPEWRITER_COPY =
  "Glad you stopped in. One owner, 25,249 km across real Indian highways, zero sponsorships. Move your mouse to scrub the road — what would you like to inspect?";

function useTypewriter(text: string, speed = 34, startDelay = 450) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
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

export function HeroLabPage({
  onOpenReport,
  onOpenSection,
  onBackHome,
}: HeroLabPageProps) {
  const [clipIdx, setClipIdx] = useState(0);
  const [pillsVisible, setPillsVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [timeText, setTimeText] = useState("00:00.0");
  const [durationText, setDurationText] = useState("--:--.-");
  const [copiedContact, setCopiedContact] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const seekingRef = useRef(false);
  const targetTimeRef = useRef(0);
  const lastXRef = useRef<number | null>(null);

  const clip = LAB_CLIPS[clipIdx];
  const { displayed, done } = useTypewriter(TYPEWRITER_COPY, 32, 420);

  // Pills fade in independently of typewriter completion
  useEffect(() => {
    const t = window.setTimeout(() => setPillsVisible(true), 380);
    return () => window.clearTimeout(t);
  }, []);

  // Mouse & touch horizontal video scrubbing with queued onSeeked guard
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const SENSITIVITY = 0.85;

    const formatTime = (secs: number) => {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${String(m).padStart(2, "0")}:${s.toFixed(1).padStart(4, "0")}`;
    };

    const flushSeek = () => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      if (seekingRef.current) return;
      const next = targetTimeRef.current;
      if (Math.abs(video.currentTime - next) < 0.015) return;
      seekingRef.current = true;
      video.currentTime = next;
    };

    const applyDeltaX = (clientX: number) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      if (lastXRef.current === null) {
        lastXRef.current = clientX;
        return;
      }
      const delta = clientX - lastXRef.current;
      lastXRef.current = clientX;
      const offset = (delta / Math.max(1, window.innerWidth)) * SENSITIVITY * video.duration;
      const clamped = Math.max(0, Math.min(video.duration, targetTimeRef.current + offset));
      targetTimeRef.current = clamped;
      setProgress((clamped / video.duration) * 100);
      setTimeText(formatTime(clamped));
      flushSeek();
    };

    const onMouseMove = (e: MouseEvent) => applyDeltaX(e.clientX);
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) lastXRef.current = e.touches[0].clientX;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) applyDeltaX(e.touches[0].clientX);
    };
    const onSeeked = () => {
      seekingRef.current = false;
      const video = videoRef.current;
      if (video && Math.abs(video.currentTime - targetTimeRef.current) >= 0.015) {
        flushSeek();
      }
    };
    const onLoadedMeta = () => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration)) return;
      targetTimeRef.current = 0;
      lastXRef.current = null;
      seekingRef.current = false;
      setProgress(0);
      setTimeText("00:00.0");
      setDurationText(formatTime(video.duration));
      // Jump slightly forward so the very first frame renders sharply
      try {
        video.currentTime = Math.min(0.05, video.duration);
      } catch {
        // ignore seek before ready
      }
    };

    const video = videoRef.current;
    if (video) {
      video.addEventListener("seeked", onSeeked);
      video.addEventListener("loadedmetadata", onLoadedMeta);
      if (video.readyState >= 1) onLoadedMeta();
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      if (video) {
        video.removeEventListener("seeked", onSeeked);
        video.removeEventListener("loadedmetadata", onLoadedMeta);
      }
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [clipIdx]);

  const handleCopyContact = async () => {
    const { emailUserCodes, emailDomainCodes } = OWNERSHIP_PASSPORT.contact;
    const addr =
      String.fromCharCode(...emailUserCodes) +
      String.fromCharCode(64) +
      String.fromCharCode(...emailDomainCodes);
    try {
      await navigator.clipboard.writeText(addr);
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedContact(true);
    window.setTimeout(() => setCopiedContact(false), 2200);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#07090d] text-white">
      {/* Full-screen mouse-scrubbed road video */}
      <video
        key={clip.id}
        ref={videoRef}
        src={clip.src}
        poster={clip.poster}
        muted
        playsInline
        preload="auto"
        className="fixed inset-0 z-0 h-full w-full object-cover object-center"
      />

      {/* Gradient scrim for crisp editorial legibility */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "linear-gradient(95deg, rgba(7,9,13,0.88) 0%, rgba(7,9,13,0.62) 42%, rgba(7,9,13,0.22) 100%), linear-gradient(180deg, rgba(7,9,13,0.62) 0%, transparent 25%, transparent 72%, rgba(7,9,13,0.88) 100%)",
        }}
      />

      {/* Minimal Top Bar */}
      <header className="fixed top-0 inset-x-0 z-10 px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <span className="text-lg sm:text-xl font-bold tracking-tight text-white">
            TheLongOwner
          </span>
          <span className="px-2 py-0.5 rounded-full border border-[#e4b04a]/45 bg-[#e4b04a]/10 text-[9px] font-mono uppercase tracking-[0.18em] text-[#e4b04a]">
            Hero Lab
          </span>
        </button>

        <button
          type="button"
          onClick={onBackHome}
          className="px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-xs font-medium text-white hover:border-[#e4b04a] hover:text-[#e4b04a] transition-colors cursor-pointer"
        >
          ← Back to Homepage
        </button>
      </header>

      {/* Hero Foreground Content */}
      <main className="relative z-[2] min-h-screen flex flex-col justify-end md:justify-center pb-28 md:pb-12 px-5 sm:px-8 md:px-12">
        <div className="max-w-2xl space-y-5 sm:space-y-6">
          <div className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e4b04a]" />
            <span>Independent Ownership Journal • {clip.meta}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.03]">
            25,249 km in a{" "}
            <span className="text-[#e4b04a]">Honda Elevate</span>
            <br className="hidden sm:block" /> ZX CVT
          </h1>

          {/* Typewriter line with blinking gold cursor */}
          <p className="text-lg sm:text-[23px] leading-[1.38] font-normal text-white/92 min-h-[78px] sm:min-h-[96px]">
            {displayed}
            {!done && (
              <span
                className="inline-block w-[2px] h-[1.05em] bg-[#e4b04a] align-middle ml-1 animate-pulse"
                aria-hidden="true"
              />
            )}
          </p>

          {/* Action Pill Buttons (independent fade-in at 380ms) */}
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
              className="px-5 py-2 rounded-full bg-white text-[#07090d] text-xs sm:text-sm font-semibold hover:bg-[#e4b04a] transition-colors cursor-pointer whitespace-nowrap"
            >
              Read Field Report
            </button>
            <button
              type="button"
              onClick={() => onOpenSection("expedition")}
              className="px-4 py-2 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer whitespace-nowrap"
            >
              Explore NH 44 Route
            </button>
            <button
              type="button"
              onClick={() => onOpenSection("second-test-drive")}
              className="px-4 py-2 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer whitespace-nowrap"
            >
              Second Test Drive
            </button>
            <button
              type="button"
              onClick={() => onOpenSection("drivelab")}
              className="px-4 py-2 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer whitespace-nowrap"
            >
              DriveLab
            </button>
            <button
              type="button"
              onClick={handleCopyContact}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-transparent border border-white/60 text-white text-xs sm:text-sm font-medium hover:bg-white hover:text-[#07090d] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="underline underline-offset-2">
                {copiedContact ? "Email copied" : "Copy owner email"}
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <rect x="3.5" y="3.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.2" />
                <path d="M2 8.5V2C2 1.44772 2.44772 1 3 1H8.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </main>

      {/* Bottom Scrub Bar + Clip Switcher */}
      <footer className="fixed bottom-0 inset-x-0 z-10 px-5 sm:px-8 pb-5 pt-4 space-y-3">
        <div className="h-[2px] w-full bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#e4b04a] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {LAB_CLIPS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setClipIdx(idx)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                  idx === clipIdx
                    ? "bg-[#e4b04a] text-[#07090d] font-bold"
                    : "bg-black/55 backdrop-blur-md border border-white/15 text-white/80 hover:border-white/45"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="text-[11px] font-mono text-white/80 bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full tabular-nums">
            Move mouse ↔ to scrub • {timeText} / {durationText}
          </div>
        </div>
      </footer>
    </div>
  );
}
