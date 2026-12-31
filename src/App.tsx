import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { Navbar, type AppRoute } from "./components/Navbar";
import { ScrubHeroIntro } from "./components/ScrubHeroIntro";
import { ShowroomHero } from "./components/ShowroomHero";
import { SecondTestDrive } from "./components/SecondTestDrive";
import { RouteDiorama } from "./components/RouteDiorama";
import { DriveLabSection } from "./components/DriveLabSection";
import { TelemetryTheater } from "./components/TelemetryTheater";
import { VideoCinema } from "./components/VideoCinema";
import { AboutFooter } from "./components/AboutFooter";
import { ScrollTelemetryHUD } from "./components/ScrollTelemetryHUD";
import { trackPageView } from "./utils/analytics";

const FieldReportPage = lazy(() =>
  import("./pages/FieldReportPage").then((m) => ({ default: m.FieldReportPage }))
);
const HeroLabPage = lazy(() =>
  import("./pages/HeroLabPage").then((m) => ({ default: m.HeroLabPage }))
);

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
  report: "25,249 km Elevate ZX CVT Field Report — TheLongOwner",
  sriharikota: "Vikram-1 Launch Run · Sriharikota — TheLongOwner",
  lineup: "Honda Showroom & ALPHA 360° — TheLongOwner",
  merchandise: "Honda Collection Merchandise — TheLongOwner",
  herolab: "Hero Lab Preview — TheLongOwner",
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
  if (h.startsWith("#/field-report") || h.startsWith("#/report")) return "report";
  if (h.startsWith("#/hero-lab")) return "herolab";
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
    const title = ROUTE_TITLES[route];
    document.title = title;
    const hashPath =
      route === "report"
        ? "/field-report"
        : route === "sriharikota"
        ? "/sriharikota"
        : route === "lineup"
        ? "/honda-lineup"
        : route === "merchandise"
        ? "/merchandise"
        : route === "herolab"
        ? "/hero-lab"
        : "/";
    trackPageView(hashPath, title);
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
    if (nextRoute === "report") {
      window.location.hash = "#/field-report";
      setRoute("report");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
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
    if (nextRoute === "herolab") {
      window.location.hash = "#/hero-lab";
      setRoute("herolab");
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
        {route !== "herolab" && (
          <Navbar
            route={route}
            onNavigate={navigate}
            studioMode={studioMode}
            onToggleStudio={() => setStudioMode((v) => !v)}
          />
        )}

        {route === "journal" && (
          <main id="main-content">
            <ScrubHeroIntro
              onOpenReport={() => navigate("report")}
              onJumpToSection={(sectionId) => {
                document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
              }}
            />
            <ShowroomHero
              studioMode={studioMode}
              onToggleStudio={() => setStudioMode((v) => !v)}
              onOpenReport={() => navigate("report")}
              onOpenDiscovery={(id) => {
                setSelectedDiscoveryId(id);
                document.getElementById("drivelab")?.scrollIntoView({ behavior: "smooth" });
              }}
            />
            <SecondTestDrive
              onOpenDiscovery={(id) => {
                setSelectedDiscoveryId(id);
                document.getElementById("drivelab")?.scrollIntoView({ behavior: "smooth" });
              }}
              onOpenReport={() => navigate("report")}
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

        {route === "report" && (
          <main id="main-content">
            <Suspense fallback={<RouteFallback />}>
              <FieldReportPage
                onNavigateHome={() => navigate("journal", "showroom")}
                onOpenDiscovery={(id) => {
                  setSelectedDiscoveryId(id);
                  navigate("journal", "drivelab");
                }}
                onOpenDiagrams={() => {
                  setSelectedDiscoveryId(null);
                  navigate("journal", "drivelab-diagrams");
                }}
                onOpenTelemetry={() => {
                  setSelectedDiscoveryId(null);
                  navigate("journal", "telemetry");
                }}
                onOpenRoute={() => navigate("journal", "expedition")}
              />
            </Suspense>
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

        {route === "herolab" && (
          <main id="main-content">
            <Suspense fallback={<RouteFallback />}>
              <HeroLabPage
                onOpenReport={() => navigate("report")}
                onOpenSection={(sectionId) => navigate("journal", sectionId)}
                onBackHome={() => navigate("journal", "showroom")}
              />
            </Suspense>
          </main>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
