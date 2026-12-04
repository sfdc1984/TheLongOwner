import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Navbar } from "./components/Navbar";
import { ShowroomHero } from "./components/ShowroomHero";
import { RouteDiorama } from "./components/RouteDiorama";
import { DriveLabSection } from "./components/DriveLabSection";
import { TelemetryTheater } from "./components/TelemetryTheater";
import { VideoCinema } from "./components/VideoCinema";
import { AboutFooter } from "./components/AboutFooter";
import { ScrollTelemetryHUD } from "./components/ScrollTelemetryHUD";

export function App() {
  const [studioMode, setStudioMode] = useState(false);
  const [selectedDiscoveryId, setSelectedDiscoveryId] = useState<string | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#07090d] text-[#eef2f7]">
        <ScrollTelemetryHUD />
        <Navbar
          studioMode={studioMode}
          onToggleStudio={() => setStudioMode((v) => !v)}
        />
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
          <VideoCinema />
          <AboutFooter />
        </main>
      </div>
    </MotionConfig>
  );
}

export default App;
