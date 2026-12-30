import { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ArrowUpRight,
  X,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Fuel,
  ShieldCheck,
  ClipboardCheck,
} from "lucide-react";
import { DISCOVERIES, DiscoveryArticle } from "../data/elevateData";
import {
  BonnetSightlineDiagram,
  DriveLabDiagrams,
  HPointDiagram,
} from "./DriveLabDiagrams";

interface DriveLabSectionProps {
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
}

function MiniScoreRing({ score, color }: { score: number; color: string }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - score / 100);
  return (
    <svg viewBox="0 0 46 46" className="w-12 h-12 shrink-0" aria-hidden="true">
      <circle
        cx="23"
        cy="23"
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="4"
      />
      <circle
        cx="23"
        cy="23"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform="rotate(-90 23 23)"
      />
      <text
        x="23"
        y="27"
        fill="#ffffff"
        fontSize="12"
        fontWeight="bold"
        textAnchor="middle"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
      >
        {score}
      </text>
    </svg>
  );
}

const HONDA_CONNECT_COLLAGE = [
  { src: "media/photos/hc-leg-08.png", alt: "Honda Connect Leg 08: 406.36 km, 7h 34m, Score 99" },
  { src: "media/photos/hc-leg-07.png", alt: "Honda Connect Leg 07: 387.76 km, 8h 3m, Score 99" },
  { src: "media/photos/hc-leg-06.png", alt: "Honda Connect Leg 06: 209.46 km, 4h 18m, Score 99" },
  { src: "media/photos/hc-leg-05.png", alt: "Honda Connect Leg 05: 312.85 km, 6h 10m, Score 98" },
];

export function DriveLabSection({ selectedId, onSelectId }: DriveLabSectionProps) {
  const [query, setQuery] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const modalBodyRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DISCOVERIES;
    return DISCOVERIES.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.cardSummary.toLowerCase().includes(q) ||
        d.evidenceTags.some((t) => t.toLowerCase().includes(q)) ||
        d.engineeringExplained.toLowerCase().includes(q)
    );
  }, [query]);

  const activeArticle: DiscoveryArticle | undefined = DISCOVERIES.find(
    (d) => d.id === selectedId
  );

  const handleModalScroll = () => {
    const el = modalBodyRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setScrollProgress(max > 0 ? (el.scrollTop / max) * 100 : 0);
  };

  const renderArticleDiagram = (id: string) => {
    const seeAllButton = (
      <button
        type="button"
        onClick={handleSeeAllDiagrams}
        className="inline-flex items-center gap-1 text-xs font-semibold text-[#e4b04a] hover:underline cursor-pointer"
      >
        <span>See all three diagrams</span>
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
    );
    if (id === "bonnet-flanks") return <BonnetSightlineDiagram layout="split" footer={seeAllButton} />;
    if (id === "h-point") return <HPointDiagram layout="split" footer={seeAllButton} />;
    return null;
  };

  const handleSeeAllDiagrams = () => {
    onSelectId(null);
    requestAnimationFrame(() => {
      document.getElementById("drivelab-diagrams")?.scrollIntoView({ behavior: "smooth" });
    });
  };

  return (
    <section id="drivelab" className="py-20 sm:py-28 bg-[#0b1016] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Header + Search Like an Owner */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
              DriveLab • Hidden Honda Decisions
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-white tracking-tight">
              Observation → Hypothesis → Evidence
            </h2>
            <p className="text-sm sm:text-base text-[#9eaab6] leading-relaxed">
              Small engineering decisions inside the Honda Elevate that you never notice in a
              10-minute showroom test drive — yet appreciate deeply after 25,000+ km across India.
            </p>
          </div>

          {/* Live Search Bar */}
          <div className="w-full lg:w-80 relative">
            <Search className="w-4 h-4 text-[#9eaab6] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search DriveLab (H-Point, CVT, Bonnet)..."
              className="w-full pl-11 pr-4 py-3 rounded-full bg-[#141b24] border border-white/15 text-sm text-white placeholder:text-[#6d7a89] focus:outline-none focus:border-[#e4b04a] transition-colors"
            />
          </div>
        </div>

        {/* 6 Discovery Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filtered.map((item) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                setScrollProgress(0);
                onSelectId(item.id);
              }}
              className="group cursor-pointer rounded-3xl overflow-hidden bg-gradient-to-b from-[#141b24] to-[#1a222e] border border-white/10 hover:border-[#58a6ff]/50 hover:-translate-y-1.5 transition-all duration-300 shadow-[0_18px_45px_rgba(0,0,0,0.35)] flex flex-col"
            >
              <div
                className={`aspect-[16/10] w-full overflow-hidden relative ${
                  item.id === "honda-connect-insights"
                    ? "bg-[#070a0f] pt-11 px-2.5 pb-2.5 flex items-center"
                    : "bg-black"
                }`}
              >
                <img
                  src={item.photo}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className={
                    item.id === "honda-connect-insights"
                      ? "w-full h-full object-contain rounded-lg border border-white/10"
                      : `w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                          item.id === "bonnet-flanks" ? "object-bottom" : "object-center"
                        }`
                  }
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141b24]/45 via-transparent to-transparent" />
                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 font-mono text-[11px] text-[#e4b04a]">
                    DISCOVERY {item.number}
                  </span>
                  {item.isFlagship && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#e4b04a] text-[#090b10] font-mono text-[10px] font-bold">
                      <Sparkles className="w-3 h-3" />
                      FLAGSHIP
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-[11px] font-mono text-[#9eaab6]">
                    {item.readTime} • {item.odometerContext}
                  </div>
                  <h3 className="text-xl font-semibold text-white group-hover:text-[#e4b04a] transition-colors leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#a6b2c0] leading-relaxed">
                    {item.cardSummary}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#58a6ff]">
                  <span>Read Engineering Note</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-3xl bg-[#141b24] border border-white/10 p-10 text-center space-y-2">
            <p className="text-white font-medium">No DriveLab articles match "{query}".</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-[#e4b04a] underline cursor-pointer"
            >
              Reset search filter
            </button>
          </div>
        )}

        {/* Interactive Animated Engineering Simulators */}
        <div id="drivelab-diagrams" className="scroll-mt-24 space-y-4 pt-6 border-t border-white/10">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
            Interactive Engineering Labs
          </div>
          <DriveLabDiagrams />
        </div>
      </div>

      {/* Flagship Editorial Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
            onClick={() => onSelectId(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl max-h-[90vh] rounded-3xl bg-[#0e141d] border border-white/15 shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Gold Reading Progress Bar (Bonnet Flanks flagship pattern) */}
              <div className="h-1 w-full bg-white/10 shrink-0">
                <div
                  className="h-full bg-[#e4b04a] transition-all duration-150"
                  style={{ width: `${scrollProgress}%` }}
                />
              </div>

              <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-2.5 text-xs font-mono text-[#e4b04a]">
                  <BookOpen className="w-4 h-4" />
                  <span>
                    DRIVELAB {activeArticle.number} • {activeArticle.readTime.toUpperCase()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectId(null)}
                  aria-label="Close article"
                  className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                ref={modalBodyRef}
                onScroll={handleModalScroll}
                className="overflow-y-auto p-6 sm:p-10 space-y-8"
              >
                <header className="space-y-4 max-w-2xl">
                  <div className="text-xs font-mono text-[#9eaab6]">
                    {activeArticle.odometerContext}
                  </div>
                  <h3 className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-[1.02]">
                    {activeArticle.title}
                  </h3>
                  <p className="text-base sm:text-lg text-[#c7d1dd] leading-relaxed">
                    {activeArticle.subtitle}
                  </p>
                </header>

                <figure className="rounded-2xl overflow-hidden border border-white/10 bg-[#070a0f]">
                  {activeArticle.id === "honda-connect-insights" ? (
                    <div className="p-3 sm:p-4 grid sm:grid-cols-2 gap-3 bg-[#05080d]">
                      {HONDA_CONNECT_COLLAGE.map((tile) => (
                        <img
                          key={tile.src}
                          src={tile.src}
                          alt={tile.alt}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-auto block rounded-xl border border-white/10 bg-[#0a0d12]"
                        />
                      ))}
                    </div>
                  ) : (
                    <img
                      src={activeArticle.photo}
                      alt={activeArticle.title}
                      loading="lazy"
                      decoding="async"
                      className={`w-full max-h-[460px] object-cover ${
                        activeArticle.id === "bonnet-flanks" ? "object-bottom" : "object-center"
                      }`}
                    />
                  )}
                  <figcaption className="px-4 py-2.5 bg-[#141b24] text-xs text-[#9eaab6]">
                    {activeArticle.photoCaption}
                  </figcaption>
                </figure>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-[#141b24] border border-white/10 p-5 space-y-2">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#e4b04a]">
                      01 • Real-World Observation
                    </div>
                    <p className="text-sm text-[#dbe3ec] leading-relaxed">
                      {activeArticle.observation}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#141b24] border border-white/10 p-5 space-y-2">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#58a6ff]">
                      02 • Engineering Explained
                    </div>
                    <p className="text-sm text-[#dbe3ec] leading-relaxed">
                      {activeArticle.engineeringExplained}
                    </p>
                  </div>
                </div>

                {renderArticleDiagram(activeArticle.id)}

                {/* 3-Column Validation Grid (Bonnet Flanks flagship layout) */}
                <div className="space-y-3">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#9eaab6]">
                    Real-World Validation
                  </div>
                  {activeArticle.id === "honda-connect-insights" ? (
                    <div className="grid sm:grid-cols-3 gap-4 tabular-nums">
                      {/* 01 Economy Score */}
                      <div className="rounded-2xl bg-[#141b24] border border-[#34A853]/30 p-4 flex flex-col justify-between gap-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#34A853]">
                              <Fuel className="w-3.5 h-3.5" />
                              <span>01 • Economy</span>
                            </span>
                            <div className="text-xs font-semibold text-white/80">
                              App Score
                            </div>
                          </div>
                          <MiniScoreRing score={99} color="#34A853" />
                        </div>
                        <div className="space-y-1 pt-2 border-t border-white/10">
                          <div className="text-xl font-bold text-white leading-tight">
                            20.1–20.2 <span className="text-xs font-normal text-[#9eaab6]">km/l</span>
                          </div>
                          <div className="text-[11px] text-[#9eaab6]">
                            Smooth throttle · MP &amp; Telangana
                          </div>
                        </div>
                      </div>

                      {/* 02 Safety Score */}
                      <div className="rounded-2xl bg-[#141b24] border border-[#58a6ff]/30 p-4 flex flex-col justify-between gap-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#58a6ff]">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>02 • Safety</span>
                            </span>
                            <div className="text-xs font-semibold text-white/80">
                              App Score
                            </div>
                          </div>
                          <MiniScoreRing score={99} color="#58a6ff" />
                        </div>
                        <div className="space-y-1 pt-2 border-t border-white/10">
                          <div className="text-xl font-bold text-white leading-tight">
                            1,003 <span className="text-xs font-normal text-[#9eaab6]">km clean</span>
                          </div>
                          <div className="text-[11px] text-[#9eaab6]">
                            MH → BLR · 0 harsh-brake/turn flags
                          </div>
                        </div>
                      </div>

                      {/* 03 Cross-Checked Logs */}
                      <div className="rounded-2xl bg-[#141b24] border border-[#e4b04a]/30 p-4 flex flex-col justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#e4b04a]">
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>03 • Cross-Checked Logs</span>
                        </span>
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 text-[11px]">
                            <span className="text-[#b7c2d0]">Jun ’26 · Chittoor</span>
                            <span className="font-mono font-semibold text-white whitespace-nowrap">
                              207.08 km · 92
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#e4b04a]/10 border border-[#e4b04a]/30 px-3 py-2 text-[11px]">
                            <span className="text-[#f4d48c]">Nov ’26 · NH 44</span>
                            <span className="font-mono font-semibold text-white whitespace-nowrap">
                              2,563.14 km
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-3 gap-4">
                      {activeArticle.validationPoints.map((vp) => (
                        <div
                          key={vp.num}
                          className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-1.5"
                        >
                          <div className="font-mono text-xs text-[#e4b04a]">{vp.num}</div>
                          <div className="font-semibold text-sm text-white">{vp.title}</div>
                          <p className="text-xs text-[#a5b2c2] leading-relaxed">{vp.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Centered Serif Insight Quote */}
                <blockquote className="py-6 px-4 border-y border-white/10 text-center">
                  <p className="font-serif italic text-2xl sm:text-3xl text-[#f4d48c] max-w-2xl mx-auto leading-snug">
                    "{activeArticle.insightQuote}"
                  </p>
                </blockquote>

                <div className="rounded-2xl bg-[#141b24] border border-[#34A853]/30 p-5 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#34A853] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#34A853]">
                      Try It Yourself
                    </div>
                    <p className="text-sm text-[#dbe3ec] leading-relaxed">
                      {activeArticle.tryItYourself}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
