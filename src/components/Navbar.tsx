import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Compass, Sun, Moon } from "lucide-react";

interface NavbarProps {
  studioMode: boolean;
  onToggleStudio: () => void;
}

const NAV_LINKS = [
  { label: "Showroom", href: "#showroom" },
  { label: "NH 44 Diorama", href: "#expedition" },
  { label: "DriveLab", href: "#drivelab" },
  { label: "Telemetry", href: "#telemetry" },
  { label: "Trip Cinema", href: "#cinema" },
  { label: "About", href: "#about" },
];

export function Navbar({ studioMode, onToggleStudio }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? studioMode
            ? "bg-[#f6f4ef]/88 border-b border-black/10 backdrop-blur-xl text-[#111318]"
            : "bg-[#07090d]/82 border-b border-white/10 backdrop-blur-xl text-[#eef2f7]"
          : studioMode
          ? "bg-[#f6f4ef]/75 backdrop-blur-md text-[#111318]"
          : "bg-gradient-to-b from-[#07090d]/85 to-transparent text-[#eef2f7]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a href="#showroom" className="flex items-center gap-2.5 group shrink-0">
          <span
            className={`w-8 h-8 rounded-full border flex items-center justify-center group-hover:scale-105 transition-transform ${
              studioMode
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

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                studioMode
                  ? "text-black/70 hover:text-black hover:bg-black/5"
                  : "text-white/75 hover:text-[#e4b04a] hover:bg-white/5"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleStudio}
            className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-sm whitespace-nowrap ${
              studioMode
                ? "bg-[#111318] text-white hover:bg-black"
                : "bg-[#e4b04a] text-[#090b10] hover:bg-[#f0be5e]"
            }`}
          >
            {studioMode ? (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span>Back to Garage</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" />
                <span>Studio Mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-full border border-current/15 hover:bg-white/10 transition-colors"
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
              studioMode
                ? "bg-[#f6f4ef] border-black/10 text-[#111318]"
                : "bg-[#0b1017] border-white/10 text-white"
            }`}
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-white/5"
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
