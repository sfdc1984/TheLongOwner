import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Gauge } from "lucide-react";

const MILESTONES = [
  { threshold: 0.0, city: "Jalandhar • Garage" },
  { threshold: 0.22, city: "NH 44 • Madhya Pradesh" },
  { threshold: 0.48, city: "DriveLab • Engineering" },
  { threshold: 0.68, city: "Telemetry • 99/100" },
  { threshold: 0.84, city: "Bengaluru • Arrival" },
];

export function ScrollTelemetryHUD() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  const [odo, setOdo] = useState(22568);
  const [label, setLabel] = useState("Jalandhar • Garage");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    return scrollYProgress.on("change", (latest) => {
      setVisible(latest > 0.04);
      const km = Math.round(22568 + latest * (25249 - 22568));
      setOdo(km);
      let cur = MILESTONES[0].city;
      for (const m of MILESTONES) {
        if (latest >= m.threshold) cur = m.city;
      }
      setLabel(cur);
    });
  }, [scrollYProgress]);

  return (
    <>
      {/* Top Viewport Highway Progress Line */}
      <div className="fixed top-0 inset-x-0 h-[2.5px] z-[60] pointer-events-none bg-transparent">
        <motion.div
          className="h-full bg-gradient-to-r from-[#e4b04a] via-[#ffd100] to-[#d93829] origin-left shadow-[0_0_10px_rgba(255,209,0,0.6)]"
          style={{ scaleX: smoothProgress }}
        />
      </div>

      {/* Floating Live Scroll Odometer Pill */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 20 }}
        transition={{ duration: 0.25 }}
        className="fixed bottom-4 right-4 z-40 pointer-events-none hidden sm:flex items-center gap-3 px-4 py-2 rounded-full bg-[#0b1018]/88 backdrop-blur-xl border border-[#e4b04a]/35 shadow-[0_12px_35px_rgba(0,0,0,0.55)]"
      >
        <Gauge className="w-4 h-4 text-[#e4b04a]" />
        <div className="leading-none">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#9eaab6]">
            {label}
          </div>
          <div className="text-xs font-mono font-bold text-white tabular-nums mt-0.5">
            {odo.toLocaleString("en-IN")} km
          </div>
        </div>
      </motion.div>
    </>
  );
}
