import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  Fuel,
  Zap,
  Leaf,
  Gauge,
  ExternalLink,
  X,
  Check,
  Car,
  Award,
  ArrowUpRight,
} from "lucide-react";
import { HONDA_INDIA_LINEUP, type HondaVehicleModel } from "../data/hondaCatalogData";
import { AlphaThreeShowcase } from "../components/AlphaThreeShowcase";

type FuelFilter = "All" | "Electric" | "Hybrid" | "Petrol";
type BodyFilter = "All" | "SUV" | "Sedan";

interface LineupPageProps {
  onNavigateHome: () => void;
  onJumpToElevateJournal: () => void;
}

export function LineupPage({ onNavigateHome, onJumpToElevateJournal }: LineupPageProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [fuelFilter, setFuelFilter] = useState<FuelFilter>("All");
  const [bodyFilter, setBodyFilter] = useState<BodyFilter>("All");
  const [focusedVehicle, setFocusedVehicle] = useState<HondaVehicleModel | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(["honda-alpha", "new-elevate"]);
  const [showCompareMatrix, setShowCompareMatrix] = useState(false);
  const [selectedColorByCar, setSelectedColorByCar] = useState<Record<string, number>>({
    "honda-alpha": 0, // Moonlit White Pearl Dual-Tone
    "new-elevate": 0, // Nordic Forest Pearl Dual-Tone
    "new-city": 2, // Radiant Red Metallic
    "all-new-zrv": 0, // Twilight Mist Black Pearl
    "new-amaze": 1, // Obsidian Blue Pearl
    "amaze-2g": 3, // Golden Brown Metallic
  });

  const getActiveColor = (car: HondaVehicleModel) => {
    const idx = selectedColorByCar[car.id] ?? 0;
    return car.colors[idx] ?? car.colors[0];
  };

  const setCarColor = (carId: string, colorIdx: number) => {
    setSelectedColorByCar((prev) => ({ ...prev, [carId]: colorIdx }));
  };

  const filteredLineup = useMemo(() => {
    return HONDA_INDIA_LINEUP.filter((car) => {
      const matchFuel =
        fuelFilter === "All" || car.fuelTypes.includes(fuelFilter);
      const matchBody = bodyFilter === "All" || car.bodyType === bodyFilter;
      return matchFuel && matchBody;
    });
  }, [fuelFilter, bodyFilter]);

  const compareCars = useMemo(() => {
    return HONDA_INDIA_LINEUP.filter((c) => compareIds.includes(c.id));
  }, [compareIds]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (focusedVehicle) setFocusedVehicle(null);
      else if (showCompareMatrix) setShowCompareMatrix(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusedVehicle, showCompareMatrix]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  return (
    <div className="min-h-screen bg-[#07090d] text-[#eef2f7] pt-16 pb-20">
      {/* Top Breadcrumb + Hero Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.18em] text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Elevate Journal</span>
            </button>
            <span className="text-white/20">/</span>
            <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#e4b04a]">
              Honda Cars India Showcase
            </span>
          </div>

          <a
            href="https://www.hondacarindia.com/virtual-showroom"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5 text-xs text-white/75 hover:text-white hover:border-white/30 transition-colors"
          >
            <span>Source: hondacarindia.com/virtual-showroom</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e4b04a]/15 border border-[#e4b04a]/40 text-[#e4b04a] text-[11px] font-mono uppercase tracking-[0.2em] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Honda Cars India 2026 Showcase
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08]">
            The Next-Gen{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-white to-[#e4b04a]">
              Dealership Floor Experience
            </span>
          </h1>
          <p className="text-sm text-white/60 mt-3 leading-relaxed">
            Interactive 360° flagship showcase for the Honda ALPHA EV alongside every Petrol and
            e:HEV model sold across Honda dealerships in India.
          </p>
        </motion.div>
      </div>

      {/* SECTION 1: TRANSFORMED HONDA ALPHA 3D SPATIAL STAGE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-16">
        <AlphaThreeShowcase />
      </div>

      {/* SECTION 2: COMPLETE 6-MODEL HONDA INDIA RANGE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 pb-6 border-b border-white/10">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#e4b04a]">
              Complete 2026 Portfolio • Electric, Hybrid & i-VTEC
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
              Explore Every Honda Sold in India
            </h2>
          </div>

          {/* Interactive Fuel & Body Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(["All", "Electric", "Hybrid", "Petrol"] as FuelFilter[]).map((fuel) => {
              const Icon =
                fuel === "Electric"
                  ? Zap
                  : fuel === "Hybrid"
                  ? Leaf
                  : fuel === "Petrol"
                  ? Fuel
                  : Car;
              return (
                <button
                  key={fuel}
                  type="button"
                  onClick={() => setFuelFilter(fuel)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    fuelFilter === fuel
                      ? "bg-[#e4b04a] text-[#07090d] border-[#e4b04a]"
                      : "bg-white/5 text-white/70 border-white/10 hover:text-white hover:border-white/25"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{fuel}</span>
                </button>
              );
            })}

            <span className="hidden sm:inline-block w-px h-5 bg-white/15 mx-1" />

            {(["All", "SUV", "Sedan"] as BodyFilter[]).map((body) => (
              <button
                key={body}
                type="button"
                onClick={() => setBodyFilter(body)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer border ${
                  bodyFilter === body
                    ? "bg-white text-[#07090d] border-white font-bold"
                    : "border-white/15 text-white/60 hover:text-white"
                }`}
              >
                {body === "All" ? "All Bodies" : `${body}s`}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowCompareMatrix((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                showCompareMatrix
                  ? "bg-sky-400 text-[#07090d] border-sky-400"
                  : "border-sky-400/40 bg-sky-400/10 text-sky-300 hover:bg-sky-400/20"
              }`}
            >
              {showCompareMatrix
                ? "Hide Comparison"
                : `Compare (${compareIds.length})`}
            </button>
          </div>
        </div>

        {/* Showroom Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredLineup.map((car, idx) => (
              <LineupShowroomCard
                key={car.id}
                car={car}
                index={idx}
                selectedColorIdx={selectedColorByCar[car.id] ?? 0}
                onSelectColor={(colorIdx) => setCarColor(car.id, colorIdx)}
                isComparing={compareIds.includes(car.id)}
                onToggleCompare={() => toggleCompare(car.id)}
                onOpenBay={() => setFocusedVehicle(car)}
                onJumpElevate={
                  car.id === "new-elevate" ? onJumpToElevateJournal : undefined
                }
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* SECTION 3: COLLAPSIBLE SIDE-BY-SIDE COMPARISON DESK */}
      <AnimatePresence>
        {showCompareMatrix && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 mb-10"
          >
            <div className="rounded-3xl border border-white/12 bg-white/[0.03] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-sky-400">
                    Showroom Advisor Desk
                  </span>
                  <h3 className="text-2xl font-bold text-white mt-0.5">
                    Instant Model Comparison Matrix
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCompareMatrix(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 text-xs text-white/75 hover:text-white cursor-pointer self-start sm:self-auto"
                >
                  <span>Close Desk</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {compareCars.map((car) => (
                  <div
                    key={car.id}
                    className="rounded-2xl border border-white/10 bg-[#0b0f18] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className="text-[10px] font-mono uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full border"
                          style={{
                            borderColor: `${car.accentHex}55`,
                            color: car.accentHex,
                            backgroundColor: `${car.accentHex}15`,
                          }}
                        >
                          {car.fuelTypes.join(" / ")} • {car.bodyType}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleCompare(car.id)}
                          className="text-white/40 hover:text-white cursor-pointer"
                          aria-label={`Remove ${car.name} from comparison`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="h-32 flex items-center justify-center mb-3 bg-gradient-to-b from-white/[0.04] to-transparent rounded-xl p-2">
                        <img
                          src={getActiveColor(car)?.image ?? car.image}
                          alt={`${car.name} — ${getActiveColor(car)?.name ?? ""}`}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>

                      <h4 className="text-lg font-bold text-white">{car.name}</h4>
                      <p className="text-xs text-white/55">{getActiveColor(car)?.name}</p>
                      <p className="text-xl font-mono font-bold text-[#e4b04a] mt-0.5">
                        {car.startingPrice}
                      </p>
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/10 space-y-2 text-xs">
                      <div>
                        <span className="text-white/45 block text-[10px] font-mono uppercase">
                          Powertrain
                        </span>
                        <span className="text-white/90">{car.engineSummary}</span>
                      </div>
                      <div>
                        <span className="text-white/45 block text-[10px] font-mono uppercase">
                          Transmission
                        </span>
                        <span className="text-white/90">{car.transmissionSummary}</span>
                      </div>
                      <div>
                        <span className="text-white/45 block text-[10px] font-mono uppercase">
                          Claimed Efficiency / Range
                        </span>
                        <span className="text-emerald-400 font-semibold">{car.mileageOrRange}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* VEHICLE BAY SPOTLIGHT MODAL */}
      <AnimatePresence>
        {focusedVehicle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setFocusedVehicle(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl rounded-3xl border border-white/15 bg-[#0b101b] text-white overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12"
            >
              <div
                className="lg:col-span-6 p-8 flex flex-col justify-between relative"
                style={{
                  background: `radial-gradient(ellipse at 50% 45%, ${focusedVehicle.accentHex}30, #07090f 75%)`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono uppercase tracking-[0.18em]">
                    {focusedVehicle.fuelTypes.join(" • ")} • {focusedVehicle.bodyType}
                  </span>
                  <span className="text-xs font-mono text-white/60">
                    {focusedVehicle.colors.length} Colors
                  </span>
                </div>

                <div className="my-8 flex items-center justify-center min-h-[220px]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={getActiveColor(focusedVehicle)?.image ?? focusedVehicle.image}
                      src={getActiveColor(focusedVehicle)?.image ?? focusedVehicle.image}
                      alt={`${focusedVehicle.name} in ${getActiveColor(focusedVehicle)?.name ?? ""}`}
                      initial={{ opacity: 0.35, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.35, scale: 0.97 }}
                      transition={{ duration: 0.2 }}
                      className="w-full max-h-60 object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.85)]"
                    />
                  </AnimatePresence>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-white/50 block mb-2">
                    Select Color: <strong className="text-white">{getActiveColor(focusedVehicle)?.name}</strong>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {focusedVehicle.colors.map((col, idx) => {
                      const active = (selectedColorByCar[focusedVehicle.id] ?? 0) === idx;
                      return (
                        <button
                          key={col.name}
                          type="button"
                          onClick={() => setCarColor(focusedVehicle.id, idx)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer border ${
                            active
                              ? "bg-white text-[#0b101b] border-white font-semibold shadow-sm"
                              : "bg-black/50 border-white/15 text-white/85 hover:border-white/45"
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/25 shrink-0"
                            style={{
                              background: col.roofHex
                                ? `linear-gradient(135deg, ${col.roofHex} 45%, ${col.hex} 48%)`
                                : col.hex,
                            }}
                          />
                          <span>{col.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-bold">{focusedVehicle.name}</h3>
                      <p className="text-xs text-white/60 mt-1">{focusedVehicle.tagline}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFocusedVehicle(null)}
                      className="min-w-[44px] min-h-[44px] rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                      aria-label="Close vehicle modal"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-4 p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                    <div className="text-2xl font-mono font-bold text-[#e4b04a]">
                      {focusedVehicle.startingPrice}
                    </div>
                    <div className="text-xs text-white/55 mt-0.5">
                      {focusedVehicle.priceSubtext}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                      <span className="text-white/45 font-mono text-[10px] uppercase block">
                        Engine / Motor
                      </span>
                      <span className="text-white font-medium mt-0.5 block">
                        {focusedVehicle.engineSummary}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                      <span className="text-white/45 font-mono text-[10px] uppercase block">
                        Efficiency / Range
                      </span>
                      <span className="text-emerald-400 font-semibold mt-0.5 block">
                        {focusedVehicle.mileageOrRange}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2">
                    {focusedVehicle.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2 text-xs text-white/80">
                        <Check className="w-3.5 h-3.5 text-[#e4b04a] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap gap-2.5">
                  <a
                    href={focusedVehicle.virtualShowroomUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 px-4 rounded-full bg-[#e4b04a] text-[#07090d] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#f0c05e] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Official Honda VR</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={focusedVehicle.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-4 rounded-full border border-white/20 text-xs font-semibold hover:bg-white/10 transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>Model Page</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LineupShowroomCard({
  car,
  index,
  selectedColorIdx,
  onSelectColor,
  isComparing,
  onToggleCompare,
  onOpenBay,
  onJumpElevate,
}: {
  car: HondaVehicleModel;
  index: number;
  selectedColorIdx: number;
  onSelectColor: (colorIdx: number) => void;
  isComparing: boolean;
  onToggleCompare: () => void;
  onOpenBay: () => void;
  onJumpElevate?: () => void;
}) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const activeColor = car.colors[selectedColorIdx] ?? car.colors[0];
  const displayImage = activeColor?.image ?? car.image;

  return (
    <motion.article
      layout
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
      transition={{ delay: shouldReduceMotion ? 0 : index * 0.05, duration: shouldReduceMotion ? 0.01 : 0.35 }}
      whileHover={shouldReduceMotion ? undefined : { y: -6 }}
      className="group relative rounded-3xl border border-white/12 bg-[#0c1018] overflow-hidden flex flex-col justify-between hover:border-white/30 transition-all shadow-[0_16px_45px_rgba(0,0,0,0.45)]"
    >
      {/* Dynamic Sweep Light Accent on Hover */}
      <div
        className="h-1 w-full opacity-80"
        style={{ background: `linear-gradient(90deg, ${car.accentHex}, transparent)` }}
      />

      <div className="p-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {car.badge && (
              <span
                className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-[0.16em] font-semibold"
                style={{
                  backgroundColor: `${car.accentHex}20`,
                  color: car.accentHex,
                  border: `1px solid ${car.accentHex}45`,
                }}
              >
                {car.badge}
              </span>
            )}
            {onJumpElevate && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono">
                <Award className="w-3 h-3" />
                3,157 km Owner Proven
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono text-white/45">{car.bodyType}</span>
        </div>

        {/* Official Model Vehicle Image on Lit Stage */}
        <div
          onClick={onOpenBay}
          className="relative h-48 rounded-2xl overflow-hidden flex items-center justify-center p-3 cursor-pointer"
          style={{
            background: `radial-gradient(ellipse at 50% 65%, ${(activeColor?.hex ?? car.accentHex)}38 0%, #070a10 74%)`,
          }}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={displayImage}
              src={displayImage}
              alt={`${car.name} in ${activeColor?.name ?? ""}`}
              initial={{ opacity: 0.45, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.45 }}
              transition={{ duration: 0.18 }}
              loading="lazy"
              className="max-h-full max-w-full object-contain group-hover:scale-108 transition-transform duration-500 drop-shadow-[0_18px_30px_rgba(0,0,0,0.8)]"
            />
          </AnimatePresence>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <h3 className="text-2xl font-bold text-white">{car.name}</h3>
          <span className="text-lg font-mono font-bold text-[#e4b04a]">
            {car.startingPrice}
          </span>
        </div>
        <p className="text-xs text-white/60 mt-1">{car.tagline}</p>

        {/* Key Metrics */}
        <div className="mt-4 space-y-2 text-xs">
          <div className="flex items-start justify-between gap-3 py-1.5 border-b border-white/8">
            <span className="text-white/45 font-mono flex items-center gap-1.5 shrink-0">
              <Gauge className="w-3.5 h-3.5" />
              Engine
            </span>
            <span className="text-white/90 text-right leading-snug">
              {car.engineSummary}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 py-1.5 border-b border-white/8">
            <span className="text-white/45 font-mono">Mileage / Range</span>
            <span className="text-emerald-400 font-semibold text-right">
              {car.mileageOrRange}
            </span>
          </div>
        </div>

        {/* Interactive Clickable Color Swatches */}
        <div className="mt-4 pt-3 border-t border-white/8">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-medium text-white/85 truncate">
              {activeColor?.name}
            </span>
            <span className="text-[10px] font-mono text-white/45 shrink-0">
              {car.colors.length} Colors
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-0.5">
            {car.colors.map((col, colorIdx) => {
              const isSelected = selectedColorIdx === colorIdx;
              return (
                <button
                  key={col.name}
                  type="button"
                  onClick={() => onSelectColor(colorIdx)}
                  title={`Switch ${car.name} to ${col.name}`}
                  aria-label={`Select ${col.name} for ${car.name}`}
                  aria-pressed={isSelected}
                  className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <span
                    className={`w-5 h-5 rounded-full border transition-all block ${
                      isSelected
                        ? "border-white ring-2 ring-white/45 scale-115 shadow-md"
                        : "border-white/30 hover:scale-110 hover:border-white/75"
                    }`}
                    style={{
                      background: col.roofHex
                        ? `linear-gradient(135deg, ${col.roofHex} 45%, ${col.hex} 48%)`
                        : col.hex,
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 bg-white/[0.02] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenBay}
          className="px-4 py-2 rounded-full bg-white text-[#07090d] text-xs font-bold uppercase tracking-[0.12em] hover:bg-[#e4b04a] transition-colors cursor-pointer"
        >
          Inspect Bay
        </button>

        <div className="flex items-center gap-1.5">
          {onJumpElevate && (
            <button
              type="button"
              onClick={onJumpElevate}
              className="px-3 py-2 rounded-full border border-emerald-400/35 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/15 transition-colors cursor-pointer"
            >
              Read Log
            </button>
          )}
          <button
            type="button"
            onClick={onToggleCompare}
            className={`px-3 py-2 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
              isComparing
                ? "bg-sky-400/20 border-sky-400 text-sky-300"
                : "border-white/15 text-white/70 hover:text-white"
            }`}
          >
            {isComparing ? "Comparing ✓" : "+ Compare"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
