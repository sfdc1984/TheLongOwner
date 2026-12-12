export type TimeOfDayMood = "evening" | "morning" | "launch" | "afternoon";

export interface SriharikotaChapter {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  mood: TimeOfDayMood;
  timeLabel: string;
  dateLabel: string;
  corridor: string;
  distanceKm: number;
  odometerReading: string;
  avgEfficiency: string;
  highlights: string[];
  story: string;
  proObservation: string;
  heroPhoto: string;
  heroCaption: string;
  video?: {
    src: string;
    poster: string;
    label: string;
    duration: string;
    statsBadge?: string;
  };
  waypoints: {
    label: string;
    time: string;
    detail: string;
    photo: string;
  }[];
}

export interface LaunchSequenceStep {
  id: string;
  tMinus: string;
  title: string;
  system: string;
  status: "pass" | "ignition" | "ascent";
  detail: string;
  photo: string;
}

export interface ReceiptAndToll {
  id: string;
  category: "Toll Plaza" | "Outbound Fuel" | "Return Fuel" | "Navigation Proof";
  title: string;
  location: string;
  timestamp: string;
  amount: string;
  metrics: string[];
  photo: string;
}

export interface MapCorridorNode {
  id: string;
  name: string;
  sublabel: string;
  lat: number;
  lon: number;
  mapX: number; // -6 .. +6 in Three.js world
  mapZ: number; // -4.5 .. +4.5 in Three.js world
  elev: number;
  chapterId: string;
  isBypass?: boolean;
  isLaunchPad?: boolean;
}

export const VIKRAM1_EXPEDITION_META = {
  title: "Mission Vikram-1 • Bengaluru to Sriharikota",
  vehicle: "Honda Elevate ZX CVT • PB08FH5426",
  dates: "July 17 – 18, 2026",
  totalRoundTripKm: 774,
  outboundOdoSnapshot: "017,019 km",
  returnOdoFinal: "017,562 km",
  bestClusterAvg: "20.9 km/l",
  returnTripAvg: "19.3 km/l",
  tollsAndFuelSummary: "1 Toll (Sullurpeta) • 2 Fuel Stops (28.59 L)",
  youtubeChannel: "@revvthemetal",
  youtubeTitle: "#Vikram-1 countdown and launch at Sriharikota",
  youtubeViews: "26,000+ Views",
  youtubeLikes: "600+ Likes",
};

export const CORRIDOR_NODES: MapCorridorNode[] = [
  {
    id: "blr",
    name: "Bengaluru",
    sublabel: "Start 1:48 PM • End 9:44 PM (017,562 km)",
    lat: 13.044,
    lon: 77.923,
    mapX: -5.4,
    mapZ: 2.2,
    elev: 0.72,
    chapterId: "evening-run",
  },
  {
    id: "kolar-ghats",
    name: "Kolar / SH 95 & Ghats",
    sublabel: "4:48 PM • 017,019 km • 20.7 km/l",
    lat: 13.197,
    lon: 78.898,
    mapX: -3.1,
    mapZ: 1.5,
    elev: 0.66,
    chapterId: "evening-run",
  },
  {
    id: "renigunta",
    name: "Renigunta Dusk",
    sublabel: "6:43 PM • HPCL Refuel ₹1,870.44",
    lat: 13.48,
    lon: 79.19,
    mapX: -0.9,
    mapZ: 0.5,
    elev: 0.28,
    chapterId: "evening-run",
  },
  {
    id: "srikalahasti",
    name: "Srikalahasti",
    sublabel: "Night Halt • 7:33 AM Morning Rollout",
    lat: 13.748,
    lon: 79.697,
    mapX: 1.2,
    mapZ: -1.1,
    elev: 0.16,
    chapterId: "morning-coast",
  },
  {
    id: "sullurpeta",
    name: "Naidupeta & Sullurpeta Toll",
    sublabel: "8:20 AM • NH16 Toll • 74 km Route",
    lat: 13.745,
    lon: 79.991,
    mapX: 3.1,
    mapZ: -1.6,
    elev: 0.12,
    chapterId: "morning-coast",
  },
  {
    id: "pulicat",
    name: "Pulicat Causeway",
    sublabel: "8:49 AM • Lagoon Crossing",
    lat: 13.717,
    lon: 80.101,
    mapX: 4.5,
    mapZ: -0.9,
    elev: 0.08,
    chapterId: "morning-coast",
  },
  {
    id: "shar",
    name: "ISRO SDSC SHAR",
    sublabel: "Vikram-1 Launch View Gallery • Liftoff!",
    lat: 13.71,
    lon: 80.171,
    mapX: 5.5,
    mapZ: -0.4,
    elev: 0.1,
    chapterId: "vikram1-launch",
    isLaunchPad: true,
  },
  {
    id: "tirupati-bypass",
    name: "Tirupati Bypass NH 71",
    sublabel: "3:20 PM Afternoon Bypass • Nayara ₹1,503.24",
    lat: 13.742,
    lon: 79.672,
    mapX: -0.1,
    mapZ: 1.9,
    elev: 0.34,
    chapterId: "afternoon-bypass",
    isBypass: true,
  },
];

export const SRIHARIKOTA_CHAPTERS: SriharikotaChapter[] = [
  {
    id: "evening-run",
    number: "01",
    title: "Late Afternoon to Night Highway Run",
    subtitle: "Bengaluru → Kolar → Chittoor → Renigunta → Srikalahasti",
    mood: "evening",
    timeLabel: "01:48 PM – 09:30 PM IST",
    dateLabel: "Day 1 • July 17, 2026",
    corridor: "NH 75 • SH 95 Junction • Chittoor – Tirupati Outer Corridor",
    distanceKm: 315,
    odometerReading: "017,019 → 017,066 km",
    avgEfficiency: "20.7 – 20.9 km/l",
    highlights: [
      "Left East Bengaluru after lunch under overcast July skies",
      "MID settled at 20.7 km/l (72 km/h) passing Kolar & Palamaner ghats",
      "Dusk descended near Renigunta (15.87 L HPCL petrol top-up @ 6:43 PM)",
      "Final late-evening cruise into illuminated Srikalahasti temple town",
    ],
    story:
      "Clearing Bengaluru's eastern exit early afternoon set up a unhurried cruise across Karnataka's undulating Deccan edge into Andhra Pradesh. As storm clouds thickened over the Chittoor ridges, the Elevate CVT held steady between 72 and 76 km/h—returning an effortless 20.9 km/l on the cluster before nightfall framed Srikalahasti's illuminated gopuram.",
    proObservation:
      "Smooth CVT feathering along the descending Palamaner–Chittoor elevation change stretched range from 357 km at 4:48 PM to 20.9 km/l overall average by dusk.",
    heroPhoto: "media/isro/photos/06-dusk-tirupati-hills.jpg",
    heroCaption: "Dusk settling over the Andhra ghats en route to Srikalahasti (IMG_7928)",
    video: {
      src: "media/isro/videos/evening-highway-drive.mp4",
      poster: "media/isro/photos/08-srikalahasti-night-gopuram.jpg",
      label: "Late Evening Divided Highway Run",
      duration: "0:14 Dashcam",
    },
    waypoints: [
      {
        label: "East BLR NH Exit",
        time: "1:48 PM",
        detail: "Clearing the highway gantry out of Bengaluru",
        photo: "media/isro/photos/01-blr-nh-departure.jpg",
      },
      {
        label: "MID @ 017,019 km",
        time: "4:48 PM",
        detail: "72 km/h • Trip B 231.5 km • 20.7 km/l • 32°C",
        photo: "media/isro/photos/05-cluster-outbound-17019.jpg",
      },
      {
        label: "HPCL Renigunta Stop",
        time: "6:43 PM",
        detail: "15.87 L @ ₹117.86/L • ₹1,870.44 Verified Bill",
        photo: "media/isro/photos/10-fuel-hpcl-renigunta.jpg",
      },
      {
        label: "Srikalahasti Night",
        time: "9:12 PM",
        detail: "Temple gopuram lit against the night sky",
        photo: "media/isro/photos/08-srikalahasti-night-gopuram.jpg",
      },
    ],
  },
  {
    id: "morning-coast",
    number: "02",
    title: "Early Morning Coastal Push & Causeway",
    subtitle: "Srikalahasti → Naidupeta → Sullurpeta Toll → Pulicat → SDSC SHAR",
    mood: "morning",
    timeLabel: "07:33 AM – 09:10 AM IST",
    dateLabel: "Day 2 • July 18, 2026",
    corridor: "74 km Morning Run via NH 71 / NH 16 & Pulicat Barrier Island",
    distanceKm: 74,
    odometerReading: "Morning Rollout",
    avgEfficiency: "Calm Coastal Cruise",
    highlights: [
      "7:33 AM departure from Srikalahasti toward Naidupeta & Sullurpeta",
      "Crossed Sullurpeta Toll Plaza alongside early-morning freight on NH 16",
      "Glided across the narrow Pulicat Lake causeway onto Sriharikota island",
      "Rolled through ISRO SDSC SHAR palms directly into Launch View Gallery parking",
    ],
    story:
      "The final 74 km push began in overcast 7:33 AM coastal air. After clearing Naidupeta and queueing briefly through the Sullurpeta Toll Plaza (₹75 toll route), the terrain flattened completely as Pulicat Lake opened on both flanks of the causeway—leading straight under Sriharikota's tall palmyra avenues to the ISRO Visitor Complex.",
    proObservation:
      "Crossing Pulicat in monsoon crosswinds showed how composed the Elevate's straight-line steering remains over exposed causeway tarmac.",
    heroPhoto: "media/isro/photos/15-shar-gate-elevate.jpg",
    heroCaption: "Honda Elevate rolling past the ISRO SDSC SHAR entrance pillars (09:05 AM)",
    video: {
      src: "media/isro/videos/pulicat-lake-approach.mp4",
      poster: "media/isro/photos/14-pulicat-lake-causeway.jpg",
      label: "Pulicat Lake Road to ISRO Launch Gallery",
      duration: "0:14 Dashcam",
    },
    waypoints: [
      {
        label: "Srikalahasti 7:33 AM",
        time: "7:33 AM",
        detail: "Early morning departure beside the Elevate",
        photo: "media/isro/photos/11-srikalahasti-morning-elevate.jpg",
      },
      {
        label: "Sullurpeta Toll Plaza",
        time: "8:21 AM",
        detail: "NH 16 Toll gateway before Sriharikota turnoff",
        photo: "media/isro/photos/13-sullurpeta-toll-plaza.jpg",
      },
      {
        label: "Pulicat Causeway",
        time: "8:49 AM",
        detail: "Lagoon waters flanking the island approach road",
        photo: "media/isro/photos/14-pulicat-lake-causeway.jpg",
      },
      {
        label: "Parked Under SHAR Palms",
        time: "9:10 AM",
        detail: "Elevate parked inside the Launch View Gallery lot",
        photo: "media/isro/photos/17-elevate-isro-palms.jpg",
      },
    ],
  },
  {
    id: "vikram1-launch",
    number: "03",
    title: "Historic Vikram-1 Launch & SDSC SHAR",
    subtitle: "Launch View Gallery • ISRO Leadership • Final Countdown & Liftoff",
    mood: "launch",
    timeLabel: "09:25 AM – 12:22 PM IST",
    dateLabel: "Day 2 • July 18, 2026",
    corridor: "ISRO SDSC SHAR Launch View Gallery, Sriharikota",
    distanceKm: 0,
    odometerReading: "Parked at Launch Site",
    avgEfficiency: "Maiden Orbital Flight",
    highlights: [
      "Posing with full-scale LVM3 / PSLV monuments & spacesuit at SDSC SHAR",
      "Group photograph alongside senior ISRO Sriharikota leadership in the gallery",
      "Watched the live Skyroot Sequencing LED wall count through T-04:59",
      "Captured Vikram-1's roaring ignition & vertical ascent — 26K+ views on @revvthemetal",
    ],
    story:
      "Inside a packed Launch View Gallery draped with 'Historic Maiden Launch of Vikram-1 — Opening Space for All' banners, tension built around the giant Sequencing LED board as each pre-launch check turned green. Moments later, India's first private orbital-class rocket tore above Sriharikota's treeline in a silver trail of exhaust while the amphitheatre erupted.",
    proObservation:
      "Standing in the open stadium tiers for the raw acoustic shockwave—then posting the unedited launch clip on @revvthemetal—connected 26,000+ viewers to Sriharikota.",
    heroPhoto: "media/isro/photos/29-selfie-vikram1-plume.jpg",
    heroCaption: "Moments after Vikram-1 lifted off into the Sriharikota sky — exhaust trail overhead",
    video: {
      src: "media/isro/videos/vikram1-launch-liftoff.mp4",
      poster: "media/isro/photos/28-vikram1-exhaust-plume.jpg",
      label: "Vikram-1 Maiden Countdown & Liftoff (Unedited)",
      duration: "0:46 Launch Clip",
      statsBadge: "@revvthemetal • 26,000+ Views • 600+ Likes",
    },
    waypoints: [
      {
        label: "LVM3 Rocket Lawn",
        time: "9:30 AM",
        detail: "Launcher monuments at SDSC SHAR complex",
        photo: "media/isro/photos/19-isro-rockets-portrait.jpg",
      },
      {
        label: "ISRO Leadership",
        time: "10:24 AM",
        detail: "Inside the gallery lounge with ISRO officials",
        photo: "media/isro/photos/23-with-isro-leadership.jpg",
      },
      {
        label: "T - 04:59 Hold & Sequence",
        time: "11:26 AM",
        detail: "MC Mode to Flight Mode live telemetry screen",
        photo: "media/isro/photos/26-launch-sequence-t0459.jpg",
      },
      {
        label: "Post-Launch Celebration",
        time: "12:17 PM",
        detail: "Cheering with Skyroot & launch guests in front of MCC feed",
        photo: "media/isro/photos/31-postlaunch-team-cheers.jpg",
      },
    ],
  },
  {
    id: "afternoon-bypass",
    number: "04",
    title: "Afternoon Drive Back via Tirupati Bypass",
    subtitle: "Sriharikota → NH 71 Tirupati Bypass → Palamaner → Bengaluru Night Arrival",
    mood: "afternoon",
    timeLabel: "02:38 PM – 09:44 PM IST",
    dateLabel: "Day 2 • July 18, 2026",
    corridor: "NH 16 → NH 71 Tirupati Outer Bypass (Avoiding Town Traffic) → NH 75",
    distanceKm: 385,
    odometerReading: "017,537 → 017,562 km",
    avgEfficiency: "19.1 – 19.3 km/l",
    highlights: [
      "Left coastal Andhra in warm afternoon light back through Naidupeta by 2:38 PM",
      "Took the wide NH 71 Tirupati Bypass skirting around the Tirumala hills",
      "Stopped at Nayara Energy Tirupati (3:35 PM) for 12.72 L top-up (₹1,503.24)",
      "Closed the 774 km round-trip loop in Bengaluru at 9:44 PM (017,562 km • 19.3 km/l)",
    ],
    story:
      "Rather than threading through congested Tirupati city streets on the return leg, swinging onto the open four-lane NH 71 Tirupati Bypass kept triple-digit poise with the Eastern Ghats silhouetted beside the bonnet. By 9:44 PM back in Bengaluru, Trip B read 240.5 km since the Tirupati refuel at a clean 19.3 km/l in 24°C night air.",
    proObservation:
      "Choosing NH 71 around Tirupati preserved rhythm and lowered thermal load through afternoon traffic—letting the Elevate finish 774 km near 20 km/l overall.",
    heroPhoto: "media/isro/photos/34-elevate-tirupati-bypass.jpg",
    heroCaption: "Afternoon stop along NH 71 Tirupati Bypass with Tirumala hills behind the Elevate",
    video: {
      src: "media/isro/videos/tirupati-bypass-afternoon.mp4",
      poster: "media/isro/photos/35-tirupati-hills-bypass-view.jpg",
      label: "Scenic Afternoon Drive — NH 71 Tirupati Bypass",
      duration: "0:14 Dashcam",
    },
    waypoints: [
      {
        label: "NH 71 Bypass Gantry",
        time: "2:39 PM",
        detail: "Overhead directional board bypassing Tirupati town",
        photo: "media/isro/photos/33-nh71-tirupati-bypass-gantry.jpg",
      },
      {
        label: "Tirumala Hills Horizon",
        time: "3:20 PM",
        detail: "Wide NH 71 tarmac framing the Tirupati ridge",
        photo: "media/isro/photos/35-tirupati-hills-bypass-view.jpg",
      },
      {
        label: "Nayara Energy Refuel",
        time: "3:35 PM",
        detail: "12.72 L @ ₹118.18/L • ₹1,503.24 Tirupati Bypass",
        photo: "media/isro/photos/36-fuel-nayara-tirupati.jpg",
      },
      {
        label: "Bengaluru Final Cluster",
        time: "9:44 PM",
        detail: "Odometer 017,562 km • Trip B 240.5 km • 19.3 km/l",
        photo: "media/isro/photos/38-cluster-blr-17562.jpg",
      },
    ],
  },
];

export const LAUNCH_SEQUENCE_STEPS: LaunchSequenceStep[] = [
  {
    id: "seq-1",
    tMinus: "T - 21:07",
    title: "Vehicle & Pad Health Telemetry",
    system: "Launch View Gallery LED Feed",
    status: "pass",
    detail: "Vikram-1 visible upright on the pad surrounded by umbilical mast while final vehicle health telemetry streamed live.",
    photo: "media/isro/photos/25-countdown-pad-led.jpg",
  },
  {
    id: "seq-2",
    tMinus: "T - 04:59",
    title: "MC Mode Change to Flight Mode",
    system: "Skyroot Auto Launch Sequencer (ALS)",
    status: "pass",
    detail: "9 automated checks green (ALS Start, Internal Power, Actuator Null Checks, MC Init) ahead of S1 HMSA & Pyro arming.",
    photo: "media/isro/photos/26-launch-sequence-t0459.jpg",
  },
  {
    id: "seq-3",
    tMinus: "T - 00:00",
    title: "Main Ignition & Liftoff Roar",
    system: "Stage-1 Solid Motor Ignition",
    status: "ignition",
    detail: "Captured live in full landscape across the SDSC SHAR treeline—climbing vertically into the monsoon cloud deck.",
    photo: "media/isro/photos/28-vikram1-exhaust-plume.jpg",
  },
  {
    id: "seq-4",
    tMinus: "T + 06:51",
    title: "Plume Trail & Trajectory Lock",
    system: "Mission Control Live Trajectory",
    status: "ascent",
    detail: "Exhaust contrail etched across Sriharikota while Mission Control tracked orbital velocity curves on the gallery screens.",
    photo: "media/isro/photos/30-mission-control-tplus.jpg",
  },
];

export const RECEIPTS_AND_TOLLS: ReceiptAndToll[] = [
  {
    id: "rec-toll",
    category: "Toll Plaza",
    title: "Sullurpeta Toll Plaza (NH 16)",
    location: "En route Srikalahasti → Pulicat → Sriharikota",
    timestamp: "18 Jul 2026 • 08:21 AM IST",
    amount: "₹75 Route Toll",
    metrics: ["NH 16 Corridor", "74 km Morning Push", "Google Maps Logged"],
    photo: "media/isro/photos/13-sullurpeta-toll-plaza.jpg",
  },
  {
    id: "rec-hpcl",
    category: "Outbound Fuel",
    title: "HPCL Harshini Petro Park",
    location: "Thukivakam Vil., Renigunta (Tirupati Outer)",
    timestamp: "17 Jul 2026 • 18:43 IST",
    amount: "₹1,870.44",
    metrics: ["15.87 L Petrol", "₹117.86 / Litre", "Density 751.4 kg/m³"],
    photo: "media/isro/photos/10-fuel-hpcl-renigunta.jpg",
  },
  {
    id: "rec-nayara",
    category: "Return Fuel",
    title: "Nayara Energy Sri Venkateswara F/Stn",
    location: "Tirupati Bypass (NH 71 Return Leg)",
    timestamp: "18 Jul 2026 • 15:35:15 IST",
    amount: "₹1,503.24",
    metrics: ["12.72 L Petrol", "₹118.18 / Litre", "Reset Trip B (240.5 km)"],
    photo: "media/isro/photos/36-fuel-nayara-tirupati.jpg",
  },
  {
    id: "rec-maps",
    category: "Navigation Proof",
    title: "Srikalahasti → SDSC SHAR Morning Plan",
    location: "Naidupeta vs. Sullurpeta Barrier Approach",
    timestamp: "17–18 Jul 2026",
    amount: "74 km • 1h 32m",
    metrics: ["₹75 Toll Option", "Sullurpeta Gate", "Pulicat Causeway"],
    photo: "media/isro/photos/09-gmaps-srikalahasti-shar.jpg",
  },
];

export const SITE_GALLERY_FRAMES = [
  {
    title: "Launch View Gallery Welcome",
    tag: "Vikram-1 Site",
    src: "media/isro/photos/18-welcome-vikram1-gallery.jpg",
  },
  {
    title: "With ISRO Sriharikota Leadership",
    tag: "VIP Lounge",
    src: "media/isro/photos/23-with-isro-leadership.jpg",
  },
  {
    title: "GSLV / LVM3 & PSLV Monuments",
    tag: "SDSC SHAR",
    src: "media/isro/photos/20-isro-rockets-hand.jpg",
  },
  {
    title: "Historic Maiden Launch Banner",
    tag: "Skyroot",
    src: "media/isro/photos/22-vikram1-maiden-banner.jpg",
  },
  {
    title: "Packed Launch View Tiers",
    tag: "Atmosphere",
    src: "media/isro/photos/27-amphitheatre-packed.jpg",
  },
  {
    title: "Way to Launch Gallery Drive",
    tag: "Elevate HUD",
    src: "media/isro/photos/16-way-to-launch-gallery.jpg",
  },
  {
    title: "Post-Launch Celebration Crew",
    tag: "Liftoff +6m",
    src: "media/isro/photos/31-postlaunch-team-cheers.jpg",
  },
  {
    title: "@revvthemetal YouTube Milestone",
    tag: "26K+ Views",
    src: "media/isro/photos/32-revvthemetal-yt-milestone.jpg",
  },
];
