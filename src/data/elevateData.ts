export interface ShowroomBay {
  id: string;
  bayNumber: string;
  title: string;
  shortTitle: string;
  tag: string;
  stat: string;
  statLabel: string;
  headline: string;
  summary: string;
  proPoints: string[];
  image: string;
  studioAngleLabel: string;
  discoveryId: string;
}

export interface RouteLeg {
  id: string;
  legNumber: string;
  dateRange: string;
  from: string;
  to: string;
  region: string;
  distanceKm: number;
  avgSpeedKmh: number;
  duration: string;
  driveScore: number;
  odometerHint: string;
  avgMileage: string;
  coords: { lat: number; lon: number; mapX: number; mapY: number };
  landmarkTitle: string;
  landmarkBadge: string;
  story: string;
  elevatePro: string;
  photo: string;
  secondaryPhoto?: string;
  video?: string;
  videoLabel?: string;
}

export interface DiscoveryArticle {
  id: string;
  number: string;
  slug: string;
  title: string;
  subtitle: string;
  cardSummary: string;
  readTime: string;
  odometerContext: string;
  insightQuote: string;
  observation: string;
  engineeringExplained: string;
  validationPoints: { num: string; title: string; detail: string }[];
  tryItYourself: string;
  evidenceTags: string[];
  photo: string;
  photoCaption: string;
  isFlagship?: boolean;
}

export interface VideoHighlight {
  id: string;
  title: string;
  location: string;
  timestamp: string;
  src: string;
  poster: string;
  caption: string;
  coords: string;
  tag: string;
}

export interface WalkaroundHotspot {
  id: string;
  x: number;
  y: number;
  title: string;
  metric: string;
  detail: string;
}

export interface StudioAngle {
  id: string;
  label: string;
  image: string;
  caption: string;
  metric: string;
  hotspots: WalkaroundHotspot[];
}

export const OWNERSHIP_PASSPORT = {
  brand: "TheLongOwner",
  vehicle: "Honda Elevate ZX CVT",
  color: "Platinum White Pearl",
  registration: "PB08FH5426",
  ownerSince: "18 January 2024",
  baselineOdo: 22568,
  currentOdo: 25249,
  expeditionDeltaKm: 2681,
  highwayLegsKm: 2563.14,
  ownershipDays: 1051,
  hondaConnect: {
    overall: 98,
    economy: 99,
    safety: 99,
    monthlyTrips: 35,
  },
  contact: {
    emailUserCodes: [116, 104, 101, 108, 111, 110, 103, 111, 119, 110, 101, 114],
    emailDomainCodes: [103, 109, 97, 105, 108, 46, 99, 111, 109],
    instagram: "@cmehandru",
    instagramUrl: "https://instagram.com/cmehandru",
    youtube: "RevvTheMetal",
    youtubeUrl: "https://youtube.com/@RevvTheMetal",
  },
};

export const SHOWROOM_BAYS: ShowroomBay[] = [
  {
    id: "bay-01",
    bayNumber: "01",
    title: "H-Point Ergonomics",
    shortTitle: "H-Point",
    tag: "Cabin Architecture",
    stat: "7h 34m",
    statLabel: "Single overnight stint logged on Leg 08",
    headline: "SUV eye height with natural pedal reach.",
    summary:
      "Over 25,000 km I found the Elevate's seating position blends good forward visibility with a relaxed pedal angle — the difference stood out most on 400+ km stints.",
    proPoints: [
      "Minimal lower-back stiffness noted across 8 consecutive highway legs",
      "Relaxed knee angle worked well on long steady-cruise stints",
      "Tan leatherette bolstering stayed comfortable from 18°C Punjab mornings to 31°C Deccan afternoons",
    ],
    image: "media/photos/elevate-side-blr.jpg",
    studioAngleLabel: "Side Profile",
    discoveryId: "h-point",
  },
  {
    id: "bay-02",
    bayNumber: "02",
    title: "Bonnet Flank Sightlines",
    shortTitle: "Bonnet Flanks",
    tag: "Spatial Confidence",
    stat: "2,681 km",
    statLabel: "Odo delta across Nov 2026 trip & city runs",
    headline: "Two sculpted bonnet lines made width easier to judge.",
    summary:
      "Visible from my seating position at most angles, the raised bonnet flanks helped me gauge left-front clearance on single-lane diversions and tight city bays.",
    proPoints: [
      "Found it easier to judge front width when passing heavy traffic on NH 44",
      "Helpful reference points through Satpura ghat curves and toll lanes",
      "Pairs cleanly with LaneWatch camera in urban parking bays",
    ],
    image: "media/photos/telangana-expressway.jpg",
    studioAngleLabel: "Bonnet Sightline",
    discoveryId: "bonnet-flanks",
  },
  {
    id: "bay-03",
    bayNumber: "03",
    title: "1.5L i-VTEC + Seamless CVT",
    shortTitle: "i-VTEC CVT",
    tag: "Powertrain Efficiency",
    stat: "20.2 km/l",
    statLabel: "Sustained real-world highway MID average",
    headline: "Linear refinement that quietly delivers 20+ km/l.",
    summary:
      "At 78–82 km/h cruise across Madhya Pradesh and Maharashtra, the naturally aspirated 1.5L i-VTEC and CVT settle into whisper-quiet low RPMs with zero dual-clutch jerks.",
    proPoints: [
      "20.1–20.2 km/l sustained across multi-hundred-km highway stints",
      "16.0 km/l honest mixed city + highway average over 4,006 km Trip A",
      "Instant Sport (S) paddle responsiveness for swift highway overtakes",
    ],
    image: "media/photos/cluster-mp-20kmpl.jpg",
    studioAngleLabel: "MID Telemetry",
    discoveryId: "driver-fatigue",
  },
  {
    id: "bay-04",
    bayNumber: "04",
    title: "220 mm Clearance & Chassis",
    shortTitle: "220 mm Stance",
    tag: "Highway Composure",
    stat: "220 mm",
    statLabel: "Segment-leading ground clearance",
    headline: "Composed over broken diversions, bridge joints & ghats.",
    summary:
      "Indian cross-country driving throws unmarked rumble strips, bridge expansion joints, and monsoon-scarred detours at you. The Elevate's 220 mm clearance and supple damping never flinch.",
    proPoints: [
      "Never scraped once even loaded with full luggage across 4 states",
      "Planted high-speed stability on Betwa bridges & Hyderabad ORR",
      "No wallow or harsh crash over abrupt highway undulations",
    ],
    image: "media/photos/elevate-front.jpg",
    studioAngleLabel: "Front Stance",
    discoveryId: "h-point",
  },
  {
    id: "bay-05",
    bayNumber: "05",
    title: "Honda Sensing & Auto LEDs",
    shortTitle: "Honda Sensing",
    tag: "Cognitive Relief",
    stat: "99 / 100",
    statLabel: "Honda Connect Safety Score",
    headline: "Quiet driver-assist that lowers workload at 2:00 AM.",
    summary:
      "From auto-headlights snapping on into shaded ghats to ACC, LKAS, and Lead Car Departure Notification in Bangalore gridlock, the tech serves the driver without nagging.",
    proPoints: [
      "Crisp LED headlamp cutoff during the 7h 34m overnight push to Bengaluru",
      "Auto-headlights eliminate micro-decisions entering tunnels & dusk",
      "Lead-car movement alert rescues distracted bumper-to-bumper moments",
    ],
    image: "media/photos/elevate-arrival-neon.jpg",
    studioAngleLabel: "Night LEDs",
    discoveryId: "auto-headlights",
  },
  {
    id: "bay-06",
    bayNumber: "06",
    title: "458L Boot & Touring Cabin",
    shortTitle: "458L Tourer",
    tag: "Grand Touring Space",
    stat: "458 L",
    statLabel: "Full multi-bag interstate payload",
    headline: "Built for real cross-country relocation, not weekend brochures.",
    summary:
      "Hard-shell suitcases, soft duffels, guitar case, rear AC comfort — the Elevate swallowed an entire Jalandhar-to-Bengaluru move with the parcel tray cleanly shut.",
    proPoints: [
      "Deep, square 458-litre boot fits multiple full-size suitcases cleanly",
      "Generous rear legroom & tan leatherette cabin stays clutter-tolerant",
      "Rear AC vents & generous glasshouse keep long afternoon stretches airy",
    ],
    image: "media/photos/boot-packed.jpg",
    studioAngleLabel: "458L Boot",
    discoveryId: "honda-connect-insights",
  },
];

export const STUDIO_ANGLES: StudioAngle[] = [
  {
    id: "side",
    label: "Side Profile",
    image: "media/photos/elevate-side-blr.jpg",
    caption: "Platinum White Pearl resting in Bengaluru after 2,681 km across India.",
    metric: "220 mm Ground Clearance",
    hotspots: [
      {
        id: "side-flanks",
        x: 16,
        y: 47,
        title: "Sculpted Bonnet Flanks",
        metric: "Zero-Guesswork Width",
        detail: "Flat, squared-off hood profile stays visible from the driver's seat for tight truck passes.",
      },
      {
        id: "side-sensing",
        x: 41.5,
        y: 31,
        title: "Honda Sensing Camera",
        metric: "ACC + LKAS + LCDN",
        detail: "Windshield-mounted monocular camera powering Lane Keep, Auto High-Beam, and Lead-Car Move alerts.",
      },
      {
        id: "side-hpoint",
        x: 52.5,
        y: 51,
        title: "Seating Position (H-Point)",
        metric: "7h 34m Logged Stint",
        detail: "Combines upright SUV visibility with a natural pedal reach — felt well-balanced across 400+ km stints.",
      },
      {
        id: "side-clearance",
        x: 50,
        y: 74,
        title: "Segment-Best Clearance",
        metric: "220 mm Unladen",
        detail: "Cleared loaded interstate highway diversions, bridge joints, and rural bumps without a single scrape.",
      },
      {
        id: "side-alloys",
        x: 77,
        y: 69,
        title: "17-Inch Diamond-Cut Alloys",
        metric: "215/55 R17",
        detail: "Tall 55-profile sidewalls absorb sharp concrete expansion joints across NH 44 effortlessly.",
      },
    ],
  },
  {
    id: "front",
    label: "Front Stance",
    image: "media/photos/elevate-front-studio.jpg",
    caption: "Bold upright grille, twin-LED headlamps, and sculpted bonnet flank lines.",
    metric: "2024 Elevate ZX CVT • Owner Car",
    hotspots: [
      {
        id: "front-leds",
        x: 31,
        y: 50,
        title: "Auto Twin-LED Headlamps",
        metric: "Clean Night Cut-Off",
        detail: "Auto light sensor snaps LEDs on entering shaded ghats and powers 7h+ overnight runs cleanly.",
      },
      {
        id: "front-grille",
        x: 50,
        y: 62,
        title: "Upright Command Grille",
        metric: "1.5L i-VTEC DOHC",
        detail: "Houses the refined 121 PS naturally aspirated engine — whisper-quiet at 80 km/h and eager in Sport mode.",
      },
      {
        id: "front-hood",
        x: 35,
        y: 39,
        title: "Visible Corner Ridges",
        metric: "Driver Sightline Anchors",
        detail: "Twin raised edges frame both front fenders so parking and toll-lane placement feel instinctual.",
      },
    ],
  },
  {
    id: "rear",
    label: "Rear Three-Quarter",
    image: "media/photos/elevate-rear34-studio.jpg",
    caption: "Clean upright tailgate geometry and wrap-around signature LED tail lamps.",
    metric: "1,790 mm Width",
    hotspots: [
      {
        id: "rear-lights",
        x: 60,
        y: 38,
        title: "Signature LED Taillamps",
        metric: "High-Visibility Rear",
        detail: "Distinct wide light bar wraps cleanly into the rear fenders for strong highway night presence.",
      },
      {
        id: "rear-tailgate",
        x: 77,
        y: 53,
        title: "Upright Tailgate & Cladding",
        metric: "1,790 mm Stance",
        detail: "Vertical hatch profile and dual-tone lower bumper framing the 458L cargo compartment inside.",
      },
    ],
  },
  {
    id: "boot",
    label: "458L Boot Load",
    image: "media/photos/boot-packed.jpg",
    caption: "Actual Jalandhar departure load — hard-shell cases + bags under the parcel shelf.",
    metric: "458 Litres Verified",
    hotspots: [
      {
        id: "boot-opening",
        x: 15,
        y: 55,
        title: "Square Tailgate Opening",
        metric: "Wide Low-Lip Aperture",
        detail: "Squared-off hatch mouth and low loading lip swallow wide hard-shell suitcases without awkward angles.",
      },
      {
        id: "boot-floor",
        x: 48,
        y: 69,
        title: "Deep Well Floor",
        metric: "Multiple Full Suitcases",
        detail: "Two large suitcases + duffels + travel bags fit side-by-side without blocking rear glass.",
      },
      {
        id: "boot-shelf",
        x: 52,
        y: 29,
        title: "Parcel Shelf Cleared",
        metric: "100% Rear View Preserved",
        detail: "Even packed for a cross-country move, the solid parcel tray closed cleanly.",
      },
    ],
  },
  {
    id: "cabin",
    label: "Tan Cabin",
    image: "media/photos/elevate-tan-cabin.jpg",
    caption: "Spotless ZX tan leatherette upholstery, center armrest, and generous rear knee room.",
    metric: "2,650 mm Wheelbase",
    hotspots: [
      {
        id: "cabin-tan",
        x: 57,
        y: 67,
        title: "ZX Tan Leatherette Bench",
        metric: "Long-Haul Bolstering",
        detail: "Rich warm-tan cabin tone and contoured rear bench support multi-day interstate travel cleanly.",
      },
      {
        id: "cabin-armrest",
        x: 29,
        y: 47,
        title: "Tan Door Pads & Armrest",
        metric: "2,650 mm Wheelbase",
        detail: "Soft-touch leatherette door trims paired with deep rear floorwell legroom and airy window glazing.",
      },
    ],
  },
  {
    id: "cockpit",
    label: "Cockpit POV",
    image: "media/photos/elevate-cockpit-dash.jpg",
    caption: "Driver command view: 10.25-inch CarPlay nav, tactile wheel & clear sightlines.",
    metric: "10.25\" Display + Honda Sensing",
    hotspots: [
      {
        id: "cockpit-screen",
        x: 32,
        y: 30,
        title: "10.25\" Wireless CarPlay",
        metric: "High-Mount Visibility",
        detail: "Floating HD touchscreen sits cleanly in the natural scan line for Wireless CarPlay maps and media.",
      },
      {
        id: "cockpit-wheel",
        x: 64,
        y: 38,
        title: "Sensing Steering Command",
        metric: "ACC + LKAS Controls",
        detail: "Tactile thumb switches on the leather wheel engage Adaptive Cruise and Lane Keeping at highway speed.",
      },
      {
        id: "cockpit-view",
        x: 63,
        y: 13,
        title: "Airy Greenhouse & A-Pillars",
        metric: "Zero Blind-Spot Squeeze",
        detail: "Slim upright A-pillars and door-mounted ORVMs keep panoramic corner visibility wide open.",
      },
    ],
  },
  {
    id: "night",
    label: "Night Arrival",
    image: "media/photos/elevate-arrival-neon.jpg",
    caption: "02:59 AM arrival under Brigade El Dorado lights after the 406.36 km finale.",
    metric: "99/100 Night Score",
    hotspots: [
      {
        id: "night-paint",
        x: 63,
        y: 88,
        title: "Platinum White Pearl Finish",
        metric: "2,681 km Later",
        detail: "Still gleaming on the sculpted bonnet under neon arrival lights after 7 days of dust, ghats, and expressways.",
      },
    ],
  },
];

export const ROUTE_LEGS: RouteLeg[] = [
  {
    id: "leg-1",
    legNumber: "LEG 01",
    dateRange: "20 Nov 2026 • 09:43 AM – 04:55 PM",
    from: "Jalandhar, PB",
    to: "New Delhi (Vasant Kunj)",
    region: "Punjab & Haryana Plains",
    distanceKm: 392.84,
    avgSpeedKmh: 54.54,
    duration: "7h 12m",
    driveScore: 84,
    odometerHint: "22,568 km start",
    avgMileage: "15.0 → 18.4 km/l",
    coords: { lat: 31.29, lon: 75.56, mapX: 29, mapY: 10 },
    landmarkTitle: "Prestige Honda Pre-Flight & GT Road",
    landmarkBadge: "DEPARTURE • 22,568 KM",
    story:
      "Packed the 458L boot to the brim at dawn, stopped by Prestige Honda Jalandhar for a pre-trip check, and rolled south down NH 44 through crisp 18°C Punjab morning air toward Delhi.",
    elevatePro: "458L boot swallowed all luggage with rear visibility intact.",
    photo: "media/photos/prestige-honda-check.jpg",
    secondaryPhoto: "media/photos/boot-packed.jpg",
    video: "media/videos/yamuna-expressway.mp4",
    videoLabel: "NH 44 North Corridor",
  },
  {
    id: "leg-2",
    legNumber: "LEG 02",
    dateRange: "23 Nov 2026 • 10:55 AM – 07:49 PM",
    from: "Delhi (Munirka)",
    to: "Gwalior, MP",
    region: "Yamuna & Chambal Express",
    distanceKm: 393.81,
    avgSpeedKmh: 44.31,
    duration: "8h 53m",
    driveScore: 94,
    odometerHint: "23,467 km arrival",
    avgMileage: "19.2 km/l",
    coords: { lat: 26.20, lon: 78.17, mapX: 43, mapY: 26 },
    landmarkTitle: "Agra-Gwalior Corridor & Odo 23,467 km",
    landmarkBadge: "94 SCORE • 393.8 KM",
    story:
      "After two days of local NCR errands (scoring 94–100/100 in Honda Connect), the real southbound push began: Delhi traffic melting into sweeping expressway tarmac down to Gwalior by nightfall.",
    elevatePro: "Zero knee fatigue across an almost 9-hour urban-to-highway stint.",
    photo: "media/photos/gantry-gwalior.jpg",
    secondaryPhoto: "media/photos/hc-live-gwalior.png",
    video: "media/videos/yamuna-expressway.mp4",
    videoLabel: "Expressway Cruise POV",
  },
  {
    id: "leg-3",
    legNumber: "LEG 03",
    dateRange: "24 Nov 2026 • 10:52 AM – 04:47 PM",
    from: "Gwalior, MP",
    to: "Sagar Bypass, MP",
    region: "Bundelkhand & Betwa Bridges",
    distanceKm: 311.73,
    avgSpeedKmh: 53.0,
    duration: "5h 52m",
    driveScore: 97,
    odometerHint: "23,613 km mid-stint",
    avgMileage: "20.1 km/l",
    coords: { lat: 23.87, lon: 78.83, mapX: 48, mapY: 38 },
    landmarkTitle: "Bundelkhand Plateau • 20.1 km/l Cruise",
    landmarkBadge: "97 SCORE • 20.1 KM/L",
    story:
      "Cruising steady at 78–82 km/h across river bridges and rolling Vindhya foothills, the Elevate's MID locked onto 20.1 km/l with 502 km of range still showing on the tank.",
    elevatePro: "Bonnet flanks made narrow bridge & truck passes effortless.",
    photo: "media/photos/bonnet-mp-crest.jpg",
    secondaryPhoto: "media/photos/cluster-mp-20kmpl.jpg",
    video: "media/videos/mp-bonnet-horizon.mp4",
    videoLabel: "Bundelkhand Horizon & Bonnet Flanks",
  },
  {
    id: "leg-4",
    legNumber: "LEG 04",
    dateRange: "24 Nov 2026 • 05:13 PM – 07:49 PM",
    from: "Sagar Bypass, MP",
    to: "Narsinghpur, MP",
    region: "Golden Hour Central India",
    distanceKm: 148.33,
    avgSpeedKmh: 57.13,
    duration: "2h 35m",
    driveScore: 98,
    odometerHint: "23,930 km parked",
    avgMileage: "20.3 km/l",
    coords: { lat: 22.94, lon: 79.23, mapX: 52, mapY: 45 },
    landmarkTitle: "MP Sunset & LED Night Throw",
    landmarkBadge: "98 SCORE • 57.1 KM/H AVG",
    story:
      "Fastest average speed leg of the expedition at 57.13 km/h. Captured the golden amber MP sunset over the white bonnet ridges before auto-LEDs took over into Narsinghpur.",
    elevatePro: "Crisp LED beam spread + 20.3 km/l night cluster telemetry.",
    photo: "media/photos/bonnet-golden-hour.jpg",
    secondaryPhoto: "media/photos/cluster-night-20kmpl.jpg",
    video: "media/videos/night-led-cruise.mp4",
    videoLabel: "Night LED Highway Cruise",
  },
  {
    id: "leg-5",
    legNumber: "LEG 05",
    dateRange: "25 Nov 2026 • 10:20 AM – 04:32 PM",
    from: "Narsinghpur, MP",
    to: "Dahegaon (NH 44), MH",
    region: "Satpura & Pench Tiger Corridor",
    distanceKm: 312.85,
    avgSpeedKmh: 50.7,
    duration: "6h 10m",
    driveScore: 98,
    odometerHint: "24,172 km",
    avgMileage: "20.2 km/l",
    coords: { lat: 21.86, lon: 79.52, mapX: 55, mapY: 53 },
    landmarkTitle: "Satpura Rock Cuts & Pench Forest",
    landmarkBadge: "98 SCORE • PENCH GHATS",
    story:
      "Climbing through dramatic basalt rock cuts and the elevated wildlife corridor of Pench toward Seoni and Nagpur, holding 20.2 km/l while passing the iconic 'Bengaluru 1204 km' gantry.",
    elevatePro: "Whisper-quiet CVT through elevated forest corridor & climbs.",
    photo: "media/photos/satpura-rock-cut.jpg",
    secondaryPhoto: "media/photos/gantry-blr-1204.jpg",
    video: "media/videos/pench-green-corridor.mp4",
    videoLabel: "Pench Green Corridor",
  },
  {
    id: "leg-6",
    legNumber: "LEG 06",
    dateRange: "25 Nov 2026 • 05:15 PM – 09:35 PM",
    from: "Dahegaon, MH",
    to: "Nirmal, Telangana",
    region: "Vidarbha to Deccan Gateway",
    distanceKm: 209.46,
    avgSpeedKmh: 48.61,
    duration: "4h 18m",
    driveScore: 99,
    odometerHint: "24,420 km",
    avgMileage: "19.4 km/l",
    coords: { lat: 19.14, lon: 78.34, mapX: 49, mapY: 63 },
    landmarkTitle: "Sport Mode Run & Hinganghat Gantry",
    landmarkBadge: "99 SCORE • NIGHT PUSH",
    story:
      "Tested Sport (S) mode responsiveness across Vidarbha stretches before settling into an effortless 72 km/h night rhythm into Nirmal, earning the first 99/100 Honda Connect score of the trip.",
    elevatePro: "First 99/100 Honda Connect score — smooth braking & pacing.",
    photo: "media/photos/night-led-throw.jpg",
    secondaryPhoto: "media/photos/cluster-sport-mode.jpg",
    video: "media/videos/cockpit-tan-dash.mp4",
    videoLabel: "Cabin & Infotainment View",
  },
  {
    id: "leg-7",
    legNumber: "LEG 07",
    dateRange: "26 Nov 2026 • 10:24 AM – 06:28 PM",
    from: "Nirmal, TS",
    to: "Kurnool / Rayalaseema NH 44",
    region: "Hyderabad ORR & Telangana",
    distanceKm: 387.76,
    avgSpeedKmh: 48.15,
    duration: "8h 03m",
    driveScore: 99,
    odometerHint: "24,575 km",
    avgMileage: "19.8 km/l",
    coords: { lat: 17.58, lon: 78.39, mapX: 48, mapY: 73 },
    landmarkTitle: "Hyderabad Outer Ring Road & Filter Coffee",
    landmarkBadge: "99 SCORE • 387.8 KM",
    story:
      "Left Nirmal with a highway coffee stop, engaged Sport (S) mode across Hyderabad's sweeping 8-lane Outer Ring Road, passed the 'Bengaluru 654 km' marker, and pushed deep into Rayalaseema by dusk.",
    elevatePro: "Planted expressway composure in Sport (S) mode across Hyderabad ORR sweeps.",
    photo: "media/photos/hyderabad-orr.jpg",
    secondaryPhoto: "media/photos/gantry-blr-654.jpg",
    video: "media/videos/hyderabad-orr-sweep.mp4",
    videoLabel: "Hyderabad ORR • Sport Mode Chassis Composure",
  },
  {
    id: "leg-8",
    legNumber: "LEG 08",
    dateRange: "26 Nov 07:28 PM – 27 Nov 03:02 AM",
    from: "Kurnool Corridor, AP",
    to: "Brigade El Dorado, Bengaluru",
    region: "Anantapur to North Bengaluru",
    distanceKm: 406.36,
    avgSpeedKmh: 53.7,
    duration: "7h 34m",
    driveScore: 99,
    odometerHint: "25,249 km final",
    avgMileage: "19.6 km/l",
    coords: { lat: 13.15, lon: 77.68, mapX: 46, mapY: 89 },
    landmarkTitle: "02:59 AM Arrival • Brigade El Dorado",
    landmarkBadge: "99 SCORE • 406.4 KM FINALE",
    story:
      "Longest single stint of the expedition — 406.36 km non-stop through the cool 22°C Deccan night past Kempegowda Airport signs, rolling under the neon archway of Brigade El Dorado at 02:59 AM with a third consecutive 99/100 score.",
    elevatePro: "Stepped out at 3:02 AM remarkably fresh after 7h 34m.",
    photo: "media/photos/elevate-arrival-neon.jpg",
    secondaryPhoto: "media/photos/cluster-arrival-3am.jpg",
    video: "media/videos/bangalore-2am-approach.mp4",
    videoLabel: "2:00 AM Bengaluru Approach",
  },
];

export const DISCOVERIES: DiscoveryArticle[] = [
  {
    id: "h-point",
    number: "001",
    slug: "h-point",
    title: "Why the Honda Elevate Feels Different",
    subtitle:
      "Understanding the H-Point — an engineering decision you feel long before you know its name.",
    cardSummary:
      "Why the Elevate feels natural over 400 km stints despite 220 mm SUV ground clearance.",
    readTime: "2 min read",
    odometerContext: "Validated over 25,249 km",
    insightQuote:
      "The H-Point isn't something you notice after five minutes. It's something your body notices after five hours.",
    observation:
      "After multi-day drives from Jalandhar to Bengaluru and Chennai ECR loops, I kept stepping out fresher than expected. It wasn't overly soft seat foam or artificially light steering — it was how natural the driving triangle felt.",
    engineeringExplained:
      "The H-Point (Hip Point) defines where the driver's hips sit relative to the floor pan, pedals, and steering column. Honda tuned the Elevate's H-Point to deliver clear SUV road command without forcing an upright bus-like knee angle.",
    validationPoints: [
      {
        num: "01",
        title: "Neutral Hip-Knee Geometry",
        detail: "Prevents lower-back compression during 7–8 hour NH 44 highway stretches.",
      },
      {
        num: "02",
        title: "Natural Pedal Alignment",
        detail: "Right ankle rests at an ergonomic angle, reducing cruise-control dependency strain.",
      },
      {
        num: "03",
        title: "Sustained Alertness",
        detail: "Supports the 99/100 Honda Connect score on the final 406 km night push into Bengaluru.",
      },
    ],
    tryItYourself:
      "Spend 30–40 minutes in the Elevate, then drive a rival compact SUV back-to-back. Pay attention to your knees, hips, and ankle tension rather than brochure plastics.",
    evidenceTags: ["Long-distance ownership", "Ergonomics", "Nov 2026 8-leg test"],
    photo: "media/photos/elevate-side-blr.jpg",
    photoCaption: "220 mm clearance paired with sedan-natural H-Point posture.",
  },
  {
    id: "bonnet-flanks",
    number: "002",
    slug: "bonnet-flanks",
    title: "Why I Stopped Guessing My Car's Width",
    subtitle:
      "Two raised lines on the bonnet quietly became my primary reference points during highway passes, mountain roads, and tight parking manoeuvres.",
    cardSummary:
      "Subtle body lines that make judging the vehicle's width surprisingly intuitive.",
    readTime: "2 min read",
    odometerContext: "16,445 km → 25,249 km",
    insightQuote:
      "You don't calculate the width of your car. You feel it — and the bonnet flanks are quietly teaching you where the edges are.",
    observation:
      "I never consciously decided to track the edges of the hood. Yet within weeks — and especially across 2,563 km of mixed four-lane highways, diversions, and single-lane bridges — I stopped second-guessing left-front clearance.",
    engineeringExplained:
      "The Elevate's two raised bonnet flanks stay inside the driver's core forward visual field at almost every seating height. Instead of disappearing downward like aerodynamic crossover noses, they anchor your spatial awareness continuously.",
    validationPoints: [
      {
        num: "01",
        title: "Tight Urban Parking",
        detail: "Cleaner first-try entries into narrow Bengaluru and Delhi apartment bays.",
      },
      {
        num: "02",
        title: "Passing Heavy Trucks",
        detail: "Instant left-edge reference when squeezing past wide haulers on NH 44 diversions.",
      },
      {
        num: "03",
        title: "Ghat & Bridge Curves",
        detail: "Subconscious corner placement through Satpura bends and narrow Betwa crossings.",
      },
    ],
    tryItYourself:
      "Sit in the driver's seat, raise your seating position until both bonnet ridges sit cleanly in your lower peripheral view, and notice how quickly lane centering becomes instinct.",
    evidenceTags: ["Flagship Study", "Spatial Sightlines", "MP & Ghat Roads"],
    photo: "media/photos/telangana-expressway.jpg",
    photoCaption: "Both sculpted Platinum White Pearl bonnet flanks cleanly framing the highway lanes ahead.",
    isFlagship: true,
  },
  {
    id: "auto-headlights",
    number: "003",
    slug: "auto-headlights",
    title: "The Half-Second I Never Have to Spend",
    subtitle:
      "I used to think auto headlights were a mere convenience feature. Shaded ghats and dusk expressways changed my mind.",
    cardSummary:
      "Reducing driver workload without adding unnecessary dashboard complexity.",
    readTime: "1 min read",
    odometerContext: "Verified across MP & Telangana dusk legs",
    insightQuote:
      "The best feature is often the one you stop noticing — because it quietly did its job before you even asked.",
    observation:
      "Entering dense tree canopies near Pench or transitioning from 5:30 PM golden hour into pitch-black rural bypasses, the headlights illuminated before the conscious thought to twist a stalk ever formed.",
    engineeringExplained:
      "Removing repetitive micro-decisions during high-attention driving preserves mental bandwidth for scanning oncoming trucks, unmarked speed breakers, and lane merges.",
    validationPoints: [
      {
        num: "01",
        title: "Zero Stalk Fumbling",
        detail: "Hands stay planted at 9-and-3 during blind bends and sudden dusk drops.",
      },
      {
        num: "02",
        title: "Clean LED Throw",
        detail: "Even, wide illumination across unlit Kurnool–Bengaluru night stretches.",
      },
      {
        num: "03",
        title: "Auto High-Beam Discipline",
        detail: "Complements long highway stints without blinding oncoming traffic.",
      },
    ],
    tryItYourself:
      "Leave the stalk in AUTO for an entire dusk-to-night highway transition and note how seamlessly visibility adapts while your focus stays forward.",
    evidenceTags: ["Cognitive Load", "LED Lighting", "Night Driving"],
    photo: "media/photos/night-led-throw.jpg",
    photoCaption: "72 km/h night cruise at 19.3 km/l with clean LED beam cut-off.",
  },
  {
    id: "vehicle-ahead-has-moved",
    number: "004",
    slug: "vehicle-ahead-has-moved",
    title: "The Alert That Only Shows Up When Needed",
    subtitle:
      "A small Honda Sensing traffic-jam alert that becomes genuinely useful in daily commuting.",
    cardSummary:
      "Why Lead Car Departure Notification only seems to fire during real distraction.",
    readTime: "1 min read",
    odometerContext: "Bengaluru & Delhi urban grids",
    insightQuote:
      "This isn't a feature for the highway. It's a feature for the ten seconds your mind wanders in a traffic jam.",
    observation:
      "Across open highways from Jalandhar to Nirmal, it stays silent. Yet in dense Outer Ring Road or toll-plaza queues, a gentle chime + MID prompt appears the exact moment traffic creeps forward while you glanced at a mirror.",
    engineeringExplained:
      "Honda Sensing's camera tracks the stationary lead car's distance delta; if it moves beyond a threshold and you haven't released the brake within a short window, it delivers a calm nudge.",
    validationPoints: [
      {
        num: "01",
        title: "Zero False Highway Nags",
        detail: "Remains completely invisible during flowing 80 km/h highway travel.",
      },
      {
        num: "02",
        title: "Calm Chime Tone",
        detail: "Non-startling audio cue compared to harsh collision warnings.",
      },
      {
        num: "03",
        title: "Daily Commute Value",
        detail: "Shines in Bengaluru 12 km/h average-speed commuter crawls.",
      },
    ],
    tryItYourself:
      "Pay attention during your next long signal wait — notice how Honda tuned the delay so it never chimes prematurely if you're already releasing the brake.",
    evidenceTags: ["Honda Sensing", "Urban Commute", "ADAS Tuning"],
    photo: "media/photos/cockpit-cruise.jpg",
    photoCaption: "Clean MID alerts paired with uncluttered cockpit ergonomics.",
  },
  {
    id: "driver-fatigue",
    number: "005",
    slug: "driver-fatigue",
    title: "Why 780 km Days Don't Wreck Me",
    subtitle:
      "No single spec-sheet bullet explains it. A quiet stack of small engineering choices does.",
    cardSummary:
      "How H-Point posture, bonnet visibility, and smooth CVT delivery compound to cut fatigue.",
    readTime: "2 min read",
    odometerContext: "2,681 km in 7 days",
    insightQuote:
      "Fatigue isn't caused by one bad decision. It's prevented by a dozen good ones you never notice.",
    observation:
      "On Nov 26 alone, the Elevate covered 794.12 km across two back-to-back legs (387.76 km + 406.36 km), arriving in Bengaluru at 03:02 AM — yet my shoulders and lower back felt remarkably composed.",
    engineeringExplained:
      "Driver fatigue is cumulative: micro-tension from width guesswork, stepped transmission shift shocks, and hunched seating slowly drain stamina. The Elevate's H-Point, bonnet sightlines, and stepless CVT eliminate those drains simultaneously.",
    validationPoints: [
      {
        num: "01",
        title: "Stepless CVT Smoothness",
        detail: "Zero shift-shock jolts over 15+ hours of highway modulation.",
      },
      {
        num: "02",
        title: "Predictable Steering Weight",
        detail: "Tracks dead straight on NH 44 without constant micro-corrections.",
      },
      {
        num: "03",
        title: "99/100 Consistency",
        detail: "Honda Connect telemetry stayed at 99/100 even at 2:30 AM.",
      },
    ],
    tryItYourself:
      "Check your own shoulder tension after 3 hours on a divided highway — good ergonomics feel invisible while bad ones shout.",
    evidenceTags: ["CVT Refinement", "Endurance", "794 km Day"],
    photo: "media/photos/cluster-day-80kmh.jpg",
    photoCaption: "80 km/h effortless cruise, 20.2 km/l average, calm low-RPM composure.",
  },
  {
    id: "honda-connect-insights",
    number: "006",
    slug: "honda-connect-insights",
    title: "What My Trip Scores Actually Told Me",
    subtitle:
      "Honda Connect isn't a scoreboard to boast about. Treated properly, it's an instrument.",
    cardSummary:
      "Using real telematics data across 35+ trips to validate smoothness, economy, and safety.",
    readTime: "1 min read",
    odometerContext: "98 Overall • 99 Economy • 99 Safety",
    insightQuote:
      "When the car grades every harsh brake and corner, you naturally evolve into a smoother, safer, higher-mileage driver.",
    observation:
      "Across the Jalandhar–Bengaluru logs, my Honda Connect app trip score climbed steadily from 84 leaving Punjab, to 94 into Gwalior, 97–98 across MP, and held at 99/100 for the final 1,003 km straight into Bengaluru.",
    engineeringExplained:
      "Honda Connect calculates in-app driving scores from five signals on each journey: braking smoothness, throttle modulation, cornering load, speed discipline, and seatbelt adherence. These are app-generated driving metrics, not independent safety ratings.",
    validationPoints: [
      {
        num: "01",
        title: "99/100 Economy App Score",
        detail: "Smooth throttle pacing yielded 20.1–20.2 km/l across MP & Telangana.",
      },
      {
        num: "02",
        title: "99/100 Safety App Score",
        detail: "Zero harsh braking or sharp-turn flags across 1,003 km from MH to BLR.",
      },
      {
        num: "03",
        title: "Cross-Checked Trip Logs",
        detail: "Cross-checked with 28 Jun 2026 Chittoor run (207.08 km, Score 92) & 2,563.14 km Nov 2026 highway logs.",
      },
    ],
    tryItYourself:
      "Review one completed Honda Connect leg right after a long drive — spot the single harsh-brake moment and notice how anticipation fixes it next stint.",
    evidenceTags: ["Telemetry", "Honda Connect", "Owner Logs"],
    photo: "media/photos/hc-leg-08.png",
    photoCaption:
      "Cropped Honda Connect highway logs totaling 1,316.43 km across Legs 05–08 (98 / 99 / 99 / 99) — status bar & plate header trimmed for clarity.",
  },
];

export const VIDEO_HIGHLIGHTS: VideoHighlight[] = [
  {
    id: "vid-yamuna",
    title: "North Corridor Cruise",
    location: "Delhi – Agra – Gwalior Corridor",
    timestamp: "23 Nov 2026 • 13:22",
    src: "media/videos/yamuna-expressway.mp4",
    poster: "media/photos/gantry-gwalior.jpg",
    caption: "Wide expressway tarmac settling into rhythm south of Delhi.",
    coords: "27.50°N, 76.86°E",
    tag: "Expressway",
  },
  {
    id: "vid-mp-bonnet",
    title: "Bundelkhand Bonnet Horizon",
    location: "Madhya Pradesh NH 44",
    timestamp: "24 Nov 2026 • 13:19",
    src: "media/videos/mp-bonnet-horizon.mp4",
    poster: "media/photos/bonnet-mp-crest.jpg",
    caption: "Watch the sculpted white bonnet flanks frame open MP asphalt.",
    coords: "25.39°N, 78.49°E",
    tag: "Bonnet Flanks",
  },
  {
    id: "vid-betwa",
    title: "River Bridge Crossing",
    location: "Bundelkhand River Span, MP",
    timestamp: "24 Nov 2026 • 14:10",
    src: "media/videos/betwa-bridge.mp4",
    poster: "media/photos/river-bridge-mp.jpg",
    caption: "Window view gliding across sparkling sunlit waters in central India.",
    coords: "25.13°N, 78.46°E",
    tag: "Scenic",
  },
  {
    id: "vid-cluster",
    title: "79 km/h @ 20.3 km/l Live",
    location: "Sagar – Narsinghpur Push",
    timestamp: "24 Nov 2026 • 18:44",
    src: "media/videos/cluster-79kmh.mp4",
    poster: "media/photos/cluster-night-20kmpl.jpg",
    caption: "Real-time MID reading: 79 km/h, 20.3 km/l AVG, 535 km range, 1,700 RPM.",
    coords: "23.19°N, 79.10°E",
    tag: "Telemetry",
  },
  {
    id: "vid-pench",
    title: "Pench Green Corridor",
    location: "Seoni – Pench, MP",
    timestamp: "25 Nov 2026 • 12:54",
    src: "media/videos/pench-green-corridor.mp4",
    poster: "media/photos/satpura-rock-cut.jpg",
    caption: "Lush sound-barriered forest stretch skirting Pench Tiger Reserve.",
    coords: "21.78°N, 79.48°E",
    tag: "Forest Ghats",
  },
  {
    id: "vid-cockpit",
    title: "Inside the Tan Cabin",
    location: "Satpura Highway, MP",
    timestamp: "25 Nov 2026 • 11:54",
    src: "media/videos/cockpit-tan-dash.mp4",
    poster: "media/photos/cockpit-cruise.jpg",
    caption: "Wide cabin view: dual-tone tan leatherette, steering ergonomics & road ahead.",
    coords: "22.38°N, 79.54°E",
    tag: "Interior",
  },
  {
    id: "vid-hyderabad-orr",
    title: "Hyderabad Outer Ring Road",
    location: "Outer Ring Road, Telangana",
    timestamp: "26 Nov 2026 • 14:48",
    src: "media/videos/hyderabad-orr-sweep.mp4",
    poster: "media/photos/hyderabad-orr.jpg",
    caption: "Sweeping 8-lane expressway curves in Sport (S) mode — steady chassis composure and linear steering weight.",
    coords: "17.52°N, 78.39°E",
    tag: "Expressway • Sport Mode",
  },
  {
    id: "vid-blr-arrival",
    title: "02:08 AM Bengaluru Approach",
    location: "Devanahalli – Yelahanka NH 44",
    timestamp: "27 Nov 2026 • 02:08",
    src: "media/videos/bangalore-2am-approach.mp4",
    poster: "media/photos/blr-airport-sign.jpg",
    caption: "Final midnight sprint under Bengaluru airport approach lights after 2,500+ km.",
    coords: "13.46°N, 77.72°E",
    tag: "Finale",
  },
];

export const ECR_HIGHLIGHTS = [
  {
    title: "Mixed City + Highway (4,006 km Trip A)",
    stat: "16.0 km/l",
    detail: "Honest long-term Trip A blended economy verified on the Bengaluru arrival cluster (Odo 25,249 km).",
  },
  {
    title: "Sport Mode & Brisk Highway Pace",
    stat: "19.2 km/l",
    detail: "Real MID reading in S mode during spirited Vidarbha & Hyderabad ORR stretches (Odo 24,241 km).",
  },
  {
    title: "Steady 78–82 km/h Cruise Envelope",
    stat: "20.1–20.2",
    detail: "Repeatable multi-hundred-km NH 44 highway economy across MP & Satpura without hypermiling.",
  },
];
