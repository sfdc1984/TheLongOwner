import { useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";
import {
  ArrowRight,
  Compass,
  Copy,
  Ruler,
  ShoppingBag,
  X,
} from "lucide-react";

interface RoadLookbookProps {
  isDaylight: boolean;
  shouldReduceMotion: boolean;
  onInspectMerch: (itemId: string) => void;
  onOpenSriharikota?: () => void;
  onNavigateHome: () => void;
}

const ROAD_PAIRINGS = [
  {
    id: "vikram-cap",
    tripLabel: "Vikram-1 Launch Run • Sriharikota",
    title: "Early Departure Kit",
    note: "Official Honda Signature Cap worn straight out of Bengaluru on the 04:00 AM NH run toward Satish Dhawan Space Centre.",
    photo: "media/isro/photos/02-driver-honda-cap.jpg",
    photoAlt: "Owner wearing the official Honda cap on the Sriharikota launch trip",
    itemId: "cap-honda",
    itemName: "Honda Signature Cap",
    itemThumb: "media/merch/cap-honda.jpg",
    action: "sriharikota" as const,
  },
  {
    id: "nh44-boot",
    tripLabel: "2,681 km NH 44 Expedition",
    title: "458L Tourer Essentials",
    note: "Multi-day luggage packed cleanly alongside a 700 ml insulated steel bottle and fleece layer for cold North-India starts.",
    photo: "media/photos/boot-packed.jpg",
    photoAlt: "Honda Elevate 458L boot packed for the Jalandhar to Bengaluru expedition",
    itemId: "steel-bottle",
    itemName: "Stainless Steel Bottle (700 ML)",
    itemThumb: "media/merch/bottle-black-front.png",
    action: "journal" as const,
  },
  {
    id: "cockpit-pillow",
    tripLabel: "Long-Stint Comfort Note",
    title: "Highway Cruise Ergonomics",
    note: "Hours across Madhya Pradesh and Telangana highways make supportive neck ergonomics and breathable apparel matter more than brochure trim.",
    photo: "media/photos/cockpit-cruise.jpg",
    photoAlt: "Honda Elevate cockpit cruising down the highway",
    itemId: "neck-pillow",
    itemName: "Travel Neck Pillow",
    itemThumb: "media/merch/neck-pillow-grey.jpg",
    action: "journal" as const,
  },
];

export function MerchScrollProgressBar({
  isDaylight,
}: {
  isDaylight: boolean;
}) {
  const { scrollYProgress } = useScroll();
  const smoothScale = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: smoothScale }}
      className={`fixed top-16 inset-x-0 h-[2px] origin-left z-40 pointer-events-none ${
        isDaylight ? "bg-[#b91c1c]" : "bg-[#e4b04a]"
      }`}
    />
  );
}

function LookbookCard({
  entry,
  index,
  isDaylight,
  shouldReduceMotion,
  onInspectMerch,
  onOpenSriharikota,
  onNavigateHome,
}: {
  entry: (typeof ROAD_PAIRINGS)[number];
  index: number;
  isDaylight: boolean;
  shouldReduceMotion: boolean;
  onInspectMerch: (itemId: string) => void;
  onOpenSriharikota?: () => void;
  onNavigateHome: () => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });
  const photoY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  return (
    <motion.article
      ref={cardRef}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: shouldReduceMotion ? 0.01 : 0.55,
        delay: shouldReduceMotion ? 0 : index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`rounded-3xl overflow-hidden border flex flex-col justify-between transition-colors ${
        isDaylight
          ? "bg-white border-black/10 shadow-[0_12px_32px_rgba(17,19,24,0.06)]"
          : "bg-[#12161f] border-white/10 shadow-[0_18px_42px_rgba(0,0,0,0.4)]"
      }`}
    >
      <div>
        <div className="relative aspect-[16/10] overflow-hidden bg-black">
          <motion.img
            src={entry.photo}
            alt={entry.photoAlt}
            loading="lazy"
            decoding="async"
            style={shouldReduceMotion ? undefined : { y: photoY, scale: 1.12 }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
          <span className="absolute bottom-3 left-3.5 right-3.5 text-[10px] font-mono uppercase tracking-[0.18em] text-[#e4b04a]">
            {entry.tripLabel}
          </span>
        </div>

        <div className="p-5">
          <h3
            className={`text-lg font-bold ${
              isDaylight ? "text-[#111318]" : "text-white"
            }`}
          >
            {entry.title}
          </h3>
          <p
            className={`text-xs leading-relaxed mt-1.5 ${
              isDaylight ? "text-black/65" : "text-white/65"
            }`}
          >
            {entry.note}
          </p>
        </div>
      </div>

      <div
        className={`mx-5 mb-5 pt-4 border-t flex items-center justify-between gap-3 ${
          isDaylight ? "border-black/10" : "border-white/10"
        }`}
      >
        <button
          type="button"
          onClick={() => onInspectMerch(entry.itemId)}
          className="inline-flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
        >
          <span className="w-10 h-10 rounded-xl bg-[#f3f4f6] border border-black/10 p-1 shrink-0 flex items-center justify-center overflow-hidden">
            <img
              src={entry.itemThumb}
              alt=""
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain group-hover:scale-110 transition-transform"
            />
          </span>
          <span className="min-w-0">
            <span
              className={`block text-[10px] font-mono uppercase tracking-[0.12em] ${
                isDaylight ? "text-[#b91c1c]" : "text-[#e4b04a]"
              }`}
            >
              Inspect Item
            </span>
            <span
              className={`block text-xs font-semibold truncate ${
                isDaylight ? "text-[#111318]" : "text-white"
              }`}
            >
              {entry.itemName}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (entry.action === "sriharikota" && onOpenSriharikota) {
              onOpenSriharikota();
            } else {
              onNavigateHome();
            }
          }}
          className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
            isDaylight
              ? "border-black/15 text-[#111318] hover:bg-[#111318] hover:text-white"
              : "border-white/15 text-white/85 hover:bg-[#e4b04a] hover:border-[#e4b04a] hover:text-[#07090d]"
          }`}
        >
          <span>{entry.action === "sriharikota" ? "Trip" : "Journal"}</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </motion.article>
  );
}

export function MerchRoadLookbook({
  isDaylight,
  shouldReduceMotion,
  onInspectMerch,
  onOpenSriharikota,
  onNavigateHome,
}: RoadLookbookProps) {
  return (
    <section
      className={`border-t py-16 sm:py-20 transition-colors duration-500 ${
        isDaylight
          ? "bg-[#e7e4dc] border-black/10 text-[#111318]"
          : "bg-[#07090d] border-white/10 text-white"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.22em] font-semibold ${
                isDaylight ? "text-[#b91c1c]" : "text-[#e4b04a]"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              On the Road • Field Lookbook
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight mt-1">
              Gear Paired With Real Kilometres
            </h2>
          </div>
          <p
            className={`text-xs sm:text-sm max-w-md ${
              isDaylight ? "text-black/65" : "text-white/60"
            }`}
          >
            Rather than a sterile catalog, see how the Honda Collection fits alongside actual
            NH 44 &amp; Sriharikota field runs. Sourced directly through Honda dealerships.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ROAD_PAIRINGS.map((entry, idx) => (
            <LookbookCard
              key={entry.id}
              entry={entry}
              index={idx}
              isDaylight={isDaylight}
              shouldReduceMotion={shouldReduceMotion}
              onInspectMerch={onInspectMerch}
              onOpenSriharikota={onOpenSriharikota}
              onNavigateHome={onNavigateHome}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

const SIZE_ROWS = [
  { size: "S", chestIn: "36 – 38\"", lengthIn: "26.5\"", fit: "Trim" },
  { size: "M", chestIn: "38 – 40\"", lengthIn: "27.5\"", fit: "Regular" },
  { size: "L", chestIn: "40 – 42\"", lengthIn: "28.5\"", fit: "Regular" },
  { size: "XL", chestIn: "42 – 44\"", lengthIn: "29.5\"", fit: "Relaxed" },
  { size: "XXL", chestIn: "44 – 46\"", lengthIn: "30.5\"", fit: "Relaxed" },
];

export function MerchSizeGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Honda Collection Size Guide"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-[#11161f] text-white border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
                  <Ruler className="w-3.5 h-3.5" /> Apparel Reference
                </span>
                <h3 className="text-xl font-bold mt-0.5">Size Guide (T-Shirts &amp; Jackets)</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close size guide"
                className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] font-mono text-[10px] uppercase tracking-[0.14em] text-[#e4b04a]">
                    <tr>
                      <th className="p-3">Size</th>
                      <th className="p-3">Chest</th>
                      <th className="p-3">Length</th>
                      <th className="p-3">Silhouette</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {SIZE_ROWS.map((row) => (
                      <tr key={row.size}>
                        <td className="p-3 font-mono font-bold text-white">{row.size}</td>
                        <td className="p-3 text-white/80">{row.chestIn}</td>
                        <td className="p-3 text-white/70">{row.lengthIn}</td>
                        <td className="p-3 text-white/55">{row.fit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-white/55 leading-relaxed">
                General Indian apparel reference only. Bonded Fleece and Polyester jackets run
                slightly roomier for layering — confirm exact fit and stock at your Honda dealership.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function MerchStickyBagStrip({
  count,
  onOpenBag,
  onCopy,
}: {
  count: number;
  onOpenBag: () => void;
  onCopy: () => void;
}) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-20 inset-x-0 z-40 flex justify-center px-4 pointer-events-none"
        >
          <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#07090d]/92 border border-[#e4b04a]/45 text-white shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-xl text-xs">
            <span className="inline-flex items-center gap-1.5 pl-1 font-mono text-[11px] text-[#e4b04a]">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>
                {count} item{count === 1 ? "" : "s"} in kit
              </span>
            </span>
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-medium transition-colors cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
            <button
              type="button"
              onClick={onOpenBag}
              className="px-3 py-1 rounded-full bg-[#e4b04a] text-[#07090d] text-[11px] font-bold hover:bg-[#f2c464] transition-colors cursor-pointer"
            >
              Open Bag
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
