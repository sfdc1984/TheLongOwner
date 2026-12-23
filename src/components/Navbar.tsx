import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Compass, Sun, Moon, Car, ShoppingBag, Rocket } from "lucide-react";

export type AppRoute = "journal" | "sriharikota" | "lineup" | "merchandise";

interface NavbarProps {
  route: AppRoute;
  onNavigate: (nextRoute: AppRoute, sectionId?: string) => void;
  studioMode: boolean;
  onToggleStudio: () => void;
}

const JOURNAL_LINKS = [
  { label: "Showroom", id: "showroom" },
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

  const isLightHeader = route === "journal" && studioMode;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
            <span className="text-[10px] font-mono uppercase tracking-[0.16em] opacity-65 whitespace-nowrap block">
              PB08FH5426
            </span>
          </div>
        </a>

        {/* Primary Desktop Navigation: Journal Sections + Lineup + Merchandise */}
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

          <a
            href="#/honda-lineup"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("lineup");
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap border ${
              route === "lineup"
                ? "bg-[#e4b04a] text-[#07090d] border-[#e4b04a] shadow-sm"
                : isLightHeader
                ? "border-black/15 text-[#111318] hover:bg-black/5"
                : "border-white/15 bg-white/5 text-white hover:border-[#e4b04a]/60 hover:text-[#e4b04a]"
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Honda Lineup & ALPHA</span>
            <span className="xl:hidden">Lineup & ALPHA</span>
          </a>

          <a
            href="#/merchandise"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("merchandise");
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap border ${
              route === "merchandise"
                ? "bg-[#e4b04a] text-[#07090d] border-[#e4b04a] shadow-sm"
                : isLightHeader
                ? "border-black/15 text-[#111318] hover:bg-black/5"
                : "border-white/15 bg-white/5 text-white hover:border-[#e4b04a]/60 hover:text-[#e4b04a]"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Merchandise</span>
          </a>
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
            <div className="px-4 py-3 flex flex-col gap-1.5">
              <div className="grid grid-cols-3 gap-2 pb-2 mb-1 border-b border-current/10">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate("sriharikota");
                    setMobileOpen(false);
                  }}
                  className={`px-2.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    route === "sriharikota"
                      ? "bg-[#e4b04a] text-[#07090d]"
                      : "bg-white/5 border border-current/15"
                  }`}
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span>Vikram-1</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate("lineup");
                    setMobileOpen(false);
                  }}
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    route === "lineup"
                      ? "bg-[#e4b04a] text-[#07090d]"
                      : "bg-white/5 border border-current/15"
                  }`}
                >
                  <Car className="w-3.5 h-3.5" />
                  <span>Honda Lineup</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate("merchandise");
                    setMobileOpen(false);
                  }}
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    route === "merchandise"
                      ? "bg-[#e4b04a] text-[#07090d]"
                      : "bg-white/5 border border-current/15"
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Merchandise</span>
                </button>
              </div>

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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
