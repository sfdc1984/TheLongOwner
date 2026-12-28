import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { Navbar, type AppRoute } from "./components/Navbar";
import { ShowroomHero } from "./components/ShowroomHero";
import { RouteDiorama } from "./components/RouteDiorama";
import { DriveLabSection } from "./components/DriveLabSection";
import { TelemetryTheater } from "./components/TelemetryTheater";
import { VideoCinema } from "./components/VideoCinema";
import { AboutFooter } from "./components/AboutFooter";
import { ScrollTelemetryHUD } from "./components/ScrollTelemetryHUD";

const MerchandisePage = lazy(() =>
  import("./pages/MerchandisePage").then((m) => ({ default: m.MerchandisePage }))
);
const LineupPage = lazy(() =>
  import("./pages/LineupPage").then((m) => ({ default: m.LineupPage }))
);
const SriharikotaTripPage = lazy(() =>
  import("./pages/SriharikotaTripPage").then((m) => ({ default: m.SriharikotaTripPage }))
);

const ROUTE_TITLES: Record<AppRoute, string> = {
  journal: "TheLongOwner — Honda Elevate ZX CVT | 25,249+ km Ownership Journal",
  sriharikota: "Vikram-1 Launch Run · Sriharikota — TheLongOwner",
  lineup: "Honda Showroom & ALPHA 360° — TheLongOwner",
  merchandise: "Honda Collection Merchandise — TheLongOwner",
};

function RouteFallback() {
  return (
    <div className="min-h-screen bg-[#07090d] text-[#eef2f7] pt-24 flex flex-col items-center justify-center gap-3">
      <div className="w-7 h-7 rounded-full border-2 border-[#e4b04a]/25 border-t-[#e4b04a] animate-spin" />
      <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#94a3b8]">
        Loading…
      </span>
    </div>
  );
}

function getRouteFromHash(): AppRoute {
  const h = window.location.hash.toLowerCase();
  if (h.startsWith("#/sriharikota") || h.startsWith("#/vikram-1")) return "sriharikota";
  if (h.startsWith("#/merchandise")) return "merchandise";
  if (h.startsWith("#/honda-lineup") || h.startsWith("#/honda-alpha")) return "lineup";
  return "journal";
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => getRouteFromHash());
  const [studioMode, setStudioMode] = useState(false);
  const [selectedDiscoveryId, setSelectedDiscoveryId] = useState<string | null>(null);
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[route];
  }, [route]);

  useEffect(() => {
    if (route !== "journal" || !pendingSectionId) return;
    const raf = requestAnimationFrame(() => {
      document.getElementById(pendingSectionId)?.scrollIntoView({ behavior: "smooth" });
      setPendingSectionId(null);
    });
    return () => cancelAnimationFrame(raf);
  }, [route, pendingSectionId]);

  const navigate = useCallback((nextRoute: AppRoute, sectionId?: string) => {
    if (nextRoute === "sriharikota") {
      window.location.hash = "#/sriharikota";
      setRoute("sriharikota");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (nextRoute === "merchandise") {
      window.location.hash = "#/merchandise";
      setRoute("merchandise");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (nextRoute === "lineup") {
      window.location.hash = "#/honda-lineup";
      setRoute("lineup");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const wasJournal = route === "journal";
    if (!wasJournal) {
      window.location.hash = sectionId ? `#${sectionId}` : "#/";
      setRoute("journal");
      if (sectionId) {
        setPendingSectionId(sectionId);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [route]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#07090d] text-[#eef2f7]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#e4b04a] focus:text-[#07090d] focus:text-xs focus:font-bold"
        >
          Skip to main content
        </a>
        {route === "journal" && <ScrollTelemetryHUD />}
        <Navbar
          route={route}
          onNavigate={navigate}
          studioMode={studioMode}
          onToggleStudio={() => setStudioMode((v) => !v)}
        />

        {route === "journal" && (
          <main id="main-content">
            <ShowroomHero
              studioMode={studioMode}
              onToggleStudio={() => setStudioMode((v) => !v)}
              onOpenDiscovery={(id) => {
                setSelectedDiscoveryId(id);
                document.getElementById("drivelab")?.scrollIntoView({ behavior: "smooth" });
              }}
            />
            <RouteDiorama />
            <DriveLabSection
              selectedId={selectedDiscoveryId}
              onSelectId={setSelectedDiscoveryId}
            />
            <TelemetryTheater />
            <VideoCinema onOpenSriharikota={() => navigate("sriharikota")} />
            <AboutFooter />
          </main>
        )}

        {route === "sriharikota" && (
          <main id="main-content">
            <Suspense fallback={<RouteFallback />}>
              <SriharikotaTripPage onNavigateHome={() => navigate("journal", "showroom")} />
            </Suspense>
          </main>
        )}

        {route === "lineup" && (
          <main id="main-content">
            <Suspense fallback={<RouteFallback />}>
              <LineupPage
                onNavigateHome={() => navigate("journal", "showroom")}
                onJumpToElevateJournal={() => navigate("journal", "drivelab")}
              />
            </Suspense>
          </main>
        )}

        {route === "merchandise" && (
          <main id="main-content">
            <Suspense fallback={<RouteFallback />}>
              <MerchandisePage
                onNavigateHome={() => navigate("journal", "showroom")}
                onOpenSriharikota={() => navigate("sriharikota")}
              />
            </Suspense>
          </main>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
