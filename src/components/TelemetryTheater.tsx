import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Fuel, Shield, Smartphone, Gauge } from "lucide-react";
import {
  ECR_HIGHLIGHTS,
  OWNERSHIP_PASSPORT,
  ROUTE_LEGS,
} from "../data/elevateData";
import { CountUp } from "./CountUp";

const CLUSTER_SNAPS = [
  {
    label: "Jalandhar Start • 18°C",
    odo: "22,568 km",
    avg: "15.0 km/l",
    range: "569 km range",
    image: "media/photos/cluster-start.jpg",
  },
  {
    label: "MP Highway @ 78 km/h",
    odo: "23,613 km",
    avg: "20.1 km/l",
    range: "502 km range",
    image: "media/photos/cluster-mp-20kmpl.jpg",
  },
  {
    label: "MP Night @ 75 km/h",
    odo: "23,835 km",
    avg: "20.0 km/l",
    range: "560 km range",
    image: "media/photos/cluster-night-20kmpl.jpg",
  },
  {
    label: "Satpura @ 80 km/h",
    odo: "23,949 km",
    avg: "20.2 km/l",
    range: "494 km range",
    image: "media/photos/cluster-day-80kmh.jpg",
  },
  {
    label: "Sport (S) Mode @ 78 km/h",
    odo: "24,241 km",
    avg: "19.2 km/l",
    range: "579 km range",
    image: "media/photos/cluster-sport-mode.jpg",
  },
  {
    label: "BLR Arrival • 03:02 AM",
    odo: "25,249 km",
    avg: "16.0 km/l",
    range: "163 km range",
    image: "media/photos/cluster-arrival-3am.jpg",
  },
];

const APP_LOGS = [
  { label: "Legs 06–08 (99/100 Streak)", img: "media/photos/hc-trips-2.png" },
  { label: "Legs 05–06 (Narsinghpur → Nirmal)", img: "media/photos/hc-trips-3.png" },
  { label: "Legs 02–04 (Delhi → Narsinghpur)", img: "media/photos/hc-trips-4.png" },
  { label: "Leg 01 (Jalandhar → Delhi)", img: "media/photos/hc-trips-7.png" },
];

export function TelemetryTheater() {
  const [selectedCluster, setSelectedCluster] = useState(1);
  const [selectedAppLog, setSelectedAppLog] = useState(0);

  return (
    <section
      id="telemetry"
      className="py-20 sm:py-28 bg-[#07090d] border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Heading + Monthly Honda Connect Trio */}
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
              Honda Connect & MID Telemetry
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-white tracking-tight">
              Ownership data, not marketing claims.
            </h2>
            <p className="text-sm sm:text-base text-[#a3b0c0] leading-relaxed">
              Every braking input, acceleration curve, and trip speed is logged
              automatically for <span className="font-mono text-white">PB08FH5426</span>.
              Across the Jalandhar → Bengaluru push, scores climbed steadily and locked at{" "}
              <span className="text-[#ffd100] font-semibold">99 / 100</span> over the final
              1,003 km straight into Bengaluru.
            </p>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4">
            <div className="rounded-3xl bg-gradient-to-b from-[#141b24] to-[#111720] border border-white/10 p-6">
              <div className="flex items-center justify-between text-xs text-[#9eaab6]">
                <span>Overall Score</span>
                <Activity className="w-4 h-4 text-[#e4b04a]" />
              </div>
              <div className="text-5xl font-bold text-white mt-3">
                <CountUp from={38} to={OWNERSHIP_PASSPORT.hondaConnect.overall} />
              </div>
              <div className="text-xs text-[#9eaab6] mt-2">
                Last month ({OWNERSHIP_PASSPORT.hondaConnect.monthlyTrips} trips)
              </div>
            </div>

            <div className="rounded-3xl bg-gradient-to-b from-[#141b24] to-[#111720] border border-white/10 p-6">
              <div className="flex items-center justify-between text-xs text-[#9eaab6]">
                <span>Economy Score</span>
                <Fuel className="w-4 h-4 text-[#34A853]" />
              </div>
              <div className="text-5xl font-bold text-[#34A853] mt-3">
                <CountUp from={39} to={OWNERSHIP_PASSPORT.hondaConnect.economy} />
              </div>
              <div className="text-xs text-[#9eaab6] mt-2">
                20.2 km/l sustained NH 44
              </div>
            </div>

            <div className="rounded-3xl bg-gradient-to-b from-[#141b24] to-[#111720] border border-white/10 p-6">
              <div className="flex items-center justify-between text-xs text-[#9eaab6]">
                <span>Safety Score</span>
                <Shield className="w-4 h-4 text-[#58a6ff]" />
              </div>
              <div className="text-5xl font-bold text-[#58a6ff] mt-3">
                <CountUp from={39} to={OWNERSHIP_PASSPORT.hondaConnect.safety} />
              </div>
              <div className="text-xs text-[#9eaab6] mt-2">
                Zero harsh-braking flags
              </div>
            </div>
          </div>
        </div>

        {/* 8-Leg Telemetry Progression Bar Chart */}
        <div className="rounded-3xl bg-[#11161f] border border-white/10 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Nov 2026 Highway Stint Breakdown (2,563.14 km across 8 legs)
              </h3>
              <p className="text-xs text-[#9eaab6] mt-0.5">
                Watch Honda Connect Drive Score climb from 84 leaving Punjab to three consecutive 99/100 stints into Bengaluru.
              </p>
            </div>
            <div className="text-xs font-mono text-[#e4b04a] px-3 py-1 rounded-full bg-[#e4b04a]/10 border border-[#e4b04a]/30">
              AVERAGE HIGHWAY SCORE: 96.0 / 100
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 items-end pt-4">
            {ROUTE_LEGS.map((leg, i) => (
              <motion.div
                key={leg.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-[10px] font-mono text-[#9eaab6]">
                    {leg.legNumber}
                  </div>
                  <div className="text-xs font-semibold text-white truncate">
                    {leg.to.split(",")[0]}
                  </div>
                </div>

                {/* Vertical score bar */}
                <div className="h-24 w-full rounded-xl bg-black/40 p-1.5 flex items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    whileInView={{ height: `${leg.driveScore}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.05 }}
                    className={`w-full rounded-lg ${
                      leg.driveScore >= 99
                        ? "bg-gradient-to-t from-[#d97706] to-[#ffd100]"
                        : "bg-gradient-to-t from-[#2563eb] to-[#58a6ff]"
                    }`}
                  />
                </div>

                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-white tabular-nums">
                    {leg.driveScore}/100
                  </div>
                  <div className="text-[11px] font-mono text-[#9eaab6]">
                    {leg.distanceKm} km
                  </div>
                  <div className="text-[10px] text-[#7f8c9b]">{leg.duration}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Interactive MID Cluster Proof + Original Honda Connect App Proof */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* MID Cluster Gallery */}
          <div className="lg:col-span-7 rounded-3xl bg-[#11161f] border border-white/10 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-[#e4b04a]" />
                <h3 className="text-base font-semibold text-white">
                  Live Instrument Cluster Proofs
                </h3>
              </div>
              <span className="text-xs font-mono text-[#e4b04a]">
                {CLUSTER_SNAPS[selectedCluster].odo}
              </span>
            </div>

            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-black border border-white/10">
              <img
                src={CLUSTER_SNAPS[selectedCluster].image}
                alt={CLUSTER_SNAPS[selectedCluster].label}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 right-3 px-4 py-2.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white">
                  {CLUSTER_SNAPS[selectedCluster].label}
                </span>
                <span className="font-mono text-[#ffd100]">
                  {CLUSTER_SNAPS[selectedCluster].avg} •{" "}
                  {CLUSTER_SNAPS[selectedCluster].range}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {CLUSTER_SNAPS.map((snap, idx) => (
                <button
                  key={snap.label}
                  type="button"
                  onClick={() => setSelectedCluster(idx)}
                  className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                    idx === selectedCluster
                      ? "bg-[#e4b04a]/15 border-[#e4b04a] text-white"
                      : "bg-white/[0.03] border-white/10 text-[#9eaab6] hover:bg-white/10"
                  }`}
                >
                  <div className="text-[11px] font-bold tabular-nums">{snap.avg}</div>
                  <div className="text-[10px] truncate">{snap.odo}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Original Honda Connect Screenshots & ECR Comparison */}
          <div className="lg:col-span-5 rounded-3xl bg-[#11161f] border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#58a6ff]" />
                <h3 className="text-base font-semibold text-white">
                  Honda Connect App Logs
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[#9eaab6]">RAW EXPORTS</span>
            </div>

            <div className="grid grid-cols-12 gap-4 items-center">
              <div className="col-span-5 rounded-2xl overflow-hidden border border-white/15 bg-black aspect-[9/16] max-h-72 mx-auto">
                <img
                  src={APP_LOGS[selectedAppLog].img}
                  alt={APP_LOGS[selectedAppLog].label}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="col-span-7 space-y-2">
                {APP_LOGS.map((log, i) => (
                  <button
                    key={log.label}
                    type="button"
                    onClick={() => setSelectedAppLog(i)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                      i === selectedAppLog
                        ? "bg-[#58a6ff]/15 border-[#58a6ff] text-white font-semibold"
                        : "bg-white/[0.03] border-white/10 text-[#9eaab6] hover:bg-white/10"
                    }`}
                  >
                    {log.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Honest Long-Distance Fuel Economy Envelope */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#e4b04a]">
                Real-World Economy Envelope • No Short-Run Flukes
              </div>
              <div className="grid grid-cols-3 gap-2">
                {ECR_HIGHLIGHTS.map((h) => (
                  <div
                    key={h.title}
                    className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5"
                    title={h.detail}
                  >
                    <div className="text-sm font-bold text-white tabular-nums">
                      {h.stat}
                    </div>
                    <div className="text-[10px] text-[#9eaab6] line-clamp-2 mt-0.5">
                      {h.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
