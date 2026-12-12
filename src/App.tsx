import { useState, useEffect, useCallback } from "react";
import { MotionConfig } from "framer-motion";
import { Navbar, type AppRoute } from "./components/Navbar";
import { ShowroomHero } from "./components/ShowroomHero";
import { RouteDiorama } from "./components/RouteDiorama";
import { DriveLabSection } from "./components/DriveLabSection";
import { TelemetryTheater } from "./components/TelemetryTheater";
import { VideoCinema } from "./components/VideoCinema";
import { AboutFooter } from "./components/AboutFooter";
import { ScrollTelemetryHUD } from "./components/ScrollTelemetryHUD";
import { MerchandisePage } from "./pages/MerchandisePage";
import { LineupPage } from "./pages/LineupPage";
import { SriharikotaTripPage } from "./pages/SriharikotaTripPage";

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

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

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
      setTimeout(() => {
        if (sectionId) {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 60);
    } else if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [route]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#07090d] text-[#eef2f7]">
        {route === "journal" && <ScrollTelemetryHUD />}
        <Navbar
          route={route}
          onNavigate={navigate}
          studioMode={studioMode}
          onToggleStudio={() => setStudioMode((v) => !v)}
        />

        {route === "journal" && (
          <main>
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
          <main>
            <SriharikotaTripPage onNavigateHome={() => navigate("journal", "showroom")} />
          </main>
        )}

        {route === "lineup" && (
          <main>
            <LineupPage
              onNavigateHome={() => navigate("journal", "showroom")}
              onJumpToElevateJournal={() => navigate("journal", "drivelab")}
            />
          </main>
        )}

        {route === "merchandise" && (
          <main>
            <MerchandisePage onNavigateHome={() => navigate("journal", "showroom")} />
          </main>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
