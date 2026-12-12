import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { RailGarmentSlot } from "../data/hondaCatalogData";

interface AtelierBoutiqueRailProps {
  slots: RailGarmentSlot[];
  isDaylight: boolean;
  shouldReduceMotion: boolean;
  isModalOpen: boolean;
  hoveredIdx: number | null;
  onHoverIdxChange: (idx: number | null) => void;
  onSelectSlot: (idx: number, sourceRect?: DOMRect) => void;
}

interface ItemPhysState {
  offset: number;
  angle: number;
  angularVel: number;
}

export function AtelierBoutiqueRail({
  slots,
  isDaylight,
  shouldReduceMotion,
  isModalOpen,
  hoveredIdx,
  onHoverIdxChange,
  onSelectSlot,
}: AtelierBoutiqueRailProps) {
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const gRefs = useRef<(HTMLDivElement | null)[]>([]);
  const swayRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const thumbRef = useRef<HTMLDivElement | null>(null);

  const [zoneSize, setZoneSize] = useState<{ w: number; h: number }>({ w: 1280, h: 390 });
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(
    typeof document === "undefined" ? true : document.visibilityState === "visible"
  );
  const [spotlightIdx, setSpotlightIdx] = useState<number>(0);
  const [tappedIdx, setTappedIdx] = useState<number | null>(null);
  const [isTouchEnv, setIsTouchEnv] = useState(false);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [scrollEdges, setScrollEdges] = useState<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  // Mutable physics & scroll refs for 60fps loop without React re-render overhead
  const scrollRef = useRef({ target: 0, cur: 0, vel: 0, max: 0, startX: 0, gap: 154 });
  const scrollEdgesRef = useRef({ left: false, right: false });
  const zoneWRef = useRef(1280);
  zoneWRef.current = zoneSize.w;
  const hasInteractedRef = useRef(false);
  const spotlightDeckRef = useRef<number[]>([]);
  const physRef = useRef<ItemPhysState[]>([]);
  const dragRef = useRef<{
    down: boolean;
    moved: boolean;
    startX: number;
    startTarget: number;
    lastX: number;
    lastT: number;
    vx: number;
  }>({
    down: false,
    moved: false,
    startX: 0,
    startTarget: 0,
    lastX: 0,
    lastT: 0,
    vx: 0,
  });

  const featuredIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : tappedIdx !== null
      ? tappedIdx
      : !shouldReduceMotion && isVisible && isTabActive && !isModalOpen && slots.length > 0
      ? spotlightIdx % slots.length
      : null;

  const featuredIdxRef = useRef<number | null>(featuredIdx);
  featuredIdxRef.current = featuredIdx;

  // Detect coarse pointer / touch environment
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: none)");
    setIsTouchEnv(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsTouchEnv(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  // Measure rail container width & height responsively
  useEffect(() => {
    const el = zoneRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setZoneSize({ w: rect.width, h: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // IntersectionObserver & document visibility pause when off-screen
  useEffect(() => {
    const el = zoneRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabActive(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Reset / initialize physics array whenever slot list changes
  useEffect(() => {
    physRef.current = slots.map(() => ({ offset: 0, angle: 0, angularVel: 0 }));
    const makeShuffledDeck = (exclude?: number) => {
      const indices = Array.from({ length: slots.length }, (_, i) => i).filter((i) => i !== exclude);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      // Ensure end items appear early so visitors see far-end pieces without waiting
      if (slots.length >= 9) {
        const tailIdx = indices.findIndex((idx) => idx >= slots.length - 2);
        if (tailIdx > 2) {
          [indices[1], indices[tailIdx]] = [indices[tailIdx], indices[1]];
        }
      }
      return indices;
    };

    const initialDeck = makeShuffledDeck();
    const firstPick = initialDeck.shift() ?? 0;
    spotlightDeckRef.current = initialDeck;
    setSpotlightIdx(firstPick);
    setTappedIdx(null);
    scrollRef.current.target = 0;
    scrollRef.current.cur = 0;

    if (shouldReduceMotion) {
      setIntroDone(true);
      return;
    }

    setIntroDone(false);
    hasInteractedRef.current = false;
    const timers: number[] = [];
    slots.forEach((_, idx) => {
      const tid = window.setTimeout(() => {
        const st = physRef.current[idx];
        if (st) {
          st.angularVel += idx % 2 === 0 ? 1.65 : -1.65;
        }
        if (idx === slots.length - 1) setIntroDone(true);
      }, idx * 70 + 280);
      timers.push(tid);
    });

    // Gentle discovery sweep right -> rest within first ~2.2 seconds when hidden garments sit off-screen
    const nudgeRightTimer = window.setTimeout(() => {
      if (hasInteractedRef.current || scrollRef.current.max <= 12) return;
      scrollRef.current.target = scrollRef.current.max;
    }, 950);

    const nudgeReturnTimer = window.setTimeout(() => {
      if (hasInteractedRef.current) return;
      const st = physRef.current[firstPick];
      const itemNaturalX = scrollRef.current.startX + firstPick * scrollRef.current.gap;
      if (st) st.angularVel += -0.6;
      scrollRef.current.target =
        scrollRef.current.max > 0
          ? Math.max(0, Math.min(scrollRef.current.max, itemNaturalX - zoneWRef.current * 0.5))
          : 0;
    }, 2250);

    timers.push(nudgeRightTimer, nudgeReturnTimer);
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [slots, shouldReduceMotion]);

  // Randomized non-repeating showcase across all hanging pieces (stops on hover/tap/modal/reduced-motion/offscreen)
  useEffect(() => {
    if (
      shouldReduceMotion ||
      !isVisible ||
      !isTabActive ||
      isModalOpen ||
      hoveredIdx !== null ||
      tappedIdx !== null ||
      slots.length <= 1
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setSpotlightIdx((prev) => {
        if (spotlightDeckRef.current.length === 0) {
          const fresh = Array.from({ length: slots.length }, (_, i) => i).filter((i) => i !== prev);
          for (let i = fresh.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
          }
          spotlightDeckRef.current = fresh;
        }
        const next = spotlightDeckRef.current.shift() ?? (prev + 1) % slots.length;

        // Nudge pendulum gently as piece pops forward
        const st = physRef.current[next];
        if (st) st.angularVel += next % 2 === 0 ? -0.9 : 0.9;

        // Smoothly glide rail whenever the random highlight sits near or outside visible bounds
        const { startX, gap, cur, max } = scrollRef.current;
        if (max > 0) {
          const itemNaturalX = startX + next * gap;
          const screenX = itemNaturalX - cur;
          if (screenX < 120 || screenX > zoneSize.w - 120) {
            scrollRef.current.target = Math.max(
              0,
              Math.min(max, itemNaturalX - zoneSize.w * 0.5)
            );
          }
        }
        return next;
      });
    }, 2600);
    return () => window.clearInterval(id);
  }, [
    shouldReduceMotion,
    isVisible,
    isTabActive,
    isModalOpen,
    hoveredIdx,
    tappedIdx,
    slots.length,
    zoneSize.w,
  ]);

  // Compute responsive curved rail geometry
  const isMobile = zoneSize.w < 768;
  const railBaseY = isMobile ? 24 : 30;
  const railSag = isMobile ? 22 : 44;
  const gap = isMobile ? 102 : zoneSize.w < 1100 ? 132 : 154;
  const edgePad = isMobile ? 74 : 112;
  const naturalSpan = Math.max(0, slots.length - 1) * gap;
  const startX =
    naturalSpan + 2 * edgePad <= zoneSize.w ? (zoneSize.w - naturalSpan) / 2 : edgePad;
  const maxScroll = Math.max(0, startX + naturalSpan + edgePad - zoneSize.w);

  scrollRef.current.gap = gap;
  scrollRef.current.startX = startX;
  scrollRef.current.max = maxScroll;
  if (scrollRef.current.target > maxScroll) scrollRef.current.target = maxScroll;

  const railYAt = useCallback(
    (x: number) => {
      const half = Math.max(1, zoneSize.w / 2);
      const t = (x - half) / half;
      return railBaseY + railSag * (1 - t * t);
    },
    [zoneSize.w, railBaseY, railSag]
  );

  // Main requestAnimationFrame loop: inertia scroll + damped pendulum sway + neighbor parting
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(3, Math.max(0.25, (now - lastTime) / 16.667));
      lastTime = now;

      const s = scrollRef.current;
      const prevCur = s.cur;
      if (shouldReduceMotion) {
        s.cur = s.target;
        s.vel = 0;
      } else {
        s.cur += (s.target - s.cur) * (1 - Math.pow(1 - 0.088, dt));
        if (Math.abs(s.target - s.cur) < 0.05) s.cur = s.target;
        s.vel = (s.cur - prevCur) / dt;
      }

      const fIdx = featuredIdxRef.current;
      const spacingScale = isMobile ? 0.65 : 1;
      const animActive = !shouldReduceMotion && isVisible && isTabActive && !isModalOpen;

      for (let i = 0; i < slots.length; i++) {
        let st = physRef.current[i];
        if (!st) {
          st = { offset: 0, angle: 0, angularVel: 0 };
          physRef.current[i] = st;
        }

        // Neighbor parting offset
        let targetOffset = 0;
        if (fIdx !== null && fIdx !== i) {
          const dist = Math.abs(i - fIdx);
          const mag = [0, 38, 18, 7, 0][Math.min(4, dist)] * spacingScale;
          targetOffset = Math.sign(i - fIdx) * mag;
        }
        st.offset += shouldReduceMotion
          ? targetOffset - st.offset
          : (targetOffset - st.offset) * (1 - Math.pow(1 - 0.16, dt));

        // Damped spring pendulum sway anchored at hook
        if (animActive) {
          const travelTilt = Math.max(-7, Math.min(7, -s.vel * 0.24));
          const idleBreeze =
            fIdx === i
              ? 0
              : Math.sin(now * 0.0014 * (1 + (i % 4) * 0.14) + i * 1.15) * 1.35;
          const targetAngle = travelTilt + idleBreeze;
          st.angularVel += (targetAngle - st.angle) * 0.055 * dt;
          st.angularVel *= Math.pow(0.88, dt);
          st.angle += st.angularVel * dt;
        } else {
          st.angle = 0;
          st.angularVel = 0;
        }

        const x = s.startX + i * s.gap - s.cur + st.offset;
        const y = railYAt(x) - 3;

        const gEl = gRefs.current[i];
        if (gEl) {
          gEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        }
        const swayEl = swayRefs.current[i];
        if (swayEl) {
          swayEl.style.transform = `rotate(${st.angle.toFixed(2)}deg)`;
        }
      }

      if (thumbRef.current && s.max > 0) {
        const pct = Math.max(0, Math.min(1, s.cur / s.max));
        thumbRef.current.style.left = `${(pct * 58).toFixed(2)}%`;
      } else if (thumbRef.current) {
        thumbRef.current.style.left = "21%";
      }

      const nextLeft = s.max > 12 && s.cur > 10;
      const nextRight = s.max > 12 && s.cur < s.max - 10;
      if (
        nextLeft !== scrollEdgesRef.current.left ||
        nextRight !== scrollEdgesRef.current.right
      ) {
        scrollEdgesRef.current = { left: nextLeft, right: nextRight };
        setScrollEdges({ left: nextLeft, right: nextRight });
      }

      if (isVisible && isTabActive) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [slots.length, shouldReduceMotion, isVisible, isTabActive, isModalOpen, isMobile, railYAt]);

  // Horizontal wheel scroll along rail (only intercepts clear horizontal scroll or Shift+Wheel so vertical page scrolling stays natural)
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (isModalOpen || scrollRef.current.max <= 0) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      e.preventDefault();
      hasInteractedRef.current = true;
      const delta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      scrollRef.current.target = Math.max(
        0,
        Math.min(scrollRef.current.max, scrollRef.current.target + delta * 0.95)
      );
    }
  };

  // Drag inertia across rail
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isModalOpen) return;
    dragRef.current = {
      down: true,
      moved: false,
      startX: e.clientX,
      startTarget: scrollRef.current.target,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.down) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      hasInteractedRef.current = true;
      setIsDraggingUI(true);
      onHoverIdxChange(null);
      setTappedIdx(null);
    }
    if (d.moved) {
      const now = performance.now();
      const dt = Math.max(8, now - d.lastT);
      d.vx = (e.clientX - d.lastX) / dt;
      d.lastX = e.clientX;
      d.lastT = now;
      scrollRef.current.target = Math.max(
        0,
        Math.min(scrollRef.current.max, d.startTarget - dx * 1.15)
      );
    }
  };

  const handlePointerUp = () => {
    const d = dragRef.current;
    if (!d.down) return;
    const wasDrag = d.moved;
    d.down = false;
    setIsDraggingUI(false);
    if (wasDrag) {
      scrollRef.current.target = Math.max(
        0,
        Math.min(scrollRef.current.max, scrollRef.current.target - d.vx * 240)
      );
      // Clear moved after tick so synthetic click inside child doesn't open quick-view
      window.setTimeout(() => {
        dragRef.current.moved = false;
      }, 40);
    }
  };

  const nudgeRail = (dir: -1 | 1) => {
    hasInteractedRef.current = true;
    scrollRef.current.target = Math.max(
      0,
      Math.min(scrollRef.current.max, scrollRef.current.target + dir * scrollRef.current.gap * 1.6)
    );
  };

  const handleSlotActivate = (index: number) => {
    if (dragRef.current.moved) return;
    hasInteractedRef.current = true;
    if (isTouchEnv && tappedIdx !== index) {
      setTappedIdx(index);
      setSpotlightIdx(index);
      const st = physRef.current[index];
      if (st && !shouldReduceMotion) st.angularVel += index % 2 === 0 ? -1.1 : 1.1;
      return;
    }
    const imgRect = imgRefs.current[index]?.getBoundingClientRect();
    onSelectSlot(index, imgRect);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = ((featuredIdx ?? 0) + 1) % slots.length;
      setSpotlightIdx(next);
      onHoverIdxChange(next);
      nudgeRail(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = ((featuredIdx ?? 0) - 1 + slots.length) % slots.length;
      setSpotlightIdx(prev);
      onHoverIdxChange(prev);
      nudgeRail(-1);
    }
  };

  // Quadratic SVG path along full zone width
  const svgW = Math.max(320, zoneSize.w);
  const y0 = railBaseY;
  const yc = railBaseY + 2 * railSag;
  const railPathD = `M 0 ${y0} Q ${svgW / 2} ${yc} ${svgW} ${y0}`;

  const activeSlot = featuredIdx !== null ? slots[featuredIdx] ?? null : null;

  return (
    <div className="relative z-10 flex-1 flex flex-col justify-between pb-16 pt-2">
      {/* Curved Boutique Rail Interactive Zone */}
      <div
        ref={zoneRef}
        role="region"
        tabIndex={0}
        aria-label="Honda Collection interactive curved clothing rail. Drag sideways or use Left and Right arrow keys to browse hanging pieces."
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-full overflow-hidden select-none touch-pan-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
          isDraggingUI ? "cursor-grabbing" : maxScroll > 0 ? "cursor-grab" : ""
        }`}
        style={{ height: isMobile ? 310 : 375 }}
      >
        {/* Subtle left/right wall finials */}
        <div
          aria-hidden="true"
          className={`hidden sm:block absolute left-2 w-3.5 h-6 rounded-sm shadow-md z-20 ${
            isDaylight
              ? "bg-gradient-to-b from-[#e9dcbe] via-[#bfa271] to-[#6e5737]"
              : "bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-800"
          }`}
          style={{ top: y0 - 11 }}
        />
        <div
          aria-hidden="true"
          className={`hidden sm:block absolute right-2 w-3.5 h-6 rounded-sm shadow-md z-20 ${
            isDaylight
              ? "bg-gradient-to-b from-[#e9dcbe] via-[#bfa271] to-[#6e5737]"
              : "bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-800"
          }`}
          style={{ top: y0 - 11 }}
        />

        {/* Curved Metallic SVG Rail (3 layered strokes: shadow -> metallic gradient -> specular highlight) */}
        <svg
          width={svgW}
          height={railBaseY + railSag + 20}
          viewBox={`0 0 ${svgW} ${railBaseY + railSag + 20}`}
          className="absolute top-0 left-0 pointer-events-none z-10 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="atelierRailMetal" x1="0" y1="0" x2="0" y2="1">
              {isDaylight ? (
                <>
                  <stop offset="0%" stopColor="#efe5cc" />
                  <stop offset="45%" stopColor="#bfa271" />
                  <stop offset="100%" stopColor="#7b633f" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#f3f4f6" />
                  <stop offset="48%" stopColor="#9ca3af" />
                  <stop offset="100%" stopColor="#27272a" />
                </>
              )}
            </linearGradient>
          </defs>

          <path
            d={railPathD}
            fill="none"
            stroke={isDaylight ? "rgba(70, 52, 32, 0.16)" : "rgba(0, 0, 0, 0.72)"}
            strokeWidth={3.5}
            transform="translate(0, 4)"
          />
          <path
            d={railPathD}
            fill="none"
            stroke="url(#atelierRailMetal)"
            strokeWidth={5.2}
            strokeLinecap="round"
          />
          <path
            d={railPathD}
            fill="none"
            stroke={isDaylight ? "rgba(255, 250, 236, 0.88)" : "rgba(255, 255, 255, 0.72)"}
            strokeWidth={1.15}
            transform="translate(0, -1.4)"
          />
        </svg>

        {/* Hanging Honda Garment Pieces Positioned Along the Curve */}
        <div className="absolute inset-0 z-20 pointer-events-none" style={{ perspective: "950px" }}>
          {slots.map((slot, index) => {
            const isFeatured = featuredIdx === index;
            const garmentW = isMobile ? 86 : 120;
            const garmentH = isMobile ? 142 : 186;

            return (
              <div
                key={slot.slotId}
                ref={(el) => {
                  gRefs.current[index] = el;
                }}
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  zIndex: isFeatured ? 35 : 15,
                  willChange: "transform",
                }}
              >
                {/* Floor soft oval shadow directly under hook */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -translate-x-1/2 rounded-full blur-sm transition-all duration-300"
                  style={{
                    left: 0,
                    top: garmentH + 28,
                    width: isFeatured ? garmentW * 1.05 : garmentW * 0.78,
                    height: 14,
                    opacity: isFeatured ? (isDaylight ? 0.28 : 0.65) : isDaylight ? 0.14 : 0.4,
                    background:
                      "radial-gradient(closest-side, rgba(45, 34, 22, 0.52), transparent)",
                  }}
                />

                {/* Drop-in sequential entrance layer */}
                <div
                  style={{
                    transition: shouldReduceMotion
                      ? undefined
                      : `transform 620ms cubic-bezier(.2,.9,.3,1) ${index * 65}ms, opacity 520ms ease-out ${index * 65}ms`,
                    transform: introDone || shouldReduceMotion ? "translateY(0)" : "translateY(-36px)",
                    opacity: introDone || shouldReduceMotion ? 1 : 0,
                  }}
                >
                  {/* Damped spring pendulum sway around exact hook point */}
                  <div
                    ref={(el) => {
                      swayRefs.current[index] = el;
                    }}
                    style={{ transformOrigin: "0 0" }}
                  >
                    {/* Hover / Auto-Spotlight Turn-to-Face + Scale Lift */}
                    <div
                      style={{
                        transformOrigin: "0 0",
                        transformStyle: "preserve-3d",
                        transition: shouldReduceMotion
                          ? "none"
                          : "transform 420ms cubic-bezier(.22,1,.36,1)",
                        transform: isFeatured
                          ? "translateY(10px) scale(1.16) rotateY(0deg)"
                          : "translateY(0px) scale(0.95) rotateY(-46deg)",
                      }}
                    >
                      {/* Slim Wooden & Brushed Brass Hanger */}
                      <svg
                        viewBox="0 0 80 34"
                        className="-translate-x-1/2 pointer-events-none drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]"
                        style={{ width: isMobile ? 42 : 52, height: isMobile ? 20 : 24 }}
                        aria-hidden="true"
                      >
                        <path
                          d="M40 2 C43 2 45 4 45 7 C45 10 40 12 40 15"
                          fill="none"
                          stroke={isDaylight ? "#b89c6a" : "#d4d7df"}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M40 15 L12 30 C10 31 11 33 14 33 L66 33 C69 33 70 31 68 30 Z"
                          fill="#6e4526"
                          stroke="#bfa074"
                          strokeWidth="1"
                        />
                      </svg>

                      {/* Official Transparent Honda Garment */}
                      <div
                        className="-translate-x-1/2 -mt-1 pointer-events-none"
                        style={{ width: garmentW, height: garmentH }}
                      >
                        <img
                          ref={(el) => {
                            imgRefs.current[index] = el;
                          }}
                          src={slot.frontImage}
                          alt={slot.label}
                          loading="eager"
                          draggable={false}
                          className={`w-full h-full object-contain select-none transition-all duration-300 ${
                            isFeatured
                              ? isDaylight
                                ? "drop-shadow-[0_20px_24px_rgba(17,19,24,0.3)]"
                                : "drop-shadow-[0_24px_30px_rgba(0,0,0,0.88)]"
                              : isDaylight
                              ? "opacity-95 drop-shadow-[0_10px_14px_rgba(17,19,24,0.18)]"
                              : "opacity-90 brightness-95 drop-shadow-[0_12px_16px_rgba(0,0,0,0.7)]"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invisible 44px+ Centered Interactive Hit Target */}
                <button
                  type="button"
                  onMouseEnter={() => {
                    onHoverIdxChange(index);
                    setSpotlightIdx(index);
                  }}
                  onMouseLeave={() => onHoverIdxChange(null)}
                  onFocus={() => {
                    onHoverIdxChange(index);
                    setSpotlightIdx(index);
                  }}
                  onBlur={() => {
                    if (hoveredIdx === index) onHoverIdxChange(null);
                  }}
                  onClick={() => handleSlotActivate(index)}
                  aria-label={`Inspect ${slot.label} — ${slot.sublabel}`}
                  className="pointer-events-auto absolute top-0 -translate-x-1/2 cursor-pointer touch-manipulation bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] rounded-2xl"
                  style={{
                    width: Math.max(48, Math.min(gap - 8, isMobile ? 92 : 126)),
                    height: garmentH + 34,
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Dynamic Off-Screen Edge Vignettes & Scroll Cues */}
        {scrollEdges.left && (
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-16 z-30 flex items-center justify-start pl-2"
            style={{
              background: isDaylight
                ? "linear-gradient(90deg, rgba(220,216,206,0.92), transparent)"
                : "linear-gradient(90deg, rgba(11,11,12,0.88), transparent)",
            }}
          >
            <button
              type="button"
              onClick={() => nudgeRail(-1)}
              aria-label="Reveal earlier hanging pieces"
              className={`pointer-events-auto min-w-[44px] min-h-[44px] rounded-full border backdrop-blur-sm flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                isDaylight
                  ? "bg-white/90 border-black/15 text-[#111318]"
                  : "bg-black/75 border-white/20 text-white"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}

        {scrollEdges.right && (
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-20 z-30 flex items-center justify-end pr-2"
            style={{
              background: isDaylight
                ? "linear-gradient(270deg, rgba(220,216,206,0.94), transparent)"
                : "linear-gradient(270deg, rgba(11,11,12,0.9), transparent)",
            }}
          >
            <button
              type="button"
              onClick={() => nudgeRail(1)}
              aria-label="Reveal more hanging pieces to the right"
              className={`pointer-events-auto min-w-[44px] min-h-[44px] rounded-full border backdrop-blur-sm flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                isDaylight
                  ? "bg-white/90 border-black/15 text-[#111318]"
                  : "bg-black/75 border-white/20 text-white"
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Boutique Rail Footer Strip: Left Readout | Center Progress Track | Right Sideways Step Controls */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-8 pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left: Featured Garment Label & Fabric Details */}
        <div className="w-full sm:w-80 min-h-[44px] flex items-center justify-center sm:justify-start">
          {activeSlot ? (
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="text-[10px] font-mono font-bold text-[#b91c1c] uppercase tracking-[0.16em]">
                  {String((featuredIdx ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(slots.length).padStart(2, "0")}
                </span>
                <span
                  className={`text-xs sm:text-sm font-semibold ${
                    isDaylight ? "text-[#14161b]" : "text-white"
                  }`}
                >
                  {activeSlot.label}
                </span>
              </div>
              <div
                className={`text-[11px] truncate max-w-xs ${
                  isDaylight ? "text-black/60" : "text-white/60"
                }`}
              >
                {activeSlot.sublabel}
              </div>
            </div>
          ) : (
            <div
              className={`flex items-center gap-2.5 text-xs ${
                isDaylight ? "text-black/60" : "text-white/60"
              }`}
            >
              <span className="w-6 h-px bg-current opacity-50" />
              <span>
                {isTouchEnv
                  ? "Tap a piece • tap again to inspect"
                  : "Hover or drag rail • click to lift off"}
              </span>
            </div>
          )}
        </div>

        {/* Center: Sleek Progress Indicator Track + Total Item Count */}
        <div className="flex flex-col items-center gap-1.5">
          <div
            className={`relative w-36 h-0.5 rounded-full overflow-hidden ${
              isDaylight ? "bg-black/15" : "bg-white/15"
            }`}
            aria-hidden="true"
          >
            <div
              ref={thumbRef}
              className={`absolute top-0 bottom-0 w-[42%] rounded-full ${
                isDaylight ? "bg-[#14161b]" : "bg-[#e4b04a]"
              }`}
              style={{ left: "0%" }}
            />
          </div>
          <span
            className={`text-[10px] font-mono uppercase tracking-[0.16em] ${
              isDaylight ? "text-black/50" : "text-white/50"
            }`}
          >
            {slots.length} Pieces {maxScroll > 12 ? "• Drag Sideways →" : ""}
          </span>
        </div>

        {/* Right: Quick Inspect #01 + Sideways Stepper Arrows */}
        <div className="flex items-center gap-2">
          {maxScroll > 0 && (
            <>
              <button
                type="button"
                onClick={() => nudgeRail(-1)}
                aria-label="Scroll rail left"
                className={`min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                  isDaylight
                    ? "border-black/15 bg-white/80 text-[#111318] hover:border-black/40"
                    : "border-white/20 bg-white/5 text-white hover:border-white/45"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => nudgeRail(1)}
                aria-label="Scroll rail right"
                className={`min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                  isDaylight
                    ? "border-black/15 bg-white/80 text-[#111318] hover:border-black/40"
                    : "border-white/20 bg-white/5 text-white hover:border-white/45"
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => onSelectSlot(featuredIdx ?? 0)}
            className={`min-h-[44px] px-4 py-2 rounded-full border text-xs font-mono transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
              isDaylight
                ? "border-black/20 bg-white/85 text-[#111318] hover:border-[#b91c1c] hover:text-[#b91c1c]"
                : "border-white/25 bg-white/5 text-white/85 hover:border-[#e4b04a] hover:text-[#e4b04a]"
            }`}
          >
            Quick Inspect
          </button>
        </div>
      </div>
    </div>
  );
}
