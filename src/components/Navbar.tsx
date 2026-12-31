import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Compass,
  Sun,
  Moon,
  Car,
  ShoppingBag,
  Rocket,
  ChevronDown,
  FileText,
} from "lucide-react";

export type AppRoute = "journal" | "report" | "sriharikota" | "lineup" | "merchandise" | "herolab";

interface NavbarProps {
  route: AppRoute;
  onNavigate: (nextRoute: AppRoute, sectionId?: string) => void;
  studioMode: boolean;
  onToggleStudio: () => void;
}

const JOURNAL_LINKS = [
  { label: "Overview", id: "showroom" },
  { label: "Test Drive", id: "second-test-drive" },
  { label: "NH 44", id: "expedition" },
  { label: "DriveLab", id: "drivelab" },
  { label: "Telemetry", id: "telemetry" },
  { label: "Cinema", id: "cinema" },
  { label: "About", id: "about" },
];

export function Navbar({
  route,
  onNavigate,
  studioMode,
  onToggleStudio,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [extrasOpen, setExtrasOpen] = useState(false);
  const extrasRef = useRef<HTMLDivElement | null>(null);

  const isLightHeader = route === "journal" && studioMode;
  const isExtraRoute = route === "lineup" || route === "merchandise";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!extrasOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (extrasRef.current && !extrasRef.current.contains(e.target as Node)) {
        setExtrasOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExtrasOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [extrasOpen]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? isLightHeader
            ? "bg-[#f6f4ef]/88 border-b border-black/10 backdrop-blur-xl text-[#111318]"
            : "bg-[#07090d]/88 border-b border-white/10 backdrop-blur-xl text-[#eef2f7]"
          : isLightHeader
          ? "bg-[#f6f4ef]/75 backdrop-blur-md text-[#111318]"
          : "bg-[#07090d]/92 backdrop-blur-xl border-b border-white/10 text-[#eef2f7]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("journal", "showroom");
          }}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <span
            className={`w-8 h-8 rounded-full border flex items-center justify-center group-hover:scale-105 transition-transform ${
              isLightHeader
                ? "bg-[#111318] border-[#111318] text-[#e4b04a]"
                : "bg-[#e4b04a]/15 border-[#e4b04a]/50 text-[#e4b04a]"
            }`}
          >
            <Compass className="w-4 h-4" />
          </span>
          <div className="leading-none">
            <span className="font-semibold tracking-tight text-base block whitespace-nowrap">
              TheLongOwner
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] opacity-65 whitespace-nowrap block">
              Independent Journal
            </span>
          </div>
        </a>

        {/* Primary Desktop Navigation: Journal Sections + Vikram-1 + Extras dropdown */}
        <nav className="hidden lg:flex items-center gap-1">
          {route === "journal" ? (
            JOURNAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("journal", item.id);
                }}
                className={`px-2 xl:px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  isLightHeader
                    ? "text-black/70 hover:text-black hover:bg-black/5"
                    : "text-white/75 hover:text-[#e4b04a] hover:bg-white/5"
                }`}
              >
                {item.label}
              </a>
            ))
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("journal", "showroom")}
              className="px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-medium text-white/75 hover:text-[#e4b04a] hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
            >
              Elevate Journal
            </button>
          )}

          <span
            className={`mx-1.5 h-4 w-px ${
              isLightHeader ? "bg-black/15" : "bg-white/15"
            }`}
          />

          <a
            href="#/field-report"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("report");
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap border ${
              route === "report"
                ? "bg-[#e4b04a] text-[#07090d] border-[#e4b04a] shadow-sm"
                : isLightHeader
                ? "border-black/15 text-[#111318] hover:bg-black/5"
                : "border-[#e4b04a]/40 bg-[#e4b04a]/10 text-[#e4b04a] hover:bg-[#e4b04a] hover:text-[#07090d]"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Field Report</span>
          </a>

          <a
            href="#/sriharikota"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("sriharikota");
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap border ${
              route === "sriharikota"
                ? "bg-[#e4b04a] text-[#07090d] border-[#e4b04a] shadow-sm"
                : isLightHeader
                ? "border-black/15 text-[#111318] hover:bg-black/5"
                : "border-white/15 bg-white/5 text-white hover:border-[#e4b04a]/60 hover:text-[#e4b04a]"
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Vikram-1 Trip</span>
          </a>

          {/* Extras Dropdown: keeps non-journal interactive sandboxes clearly secondary */}
          <div ref={extrasRef} className="relative">
            <button
              type="button"
              onClick={() => setExtrasOpen((v) => !v)}
              aria-expanded={extrasOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap border cursor-pointer ${
                isExtraRoute
                  ? "bg-[#e4b04a] text-[#07090d] border-[#e4b04a] shadow-sm"
                  : isLightHeader
                  ? "border-black/15 text-[#111318] hover:bg-black/5"
                  : "border-white/15 bg-white/5 text-white/90 hover:border-[#e4b04a]/60 hover:text-[#e4b04a]"
              }`}
            >
              <span>
                {route === "lineup"
                  ? "Extras: Lineup"
                  : route === "merchandise"
                  ? "Extras: Merch"
                  : "Extras"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  extrasOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {extrasOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className={`absolute right-0 mt-2 w-64 rounded-2xl border p-2 shadow-2xl ${
                    isLightHeader
                      ? "bg-[#f6f4ef] border-black/10 text-[#111318]"
                      : "bg-[#0d121a] border-white/15 text-white"
                  }`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setExtrasOpen(false);
                      onNavigate("lineup");
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-2.5 transition-colors cursor-pointer ${
                      route === "lineup"
                        ? "bg-[#e4b04a]/15 text-[#e4b04a]"
                        : isLightHeader
                        ? "hover:bg-black/5"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <Car className="w-4 h-4 mt-0.5 shrink-0 text-[#e4b04a]" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold">Lineup & ALPHA Explorer</div>
                      <div className="text-[11px] opacity-60">
                        Unofficial 360° reference sandbox
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setExtrasOpen(false);
                      onNavigate("merchandise");
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-2.5 transition-colors cursor-pointer mt-1 ${
                      route === "merchandise"
                        ? "bg-[#e4b04a]/15 text-[#e4b04a]"
                        : isLightHeader
                        ? "hover:bg-black/5"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 mt-0.5 shrink-0 text-[#e4b04a]" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold">Fan Gear Concept</div>
                      <div className="text-[11px] opacity-60">
                        Independent boutique layout study
                      </div>
                    </div>
                  </button>

                  <div className="mt-2 pt-2 px-3 pb-1 border-t border-current/10 text-[10px] font-mono opacity-55">
                    Not affiliated with Honda Cars India
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {route === "journal" && (
            <button
              type="button"
              onClick={onToggleStudio}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-sm whitespace-nowrap ${
                studioMode
                  ? "bg-[#111318] text-white hover:bg-black"
                  : "bg-[#e4b04a] text-[#07090d] hover:bg-[#f0be5e]"
              }`}
            >
              {studioMode ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Back to Garage</span>
                  <span className="sm:hidden">Garage</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Studio Mode</span>
                  <span className="sm:hidden">Studio</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-full border border-current/15 hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={`lg:hidden border-t overflow-hidden ${
              isLightHeader
                ? "bg-[#f6f4ef] border-black/10 text-[#111318]"
                : "bg-[#0b1017] border-white/10 text-white"
            }`}
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {JOURNAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("journal", item.id);
                    setMobileOpen(false);
                  }}
                  className="px-3 py-2 rounded-xl text-sm font-medium hover:bg-white/5"
                >
                  {item.label}
                </a>
              ))}

              <button
                type="button"
                onClick={() => {
                  onNavigate("report");
                  setMobileOpen(false);
                }}
                className={`mt-1 px-3 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer ${
                  route === "report"
                    ? "bg-[#e4b04a] text-[#07090d]"
                    : "bg-[#e4b04a]/12 border border-[#e4b04a]/40 text-[#e4b04a]"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Field Report</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigate("sriharikota");
                  setMobileOpen(false);
                }}
                className={`mt-1 px-3 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer ${
                  route === "sriharikota"
                    ? "bg-[#e4b04a] text-[#07090d]"
                    : "bg-white/5 border border-current/15"
                }`}
              >
                <Rocket className="w-4 h-4" />
                <span>Vikram-1 Launch Trip</span>
              </button>

              <div className="mt-2 pt-2.5 border-t border-current/10 space-y-1.5">
                <div className="px-3 text-[10px] font-mono uppercase tracking-[0.16em] opacity-55">
                  Extras · Unofficial
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate("lineup");
                      setMobileOpen(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      route === "lineup"
                        ? "bg-[#e4b04a] text-[#07090d]"
                        : "bg-white/5 border border-current/15"
                    }`}
                  >
                    <Car className="w-3.5 h-3.5" />
                    <span>Lineup & ALPHA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate("merchandise");
                      setMobileOpen(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      route === "merchandise"
                        ? "bg-[#e4b04a] text-[#07090d]"
                        : "bg-white/5 border border-current/15"
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Merchandise</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
