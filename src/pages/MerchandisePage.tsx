import { useState, useMemo, useRef, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { AtelierBoutiqueRail } from "../components/AtelierBoutiqueRail";
import {
  MerchScrollProgressBar,
  MerchRoadLookbook,
  MerchSizeGuideModal,
  MerchStickyBagStrip,
} from "../components/MerchandiseScrollExtras";
import {
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  X,
  RotateCw,
  ExternalLink,
  Check,
  Sparkles,
  Store,
  Shirt,
  Copy,
  MapPin,
  ArrowLeft,
  Sun,
  Moon,
  Ruler,
} from "lucide-react";
import {
  HONDA_MERCH_ITEMS,
  RAIL_GARMENT_SLOTS,
  HONDA_COLLECTION_SOURCE_URL,
  type MerchItem,
  type RailGarmentSlot,
} from "../data/hondaCatalogData";

type MerchCategoryFilter =
  | "All Rail"
  | "Virtual Store"
  | "T-Shirts"
  | "Jackets"
  | "Caps"
  | "Travel & Gear";

interface EnquiryCartItem {
  key: string;
  itemId: string;
  name: string;
  colorName: string;
  size: string;
  image: string;
  qty: number;
}

interface MerchandisePageProps {
  onNavigateHome: () => void;
  onOpenSriharikota?: () => void;
}

export function MerchandisePage({
  onNavigateHome,
  onOpenSriharikota,
}: MerchandisePageProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const bagBtnRef = useRef<HTMLButtonElement | null>(null);
  const quickImgRef = useRef<HTMLImageElement | null>(null);
  const railSectionRef = useRef<HTMLElement | null>(null);
  const gallerySectionRef = useRef<HTMLElement | null>(null);

  // Hybrid scroll-driven parallax layers (existing idle & hover animations stay untouched!)
  const { scrollYProgress: railScroll } = useScroll({
    target: railSectionRef,
    offset: ["start start", "end start"],
  });
  const { scrollYProgress: galleryScroll } = useScroll({
    target: gallerySectionRef,
    offset: ["start end", "end start"],
  });
  const railHeaderY = useTransform(railScroll, [0, 1], [0, -28]);
  const railWrapY = useTransform(railScroll, [0, 1], [0, 18]);
  const railWrapScale = useTransform(railScroll, [0, 1], [1, 0.98]);
  const pegboardY = useTransform(galleryScroll, [0, 1], [18, -18]);
  const cubbyY = useTransform(galleryScroll, [0, 1], [-16, 16]);

  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const [activeDock, setActiveDock] = useState<MerchCategoryFilter>("All Rail");
  const [atelierTheme, setAtelierTheme] = useState<"daylight" | "midnight">("daylight");
  const [hoveredRailIdx, setHoveredRailIdx] = useState<number | null>(null);
  const [activeRailSlotIdx, setActiveRailSlotIdx] = useState<number | null>(null);
  const [detailSize, setDetailSize] = useState<string>("L");
  const [showBackSide, setShowBackSide] = useState(false);
  const [isAddingKit, setIsAddingKit] = useState(false);
  const [bagPulse, setBagPulse] = useState(false);
  const [flyingClone, setFlyingClone] = useState<{
    src: string;
    from: { left: number; top: number; width: number; height: number };
    to: { dx: number; dy: number; endScale: number };
  } | null>(null);

  const isDaylight = atelierTheme === "daylight";

  // Virtual Store shelf product modal state
  const [selectedShelfItem, setSelectedShelfItem] = useState<MerchItem | null>(null);
  const [selectedShelfColorIdx, setSelectedShelfColorIdx] = useState(0);
  const [selectedShelfSize, setSelectedShelfSize] = useState("Standard");
  const [shelfBackView, setShelfBackView] = useState(false);

  // Enquiry bag state
  const [bagItems, setBagItems] = useState<EnquiryCartItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [justAddedToast, setJustAddedToast] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (bagOpen) {
        setBagOpen(false);
      } else if (selectedShelfItem) {
        setSelectedShelfItem(null);
      } else if (activeRailSlotIdx !== null) {
        setActiveRailSlotIdx(null);
      } else if (hoveredRailIdx !== null) {
        setHoveredRailIdx(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bagOpen, selectedShelfItem, activeRailSlotIdx, hoveredRailIdx]);

  const visibleRailSlots = useMemo(() => {
    if (activeDock === "T-Shirts") {
      return RAIL_GARMENT_SLOTS.filter((s) => s.category === "T-Shirts");
    }
    if (activeDock === "Jackets") {
      return RAIL_GARMENT_SLOTS.filter((s) => s.category === "Jackets");
    }
    return RAIL_GARMENT_SLOTS;
  }, [activeDock]);

  const activeRailSlot: RailGarmentSlot | null =
    activeRailSlotIdx !== null ? visibleRailSlots[activeRailSlotIdx] ?? null : null;

  const storeItems = useMemo(() => {
    if (activeDock === "Caps") {
      return HONDA_MERCH_ITEMS.filter((i) => i.category === "Caps");
    }
    if (activeDock === "Travel & Gear") {
      return HONDA_MERCH_ITEMS.filter((i) => i.category === "Travel & Gear");
    }
    if (activeDock === "T-Shirts") {
      return HONDA_MERCH_ITEMS.filter((i) => i.category === "T-Shirts");
    }
    if (activeDock === "Jackets") {
      return HONDA_MERCH_ITEMS.filter((i) => i.category === "Jackets");
    }
    return HONDA_MERCH_ITEMS;
  }, [activeDock]);

  const showRailHero =
    activeDock === "All Rail" || activeDock === "T-Shirts" || activeDock === "Jackets";

  const showVirtualStoreRoom =
    activeDock === "Virtual Store" ||
    activeDock === "Caps" ||
    activeDock === "Travel & Gear";

  const addToBag = (entry: Omit<EnquiryCartItem, "qty">) => {
    setBagItems((prev) => {
      const idx = prev.findIndex((p) => p.key === entry.key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { ...entry, qty: 1 }];
    });
    setJustAddedToast(`${entry.name} (${entry.colorName} • ${entry.size})`);
    setTimeout(() => setJustAddedToast(null), 2600);
  };

  const totalBagCount = bagItems.reduce((acc, item) => acc + item.qty, 0);

  const openRailItem = (idx: number) => {
    const slot = visibleRailSlots[idx];
    if (!slot) return;
    setIsAddingKit(false);
    setActiveRailSlotIdx(idx);
    setDetailSize(slot.sizes.includes("L") ? "L" : slot.sizes[0]);
    setShowBackSide(false);
  };

  const handleQuickViewAdd = () => {
    if (!activeRailSlot || isAddingKit) return;
    const entry = {
      key: `${activeRailSlot.slotId}-${detailSize}`,
      itemId: activeRailSlot.itemId,
      name: activeRailSlot.label,
      colorName: activeRailSlot.variantId,
      size: detailSize,
      image: activeRailSlot.frontImage,
    };

    if (shouldReduceMotion) {
      addToBag(entry);
      setActiveRailSlotIdx(null);
      setBagPulse(true);
      window.setTimeout(() => setBagPulse(false), 350);
      return;
    }

    const fromRect = quickImgRef.current?.getBoundingClientRect();
    const bagRect = bagBtnRef.current?.getBoundingClientRect();
    const imgSrc =
      showBackSide && activeRailSlot.backImage
        ? activeRailSlot.backImage
        : activeRailSlot.frontImage;

    setIsAddingKit(true);
    window.setTimeout(() => {
      setIsAddingKit(false);
      setActiveRailSlotIdx(null);

      if (fromRect && bagRect && fromRect.height > 0) {
        const dx = bagRect.left + bagRect.width / 2 - (fromRect.left + fromRect.width / 2);
        const dy = bagRect.top + bagRect.height / 2 - (fromRect.top + fromRect.height / 2);
        const endScale = Math.max(0.06, (bagRect.height * 1.35) / fromRect.height);
        setFlyingClone({
          src: imgSrc,
          from: {
            left: fromRect.left,
            top: fromRect.top,
            width: fromRect.width,
            height: fromRect.height,
          },
          to: { dx, dy, endScale },
        });
        window.setTimeout(() => {
          setFlyingClone(null);
          addToBag(entry);
          setBagPulse(true);
          window.setTimeout(() => setBagPulse(false), 500);
        }, 760);
      } else {
        addToBag(entry);
        setBagPulse(true);
        window.setTimeout(() => setBagPulse(false), 500);
      }
    }, 480);
  };

  const openShelfModal = (item: MerchItem) => {
    setSelectedShelfItem(item);
    setSelectedShelfColorIdx(0);
    setSelectedShelfSize(item.sizes.includes("L") ? "L" : item.sizes[0]);
    setShelfBackView(false);
  };

  const copyEnquirySummary = async () => {
    const lines = [
      "Honda Collection Dealership Merchandise Enquiry (via TheLongOwner):",
      ...bagItems.map(
        (b, i) => `${i + 1}. ${b.name} — Color: ${b.colorName}, Size: ${b.size}, Qty: ${b.qty}`
      ),
      `Reference Catalog: ${HONDA_COLLECTION_SOURCE_URL}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(lines);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <div
      className={`min-h-screen pt-16 pb-32 relative overflow-x-hidden transition-colors duration-500 ${
        isDaylight ? "bg-[#dfdcd4] text-[#111318]" : "bg-[#0b0b0c] text-[#f3f4f6]"
      }`}
    >
      <MerchScrollProgressBar isDaylight={isDaylight} />

      {/* Subtle Top Breadcrumb + Theme + Bag Trigger */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3 relative z-20">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className={`inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer ${
              isDaylight ? "text-black/65 hover:text-black" : "text-white/60 hover:text-white"
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Elevate Journal</span>
          </button>
          <span className={isDaylight ? "text-black/25" : "text-white/20"}>/</span>
          <span
            className={`text-xs font-mono uppercase tracking-[0.18em] font-semibold ${
              isDaylight ? "text-[#b91c1c]" : "text-[#e4b04a]"
            }`}
          >
            Honda Collection
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              isDaylight
                ? "bg-white/75 border-black/15 text-[#111318] hover:bg-white"
                : "bg-white/5 border-white/15 text-white/85 hover:border-white/35"
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>Size Guide</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setAtelierTheme((t) => (t === "daylight" ? "midnight" : "daylight"))
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              isDaylight
                ? "bg-white/90 border-black/15 text-[#111318] hover:bg-white shadow-xs"
                : "bg-white/5 border-white/15 text-white hover:border-white/35"
            }`}
          >
            {isDaylight ? (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span>Night Stage</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" />
                <span>Gallery Daylight</span>
              </>
            )}
          </button>

          <a
            href={HONDA_COLLECTION_SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-colors ${
              isDaylight
                ? "border-black/15 bg-white/65 text-black/75 hover:text-black hover:border-black/35"
                : "border-white/15 bg-white/5 text-white/75 hover:text-white hover:border-white/30"
            }`}
          >
            <span>Official Source</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <motion.button
            ref={bagBtnRef}
            type="button"
            onClick={() => setBagOpen(true)}
            animate={
              bagPulse && !shouldReduceMotion
                ? { scale: [1, 1.2, 0.95, 1], rotate: [0, -6, 3, 0] }
                : { scale: 1, rotate: 0 }
            }
            transition={{ duration: 0.48, ease: "easeOut" }}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
              isDaylight
                ? "bg-[#111318] text-white hover:bg-[#b91c1c]"
                : "bg-white text-[#0b0b0c] hover:bg-[#e4b04a]"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Enquiry Bag</span>
            <motion.span
              animate={
                bagPulse && !shouldReduceMotion ? { scale: [1, 1.45, 1] } : { scale: 1 }
              }
              transition={{ duration: 0.45 }}
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                isDaylight ? "bg-white text-[#111318]" : "bg-[#0b0b0c] text-white"
              }`}
            >
              {totalBagCount}
            </motion.span>
          </motion.button>
        </div>
      </div>

      {/* SECTION 1: BALANCED 3D CHROME CLOTHING RAIL */}
      {showRailHero && (
        <section
          ref={railSectionRef}
          className={`relative w-full min-h-[640px] flex flex-col justify-between overflow-hidden border-y transition-colors duration-500 ${
            isDaylight ? "border-black/10" : "border-white/10"
          }`}
          style={{
            background: isDaylight
              ? "radial-gradient(ellipse 75% 62% at 50% 34%, #f4f2ec 0%, #dcd8ce 52%, #c7c2b6 100%)"
              : "radial-gradient(ellipse 72% 58% at 50% 34%, #25262c 0%, #121316 50%, #08080a 100%)",
          }}
        >
          {/* Editorial Gothic-Serif Header with gentle scroll depth lift */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: railHeaderY }}
            className="relative z-10 text-center pt-7 px-4"
          >
            <p
              className={`text-[11px] font-mono uppercase tracking-[0.28em] mb-2 font-semibold ${
                isDaylight ? "text-[#b91c1c]" : "text-[#e4b04a]/85"
              }`}
            >
              3D Clothing Rail • Official HCIL Apparel
            </p>
            <h1
              className={`font-serif italic text-3xl sm:text-5xl tracking-tight ${
                isDaylight ? "text-[#111318]" : "text-white/95"
              }`}
            >
              Honda Collection Atelier
            </h1>
            <p
              className={`text-xs sm:text-sm mt-2 max-w-xl mx-auto ${
                isDaylight ? "text-black/65" : "text-white/55"
              }`}
            >
              Hover any garment to swing it face-on across the 3D brushed-chrome rail. Click a
              piece to lift it off the rack, inspect front & back stitches, and add to your
              dealership enquiry kit.
            </p>
          </motion.div>

          {/* Curved Boutique Rail with Inertia Scroll, Pendulum Physics & Sequential Spotlight */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: railWrapY, scale: railWrapScale }}
            className={`transition-opacity duration-500 ${
              activeRailSlot ? "opacity-15 blur-[5px] scale-[0.98] pointer-events-none" : "opacity-100"
            }`}
          >
            <AtelierBoutiqueRail
              slots={visibleRailSlots}
              isDaylight={isDaylight}
              shouldReduceMotion={shouldReduceMotion}
              isModalOpen={Boolean(activeRailSlot || selectedShelfItem || bagOpen)}
              hoveredIdx={hoveredRailIdx}
              onHoverIdxChange={setHoveredRailIdx}
              onSelectSlot={(idx) => openRailItem(idx)}
            />
          </motion.div>

          {/* LIFT-OFF-RAIL DETAIL OVERLAY (Isolates Garment Over Blurred Rail) */}
          <AnimatePresence>
            {activeRailSlot && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`absolute inset-0 z-30 flex flex-col items-center justify-center px-4 py-8 backdrop-blur-sm ${
                  isDaylight ? "bg-[#e7e4dc]/80 text-[#111318]" : "bg-black/45 text-white"
                }`}
              >
                {/* Close button */}
                <button
                  type="button"
                  onClick={() => setActiveRailSlotIdx(null)}
                  className={`min-h-[44px] absolute top-6 right-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-mono uppercase tracking-[0.16em] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                    isDaylight
                      ? "border-black/15 bg-white text-[#111318] hover:border-black shadow-sm"
                      : "border-white/20 bg-black/70 text-white hover:border-white"
                  }`}
                >
                  <span>Close</span>
                  <X className="w-3.5 h-3.5" />
                </button>

                <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12">
                  {/* Left Arrow */}
                  <button
                    type="button"
                    onClick={() =>
                      openRailItem(
                        (activeRailSlotIdx! - 1 + visibleRailSlots.length) %
                          visibleRailSlots.length
                      )
                    }
                    aria-label="Previous garment"
                    className={`hidden md:flex w-11 h-11 rounded-full border items-center justify-center transition-colors cursor-pointer shrink-0 ${
                      isDaylight
                        ? "border-black/15 bg-white text-[#111318] hover:border-[#b91c1c] hover:text-[#b91c1c] shadow-sm"
                        : "border-white/20 bg-black/50 hover:border-[#e4b04a] hover:text-[#e4b04a]"
                    }`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {/* Suspended Single Garment */}
                  <motion.div
                    key={`${activeRailSlot.slotId}-${showBackSide ? "back" : "front"}`}
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.01 }
                        : { type: "spring", stiffness: 220, damping: 24 }
                    }
                    className="relative flex flex-col items-center"
                  >
                    <svg viewBox="0 0 80 34" className="w-16 h-8 drop-shadow-lg" aria-hidden="true">
                      <path
                        d="M40 2 C43 2 45 4 45 7 C45 10 40 12 40 15"
                        fill="none"
                        stroke={isDaylight ? "#475569" : "#d4d7df"}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <path
                        d="M40 15 L12 30 C10 31 11 33 14 33 L66 33 C69 33 70 31 68 30 Z"
                        fill="#8a5a32"
                        stroke="#cfa072"
                        strokeWidth="1"
                      />
                    </svg>
                    <img
                      ref={quickImgRef}
                      src={
                        showBackSide && activeRailSlot.backImage
                          ? activeRailSlot.backImage
                          : activeRailSlot.frontImage
                      }
                      alt={activeRailSlot.label}
                      className={`w-56 sm:w-72 h-64 sm:h-80 object-contain ${
                        isDaylight
                          ? "drop-shadow-[0_24px_38px_rgba(17,19,24,0.3)]"
                          : "drop-shadow-[0_30px_50px_rgba(0,0,0,0.95)]"
                      }`}
                    />
                    {activeRailSlot.backImage && (
                      <button
                        type="button"
                        onClick={() => setShowBackSide((v) => !v)}
                        className={`mt-2 min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                          isDaylight
                            ? "bg-white border-black/15 text-[#111318] hover:bg-black/5 shadow-xs"
                            : "bg-white/10 border-white/20 text-white/85 hover:bg-white/20"
                        }`}
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>{showBackSide ? "Viewing Back • Flip Front" : "View Back Profile"}</span>
                      </button>
                    )}
                  </motion.div>

                  {/* Spec & Size Panel */}
                  <div className="max-w-sm text-center md:text-left">
                    <span
                      className={`text-[11px] font-mono tracking-[0.2em] block mb-1 ${
                        isDaylight ? "text-black/50" : "text-white/50"
                      }`}
                    >
                      {String(activeRailSlotIdx! + 1).padStart(2, "0")} /{" "}
                      {String(visibleRailSlots.length).padStart(2, "0")}
                    </span>
                    <h2
                      className={`font-serif italic text-3xl sm:text-4xl ${
                        isDaylight ? "text-[#111318]" : "text-white"
                      }`}
                    >
                      {activeRailSlot.label}
                    </h2>
                    <p
                      className={`text-xs sm:text-sm mt-2 leading-relaxed ${
                        isDaylight ? "text-black/70" : "text-white/70"
                      }`}
                    >
                      {activeRailSlot.material}
                    </p>

                    <div className="mt-4">
                      <span
                        className={`text-[10px] font-mono uppercase tracking-[0.18em] block mb-2 ${
                          isDaylight ? "text-black/55" : "text-white/50"
                        }`}
                      >
                        Official Dealership Sizes
                      </span>
                      <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                        {activeRailSlot.sizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setDetailSize(sz)}
                            aria-pressed={detailSize === sz}
                            className={`min-w-[44px] min-h-[44px] px-3.5 py-2 rounded-full text-xs font-mono transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                              detailSize === sz
                                ? isDaylight
                                  ? "bg-[#111318] text-white border-[#111318] font-bold"
                                  : "bg-white text-[#0b0b0c] border-white font-bold"
                                : isDaylight
                                ? "border-black/20 text-black/75 hover:border-black/50"
                                : "border-white/20 text-white/70 hover:border-white/50"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                      <button
                        type="button"
                        disabled={isAddingKit}
                        onClick={handleQuickViewAdd}
                        className={`min-h-[44px] px-5 py-2.5 rounded-full border text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                          isAddingKit
                            ? "bg-zinc-500 border-zinc-500 text-white cursor-wait"
                            : isDaylight
                            ? "border-[#111318] bg-[#111318] text-white hover:bg-[#b91c1c] hover:border-[#b91c1c]"
                            : "border-white/70 bg-white text-[#0b0b0c] hover:bg-[#e4b04a] hover:border-[#e4b04a]"
                        }`}
                      >
                        {isAddingKit ? (
                          <>
                            <RotateCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Adding…</span>
                          </>
                        ) : (
                          <span>Add to Enquiry Kit</span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openRailItem((activeRailSlotIdx! + 1) % visibleRailSlots.length)
                        }
                        className={`md:hidden min-h-[44px] inline-flex items-center gap-1 px-4 py-2.5 rounded-full border text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b91c1c] ${
                          isDaylight
                            ? "border-black/25 text-black/80"
                            : "border-white/25 text-white/80"
                        }`}
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p
                      className={`text-[11px] mt-3 ${
                        isDaylight ? "text-black/55" : "text-white/45"
                      }`}
                    >
                      Available exclusively via Authorised Honda Dealerships (no online MRP listed).
                    </p>
                  </div>

                  {/* Right Arrow */}
                  <button
                    type="button"
                    onClick={() =>
                      openRailItem((activeRailSlotIdx! + 1) % visibleRailSlots.length)
                    }
                    aria-label="Next garment"
                    className={`hidden md:flex w-11 h-11 rounded-full border items-center justify-center transition-colors cursor-pointer shrink-0 ${
                      isDaylight
                        ? "border-black/15 bg-white text-[#111318] hover:border-[#b91c1c] hover:text-[#b91c1c] shadow-sm"
                        : "border-white/20 bg-black/50 hover:border-[#e4b04a] hover:text-[#e4b04a]"
                    }`}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Offcut Crimson Infinite Marquee Strip */}
          <div className="relative z-20 bg-[#b91c1c] text-white py-2 overflow-hidden border-t border-red-400/30">
            <motion.div
              animate={shouldReduceMotion ? { x: "0%" } : { x: ["0%", "-50%"] }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.01 }
                  : { duration: 28, ease: "linear", repeat: Infinity }
              }
              className="flex whitespace-nowrap gap-10 text-[11px] font-mono uppercase tracking-[0.22em] font-semibold"
            >
              <span>
                HONDA COLLECTION INDIA • 100% MICRO POLYESTER HONEYCOOL • 2-LAYER BONDED FLEECE
                • PREMIUM COTTON HIGH-PERFORMANCE DYES • PU LEATHER & ZINC ALLOY KEYCHAIN • 700
                ML STAINLESS STEEL • DEALERSHIP EXCLUSIVE
              </span>
              <span>
                HONDA COLLECTION INDIA • 100% MICRO POLYESTER HONEYCOOL • 2-LAYER BONDED FLEECE
                • PREMIUM COTTON HIGH-PERFORMANCE DYES • PU LEATHER & ZINC ALLOY KEYCHAIN • 700
                ML STAINLESS STEEL • DEALERSHIP EXCLUSIVE
              </span>
            </motion.div>
          </div>
        </section>
      )}

      {/* SECTION 2: TALUS VIRTUAL STORE GALLERY (PEGBOARD + ARCHITECTURAL CUBBIES + CATALOG) */}
      <section
        ref={gallerySectionRef}
        className={`relative transition-colors duration-500 ${
          showVirtualStoreRoom
            ? "bg-[#e5e7eb] text-[#111318] py-14"
            : "bg-[#f3f4f6] text-[#111318] py-16"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#b91c1c] font-semibold">
                <Store className="w-3.5 h-3.5" />
                MotionSites Virtual Store Gallery • Pegboard & Cubby Wall
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111318] mt-1">
                {activeDock === "Caps"
                  ? "Honda Headwear Pegboard Display"
                  : activeDock === "Travel & Gear"
                  ? "Touring & Lifestyle Cubby Alcove"
                  : "Complete Honda Collection Virtual Boutique"}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-black/60 max-w-md">
              Inspired by architectural 3D gallery shelving — switch colors live on every item and
              inspect genuine front/back dealership photos.
            </p>
          </div>

          {/* TALUS-Style Architectural Display Wall (Pegboard + Cubbies) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
            {/* Birch Pegboard for Caps & Keychains — subtle upward scroll drift */}
            <motion.div
              style={shouldReduceMotion ? undefined : { y: pegboardY }}
              className="lg:col-span-5 rounded-3xl bg-[#d6c2a5] border border-black/10 p-6 shadow-[inset_0_2px_20px_rgba(0,0,0,0.08)] relative overflow-hidden"
            >
              <div
                className="absolute inset-0 opacity-25 pointer-events-none"
                style={{
                  backgroundImage:
                    "radial-gradient(#4a3723 1.5px, transparent 1.5px)",
                  backgroundSize: "22px 22px",
                }}
              />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#3c2d1d] font-bold">
                    WALL ZONE A • PEGBOARD DISPLAY
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-black/10 text-[10px] font-mono text-[#3c2d1d]">
                    Caps & Key Fobs
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {HONDA_MERCH_ITEMS.filter(
                    (i) => i.id === "cap-honda" || i.id === "keychain-premium"
                  ).map((item) => (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileHover={{ y: -6, scale: 1.02 }}
                      onClick={() => openShelfModal(item)}
                      className="rounded-2xl bg-white/90 backdrop-blur p-3.5 text-left shadow-md hover:shadow-xl transition-shadow cursor-pointer border border-black/5"
                    >
                      <div className="aspect-square rounded-xl bg-[#f8f9fa] overflow-hidden flex items-center justify-center p-2 mb-3">
                        <img
                          src={item.colors[0].frontImage}
                          alt={item.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <h3 className="text-sm font-bold text-[#111318] leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-[11px] text-black/55 mt-0.5 line-clamp-2">
                        {item.material}
                      </p>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Matte Concrete Architectural Cubby Shelving for Travel Gear — opposing downward scroll drift */}
            <motion.div
              style={shouldReduceMotion ? undefined : { y: cubbyY }}
              className="lg:col-span-7 rounded-3xl bg-[#cfd3d8] border border-black/10 p-6 shadow-[inset_0_4px_24px_rgba(0,0,0,0.08)]"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#22262c] font-bold">
                  WALL ZONE B • CUBBY ALCOVE SHELVING
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-black/10 text-[10px] font-mono text-[#22262c]">
                  Touring Comfort & Hydration
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {HONDA_MERCH_ITEMS.filter(
                  (i) => i.id === "neck-pillow" || i.id === "steel-bottle"
                ).map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileHover={{ y: -6, scale: 1.02 }}
                    onClick={() => openShelfModal(item)}
                    className="rounded-2xl bg-white p-4 text-left shadow-[0_12px_28px_rgba(17,19,24,0.08)] hover:shadow-[0_18px_36px_rgba(17,19,24,0.14)] transition-shadow cursor-pointer flex items-center gap-4"
                  >
                    <div className="w-24 h-24 rounded-xl bg-[#f3f4f6] shrink-0 overflow-hidden flex items-center justify-center p-2">
                      <img
                        src={item.colors[0].frontImage}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#b91c1c] font-semibold">
                        {item.category}
                      </span>
                      <h3 className="text-base font-bold text-[#111318] mt-0.5">
                        {item.name}
                      </h3>
                      <p className="text-xs text-black/60 mt-1">{item.material}</p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111318] mt-2">
                        <span>Inspect Spec</span>
                        <Sparkles className="w-3 h-3 text-[#b91c1c]" />
                      </span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Filtered Interactive Catalog Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {storeItems.map((item) => (
              <VirtualStoreProductCard
                key={item.id}
                item={item}
                onInspect={() => openShelfModal(item)}
                onAdd={(colorName, img) =>
                  addToBag({
                    key: `${item.id}-${colorName}-${item.sizes[0]}`,
                    itemId: item.id,
                    name: item.name,
                    colorName,
                    size: item.sizes.includes("L") ? "L" : item.sizes[0],
                    image: img,
                  })
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: SCROLL-DRIVEN ROAD LOOKBOOK (Ties merch back to real NH 44 & Sriharikota runs!) */}
      <MerchRoadLookbook
        isDaylight={isDaylight}
        shouldReduceMotion={shouldReduceMotion}
        onInspectMerch={(itemId) => {
          const found = HONDA_MERCH_ITEMS.find((i) => i.id === itemId);
          if (found) openShelfModal(found);
        }}
        onOpenSriharikota={onOpenSriharikota}
        onNavigateHome={onNavigateHome}
      />

      {/* Sticky Enquiry Kit Strip (appears above bottom dock only when bag has items) */}
      <MerchStickyBagStrip
        count={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
        onCopy={() => void copyEnquirySummary()}
      />

      <MerchSizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      {/* FLOATING BOTTOM PILL DOCK (TALUS Virtual Store Trademark UI) */}
      <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center px-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1 p-1.5 rounded-full bg-[#111318]/90 text-white backdrop-blur-xl border border-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.45)] overflow-x-auto max-w-full">
          {(
            [
              { id: "All Rail", label: "3D Rail", icon: Shirt },
              { id: "Virtual Store", label: "Store", icon: Store },
              { id: "T-Shirts", label: "T-Shirts" },
              { id: "Jackets", label: "Jackets" },
              { id: "Caps", label: "Caps" },
              { id: "Travel & Gear", label: "Travel Gear" },
            ] as const
          ).map((tab) => {
            const Icon = "icon" in tab ? tab.icon : null;
            const active = activeDock === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveDock(tab.id);
                  setActiveRailSlotIdx(null);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-white text-[#111318] shadow-sm"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#b91c1c] text-white text-xs font-semibold hover:bg-[#dc2626] transition-colors cursor-pointer whitespace-nowrap ml-1"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Kit ({totalBagCount})</span>
          </button>
        </div>
      </div>

      {/* TALUS-STYLE FLOATING PRODUCT DETAIL CARD MODAL (for Pegboard / Shelf items) */}
      <AnimatePresence>
        {selectedShelfItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedShelfItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-3xl bg-white text-[#111318] overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
            >
              <div className="bg-[#f3f4f6] p-8 flex flex-col items-center justify-center relative">
                {(() => {
                  const activeColor =
                    selectedShelfItem.colors[selectedShelfColorIdx] ??
                    selectedShelfItem.colors[0];
                  const shownImg =
                    shelfBackView && activeColor.backImage
                      ? activeColor.backImage
                      : activeColor.frontImage;
                  return (
                    <>
                      <img
                        src={shownImg}
                        alt={selectedShelfItem.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full max-h-72 object-contain"
                      />
                      {activeColor.backImage && (
                        <button
                          type="button"
                          onClick={() => setShelfBackView((v) => !v)}
                          className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/10 text-xs font-medium text-[#111318] hover:bg-black/5 cursor-pointer shadow-sm"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          <span>{shelfBackView ? "Front View" : "Flip to Back"}</span>
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#b91c1c] font-semibold">
                      {selectedShelfItem.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedShelfItem(null)}
                      className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
                      aria-label="Close product card"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="text-2xl font-bold mt-1">{selectedShelfItem.name}</h3>
                  <p className="text-sm text-black/70 mt-2">{selectedShelfItem.material}</p>
                  <p className="text-xs text-black/55 mt-2 leading-relaxed">
                    {selectedShelfItem.detailNote}
                  </p>

                  {/* Color Swatches */}
                  <div className="mt-5">
                    <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-black/55 block mb-2">
                      Color:{" "}
                      <strong>
                        {selectedShelfItem.colors[selectedShelfColorIdx]?.colorName}
                      </strong>
                    </span>
                    <div className="flex items-center gap-2">
                      {selectedShelfItem.colors.map((c, idx) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSelectedShelfColorIdx(idx);
                            setShelfBackView(false);
                          }}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                            selectedShelfColorIdx === idx
                              ? "border-[#b91c1c] scale-110"
                              : "border-black/15 hover:scale-105"
                          }`}
                          style={{ backgroundColor: c.swatchHex }}
                          title={c.colorName}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Size Pills */}
                  <div className="mt-4">
                    <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-black/55 block mb-2">
                      Size / Variant
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedShelfItem.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedShelfSize(sz)}
                          className={`px-3 py-1 rounded-full text-xs font-mono border cursor-pointer ${
                            selectedShelfSize === sz
                              ? "bg-[#111318] text-white border-[#111318]"
                              : "border-black/15 text-black/70 hover:border-black/40"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-black/10 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const activeColor =
                        selectedShelfItem.colors[selectedShelfColorIdx] ??
                        selectedShelfItem.colors[0];
                      addToBag({
                        key: `${selectedShelfItem.id}-${activeColor.id}-${selectedShelfSize}`,
                        itemId: selectedShelfItem.id,
                        name: selectedShelfItem.name,
                        colorName: activeColor.colorName,
                        size: selectedShelfSize,
                        image: activeColor.frontImage,
                      });
                      setSelectedShelfItem(null);
                    }}
                    className="w-full py-3 rounded-full bg-[#111318] text-white text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#b91c1c] transition-colors cursor-pointer"
                  >
                    Add to Dealership Enquiry Kit
                  </button>
                  <p className="text-[11px] text-black/50 flex items-center gap-1.5 justify-center">
                    <MapPin className="w-3 h-3" />
                    <span>Available for purchase at Authorised Honda Dealerships</span>
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DEALER ENQUIRY BAG DRAWER */}
      <AnimatePresence>
        {bagOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex justify-end"
            onClick={() => setBagOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white text-[#111318] h-full flex flex-col justify-between p-6 shadow-2xl"
            >
              <div className="overflow-y-auto">
                <div className="flex items-center justify-between pb-4 border-b border-black/10">
                  <div>
                    <h3 className="text-lg font-bold">Dealer Enquiry Kit</h3>
                    <p className="text-xs text-black/55">
                      Official Honda Collection SKU checklist for showroom stock confirmation
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBagOpen(false)}
                    className="p-2 rounded-full hover:bg-black/5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {bagItems.length === 0 ? (
                  <div className="py-16 text-center text-sm text-black/55">
                    Select garments on the 3D rail or accessories from the Virtual Store shelves to
                    build your dealership enquiry list.
                  </div>
                ) : (
                  <div className="divide-y divide-black/10 mt-2">
                    {bagItems.map((entry) => (
                      <div key={entry.key} className="py-4 flex items-center gap-3">
                        <img
                          src={entry.image}
                          alt={entry.name}
                          loading="lazy"
                          decoding="async"
                          className="w-16 h-16 rounded-xl bg-[#f3f4f6] object-contain p-1 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold truncate">{entry.name}</h4>
                          <p className="text-xs text-black/55 capitalize">
                            {entry.colorName} • Size {entry.size} • Qty {entry.qty}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setBagItems((prev) => prev.filter((p) => p.key !== entry.key))
                          }
                          className="p-1.5 text-black/40 hover:text-red-600 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-black/10 space-y-2.5">
                {bagItems.length > 0 && (
                  <button
                    type="button"
                    onClick={copyEnquirySummary}
                    className="w-full py-3 rounded-full bg-[#111318] text-white text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#b91c1c] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>Copied Enquiry Checklist!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Dealership Enquiry List</span>
                      </>
                    )}
                  </button>
                )}
                <a
                  href={HONDA_COLLECTION_SOURCE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 rounded-full border border-black/15 text-xs font-semibold text-center text-[#111318] hover:bg-black/5 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <span>Open Official Honda Collection Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fly-into-Enquiry-Bag Arc Ghost */}
      {flyingClone && (
        <motion.img
          src={flyingClone.src}
          alt=""
          aria-hidden="true"
          initial={{
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
          }}
          animate={{
            x: [0, flyingClone.to.dx * 0.45, flyingClone.to.dx],
            y: [0, flyingClone.to.dy * 0.35 - 75, flyingClone.to.dy],
            scale: [1, (1 + flyingClone.to.endScale) * 0.44, flyingClone.to.endScale],
            opacity: [1, 0.92, 0.3],
          }}
          transition={{ duration: 0.76, ease: [0.55, 0.05, 0.35, 1] }}
          style={{
            position: "fixed",
            left: flyingClone.from.left,
            top: flyingClone.from.top,
            width: flyingClone.from.width,
            height: flyingClone.from.height,
            objectFit: "contain",
            pointerEvents: "none",
            zIndex: 70,
            transformOrigin: "50% 42%",
          }}
        />
      )}

      {/* Added Notification Toast */}
      <AnimatePresence>
        {justAddedToast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 right-4 z-50 px-4 py-2.5 rounded-2xl bg-white text-[#111318] shadow-2xl border border-black/10 flex items-center gap-2 text-xs font-semibold"
          >
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Added to Kit: {justAddedToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function VirtualStoreProductCard({
  item,
  onInspect,
  onAdd,
}: {
  item: MerchItem;
  onInspect: () => void;
  onAdd: (colorName: string, img: string) => void;
}) {
  const [colorIdx, setColorIdx] = useState(0);
  const [showBack, setShowBack] = useState(false);

  const activeColor = item.colors[colorIdx] ?? item.colors[0];
  const imgSrc =
    showBack && activeColor.backImage ? activeColor.backImage : activeColor.frontImage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      className="group rounded-3xl bg-white border border-black/8 p-5 shadow-[0_8px_24px_rgba(17,19,24,0.05)] hover:shadow-[0_18px_40px_rgba(17,19,24,0.1)] transition-shadow flex flex-col justify-between"
    >
      <div>
        <div
          onClick={onInspect}
          className="relative aspect-[4/3] rounded-2xl bg-[#f7f7f8] overflow-hidden flex items-center justify-center p-4 cursor-pointer"
        >
          <motion.img
            key={imgSrc}
            initial={{ opacity: 0.7, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            src={imgSrc}
            alt={`${item.name} - ${activeColor.colorName}`}
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
          {activeColor.backImage && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowBack((v) => !v);
              }}
              className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 border border-black/10 text-[10px] font-mono uppercase tracking-wider text-black/70 hover:text-black shadow-sm cursor-pointer"
            >
              {showBack ? "Front" : "Back"}
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#b91c1c] font-semibold">
            {item.category}
          </span>
          <span className="text-[10px] font-mono text-black/45">
            {item.sizes.join(" · ")}
          </span>
        </div>

        <h3 className="text-lg font-bold text-[#111318] mt-1">{item.name}</h3>
        <p className="text-xs text-black/60 mt-1">{item.material}</p>
      </div>

      <div className="mt-5 pt-4 border-t border-black/8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {item.colors.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setColorIdx(idx);
                setShowBack(false);
              }}
              aria-label={`Select color ${c.colorName}`}
              className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                colorIdx === idx
                  ? "border-[#b91c1c] ring-2 ring-[#b91c1c]/30 scale-110"
                  : "border-black/20 hover:scale-105"
              }`}
              style={{ backgroundColor: c.swatchHex }}
              title={c.colorName}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onInspect}
            className="px-3 py-1.5 rounded-full border border-black/15 text-xs font-semibold hover:bg-black/5 cursor-pointer"
          >
            Inspect
          </button>
          <button
            type="button"
            onClick={() => onAdd(activeColor.colorName, activeColor.frontImage)}
            className="px-3.5 py-1.5 rounded-full bg-[#111318] text-white text-xs font-semibold hover:bg-[#b91c1c] transition-colors cursor-pointer"
          >
            + Kit
          </button>
        </div>
      </div>
    </motion.div>
  );
}
