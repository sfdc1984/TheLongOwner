import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Film, MapPin, Clock, Camera, Maximize2, X, Rocket, ArrowRight } from "lucide-react";
import { VIDEO_HIGHLIGHTS } from "../data/elevateData";

const GALLERY_PHOTOS = [
  {
    src: "media/photos/elevate-side-blr.jpg",
    title: "Platinum White Pearl • Bengaluru",
    tag: "Arrival Profile",
  },
  {
    src: "media/photos/bonnet-sunset-idols.jpg",
    title: "Dash View & Bonnet Flanks at Dusk",
    tag: "MP NH 44",
  },
  {
    src: "media/photos/gantry-blr-1204.jpg",
    title: "Seoni 27 • Nagpur 154 • Bengaluru 1204",
    tag: "Milestone Gantry",
  },
  {
    src: "media/photos/satpura-rock-cut.jpg",
    title: "Satpura Basalt Cut Pass",
    tag: "Central India",
  },
  {
    src: "media/photos/gantry-blr-654.jpg",
    title: "Bengaluru 654 km • Telangana Run",
    tag: "Southbound",
  },
  {
    src: "media/photos/boot-packed.jpg",
    title: "458L Tourer Boot Packed Full",
    tag: "Practicality",
  },
  {
    src: "media/photos/elevate-arrival-neon.jpg",
    title: "02:59 AM Brigade El Dorado Arrival",
    tag: "Finale",
  },
  {
    src: "media/photos/diecast-garage.jpg",
    title: "Enthusiast Spirit • Die-Cast Garage",
    tag: "Culture",
  },
];

export function VideoCinema({ onOpenSriharikota }: { onOpenSriharikota?: () => void }) {
  const [activeVidIdx, setActiveVidIdx] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activeVid = VIDEO_HIGHLIGHTS[activeVidIdx];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setInView(visible);
        if (!visible && videoRef.current) {
          videoRef.current.pause();
        }
      },
      { rootMargin: "150px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="cinema" className="py-20 sm:py-28 bg-[#0b1016] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
              Nov 2026 Motion Reel & Field Gallery
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-white tracking-tight">
              From the Driver's Seat, Unedited
            </h2>
            <p className="text-sm sm:text-base text-[#a3b0c0]">
              Real road clips and GPS-stamped moments captured across Punjab, Madhya Pradesh,
              Maharashtra, Telangana, and Karnataka aboard the Elevate ZX CVT.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-white/75">
            <Film className="w-3.5 h-3.5 text-[#e4b04a]" />
            <span>{VIDEO_HIGHLIGHTS.length} HD ROAD CLIPS</span>
          </div>
        </div>

        {/* Theater Player + Playlist */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-3xl overflow-hidden bg-[#121822] border border-white/12 shadow-2xl">
            <div className="relative aspect-video bg-black">
              <video
                ref={videoRef}
                key={activeVid.src}
                src={inView ? activeVid.src : undefined}
                poster={activeVid.poster}
                preload="metadata"
                controls
                autoPlay={inView}
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute top-4 left-4 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 font-mono text-[11px] text-[#e4b04a]">
                {activeVid.tag.toUpperCase()}
              </div>
            </div>

            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-xl font-semibold text-white">{activeVid.title}</h3>
                <p className="text-sm text-[#a8b4c4]">{activeVid.caption}</p>
              </div>
              <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1.5 text-xs font-mono text-[#9eaab6] shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#e4b04a]" />
                  {activeVid.coords}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#58a6ff]" />
                  {activeVid.timestamp}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {VIDEO_HIGHLIGHTS.map((v, i) => {
              const active = i === activeVidIdx;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setActiveVidIdx(i)}
                  className={`w-full text-left p-3 rounded-2xl border transition-colors cursor-pointer flex items-center gap-3.5 ${
                    active
                      ? "bg-[#e4b04a]/12 border-[#e4b04a] shadow-md"
                      : "bg-[#121822] border-white/10 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="w-24 aspect-video rounded-xl overflow-hidden bg-black shrink-0 relative">
                    <img
                      src={v.poster}
                      alt={v.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-[10px] font-mono text-[#e4b04a] uppercase">
                      {v.tag}
                    </div>
                    <div className="text-sm font-semibold text-white truncate">
                      {v.title}
                    </div>
                    <div className="text-[11px] text-[#8d9aa9] truncate">
                      {v.location}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Curated Photo Strip */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#9eaab6]">
              <Camera className="w-4 h-4 text-[#e4b04a]" />
              <span>Expedition Photo Archive (Click to Expand)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {GALLERY_PHOTOS.map((p, idx) => (
              <motion.button
                key={p.src}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => setLightboxPhoto(p.src)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 bg-[#11161f] text-left cursor-pointer"
              >
                <img
                  src={p.src}
                  alt={p.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/55 text-white/80 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
                <div className="absolute bottom-2.5 left-3 right-3">
                  <div className="text-[10px] font-mono text-[#e4b04a] uppercase">
                    {p.tag}
                  </div>
                  <div className="text-xs font-semibold text-white truncate">
                    {p.title}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Earlier Expedition Teaser: Vikram-1 Launch at Sriharikota */}
        {onOpenSriharikota && (
          <div className="rounded-3xl bg-gradient-to-r from-[#111722] via-[#0e131b] to-[#1a130f] border border-orange-400/25 p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img
                src="media/isro/photos/29-selfie-vikram1-plume.jpg"
                alt="Vikram-1 launch trail at ISRO Sriharikota"
                loading="lazy"
                decoding="async"
                className="w-20 h-20 rounded-2xl object-cover border border-white/15 shrink-0"
              />
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-orange-400">
                  <Rocket className="w-3.5 h-3.5" />
                  <span>Earlier 2026 Expedition • July 17–18</span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white">
                  Bengaluru → Srikalahasti → Sriharikota (Vikram-1 Launch)
                </h3>
                <p className="text-xs sm:text-sm text-[#a8b6c7]">
                  Evening cruise, Sullurpeta toll &amp; Pulicat causeway, Vikram-1 liftoff clip
                  (26K+ views on @revvthemetal), and NH 71 Tirupati Bypass return.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenSriharikota}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-orange-500 hover:bg-orange-400 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-orange-500/20 transition-colors cursor-pointer shrink-0"
            >
              <span>Open Vikram-1 Trip</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Photo Lightbox */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              aria-label="Close photo"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxPhoto}
              alt="Expanded trip memory"
              className="max-w-full max-h-[88vh] rounded-2xl shadow-2xl border border-white/15 object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
