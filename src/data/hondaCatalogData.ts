export interface MerchColorVariant {
  id: string;
  colorName: string;
  swatchHex: string;
  frontImage: string;
  backImage?: string;
}

export interface MerchItem {
  id: string;
  name: string;
  category: 'T-Shirts' | 'Jackets' | 'Caps' | 'Travel & Gear';
  displayType: 'rail' | 'shelf';
  material: string;
  detailNote: string;
  sizes: string[];
  colors: MerchColorVariant[];
  availability: string;
}

export interface RailGarmentSlot {
  slotId: string;
  itemId: string;
  variantId: string;
  label: string;
  sublabel: string;
  category: 'T-Shirts' | 'Jackets';
  material: string;
  sizes: string[];
  frontImage: string;
  backImage?: string;
  swatchHex: string;
}

export const HONDA_COLLECTION_SOURCE_URL =
  'https://www.hondacarindia.com/shop/honda-collection';

export const HONDA_MERCH_ITEMS: MerchItem[] = [
  {
    id: 'polo-honeycool',
    name: 'Polo T-shirt Honeycool',
    category: 'T-Shirts',
    displayType: 'rail',
    material: '100% Micro Polyester Fabric with Moisture Management',
    detailNote: 'Performance collared polo engineered for humid highway stints and long touring days.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'white',
        colorName: 'White',
        swatchHex: '#f1f2ee',
        frontImage: 'media/merch/polo-honeycool-white-front.png',
        backImage: 'media/merch/polo-honeycool-white-back.png',
      },
      {
        id: 'blue',
        colorName: 'Blue',
        swatchHex: '#2f4564',
        frontImage: 'media/merch/polo-honeycool-blue-front.png',
        backImage: 'media/merch/polo-honeycool-blue-back.png',
      },
      {
        id: 'black',
        colorName: 'Black',
        swatchHex: '#18181b',
        frontImage: 'media/merch/polo-honeycool-black-front.png',
        backImage: 'media/merch/polo-honeycool-black-back.png',
      },
    ],
  },
  {
    id: 'polo-cotton',
    name: 'Polo T-shirt Cotton',
    category: 'T-Shirts',
    displayType: 'rail',
    material: 'Premium Cotton Fabric with high performance Dyes',
    detailNote: 'Structured everyday cotton polo finished with Honda heritage chest stripe and colourfast dye.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'blue',
        colorName: 'Blue',
        swatchHex: '#2f4564',
        frontImage: 'media/merch/polo-cotton-blue-front.png',
        backImage: 'media/merch/polo-cotton-blue-back.png',
      },
      {
        id: 'green',
        colorName: 'Green',
        swatchHex: '#525f3d',
        frontImage: 'media/merch/polo-cotton-green-front.png',
        backImage: 'media/merch/polo-cotton-green-back.png',
      },
      {
        id: 'black',
        colorName: 'Black',
        swatchHex: '#161618',
        frontImage: 'media/merch/polo-cotton-black-front.png',
        backImage: 'media/merch/polo-cotton-black-back.png',
      },
    ],
  },
  {
    id: 'round-honeycool',
    name: 'Round Neck T-shirt Honeycool',
    category: 'T-Shirts',
    displayType: 'rail',
    material: '100% Micro Polyester Fabric with Moisture Management',
    detailNote: 'Featherweight crew neck tee built for quick dry comfort across multi-state expressway drives.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'white',
        colorName: 'White',
        swatchHex: '#f1f2ee',
        frontImage: 'media/merch/round-honeycool-white-front.png',
        backImage: 'media/merch/round-honeycool-white-back.png',
      },
      {
        id: 'blue',
        colorName: 'Blue',
        swatchHex: '#2f4564',
        frontImage: 'media/merch/round-honeycool-blue-front.png',
        backImage: 'media/merch/round-honeycool-blue-back.png',
      },
      {
        id: 'black',
        colorName: 'Black',
        swatchHex: '#18181b',
        frontImage: 'media/merch/round-honeycool-black-front.png',
        backImage: 'media/merch/round-honeycool-black-back.png',
      },
    ],
  },
  {
    id: 'round-cotton',
    name: 'Round Neck T-shirt Cotton',
    category: 'T-Shirts',
    displayType: 'rail',
    material: 'Premium Cotton Fabric with high performance Dyes',
    detailNote: 'Soft-touch breathable cotton crew neck in deep tour-inspired tones.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'black',
        colorName: 'Black',
        swatchHex: '#18181b',
        frontImage: 'media/merch/round-cotton-black-front.png',
        backImage: 'media/merch/round-cotton-black-back.png',
      },
      {
        id: 'green',
        colorName: 'Green',
        swatchHex: '#525f3d',
        frontImage: 'media/merch/round-cotton-green-front.png',
        backImage: 'media/merch/round-cotton-green-back.png',
      },
    ],
  },
  {
    id: 'jacket-fleece',
    name: 'Bonded Fleece Jacket Black',
    category: 'Jackets',
    displayType: 'rail',
    material: '2 Layer Bonded Fleece Fabric which keeps you Warm',
    detailNote: 'Insulated pit-lane silhouette with crimson contrast full zip and sleeve Honda wing emblem.',
    sizes: ['M', 'L', 'XL', 'XXL'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'black',
        colorName: 'Black',
        swatchHex: '#121215',
        frontImage: 'media/merch/jacket-fleece-black-front.png',
        backImage: 'media/merch/jacket-fleece-black-back.png',
      },
    ],
  },
  {
    id: 'jacket-polyester',
    name: 'Polyester Jacket',
    category: 'Jackets',
    displayType: 'rail',
    material: 'A Lightweight all weather jacket',
    detailNote: 'Packable wind-cheating shell crafted for early-morning hill ascents and monsoon highway runs.',
    sizes: ['M', 'L', 'XL', 'XXL'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'blue',
        colorName: 'Blue',
        swatchHex: '#253959',
        frontImage: 'media/merch/jacket-polyester-blue-front.png',
        backImage: 'media/merch/jacket-polyester-blue-back.png',
      },
    ],
  },
  {
    id: 'cap-honda',
    name: 'Honda Signature Cap',
    category: 'Caps',
    displayType: 'shelf',
    material: 'Absorbent and breathable fabric',
    detailNote: 'Structured curved-brim cap displayed on the Virtual Store pegboard wall.',
    sizes: ['Free Size'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'signature',
        colorName: 'Graphite / Crimson',
        swatchHex: '#222429',
        frontImage: 'media/merch/cap-honda.jpg',
      },
    ],
  },
  {
    id: 'keychain-premium',
    name: 'Premium Keychain',
    category: 'Travel & Gear',
    displayType: 'shelf',
    material: 'PU Leather • Metal Ring: Zinc Alloy',
    detailNote: 'Stitched PU leather fob with brushed Zinc Alloy ring designed for Honda smart keys.',
    sizes: ['Standard'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'black',
        colorName: 'Black',
        swatchHex: '#18181b',
        frontImage: 'media/merch/keychain-black.jpg',
      },
      {
        id: 'brown',
        colorName: 'Brown',
        swatchHex: '#734b31',
        frontImage: 'media/merch/keychain-brown.jpg',
      },
    ],
  },
  {
    id: 'neck-pillow',
    name: 'Travel Neck Pillow - Grey with Black',
    category: 'Travel & Gear',
    displayType: 'shelf',
    material: 'Fabric: Lycra • Fill: Memory Foam',
    detailNote: 'Ergonomic contoured headrest support engineered for long-haul passenger comfort.',
    sizes: ['Standard'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'grey-black',
        colorName: 'Grey with Black',
        swatchHex: '#52555a',
        frontImage: 'media/merch/neck-pillow-grey.jpg',
      },
    ],
  },
  {
    id: 'steel-bottle',
    name: 'Stainless Steel Bottle (700 ML)',
    category: 'Travel & Gear',
    displayType: 'shelf',
    material: 'Steel • Capacity: 700 ML',
    detailNote: 'Cupholder-ready matte black flask sized for full-day expressway stints.',
    sizes: ['700 ML'],
    availability: 'Dealership Collection',
    colors: [
      {
        id: 'black',
        colorName: 'Black',
        swatchHex: '#151618',
        frontImage: 'media/merch/bottle-black-front.png',
        backImage: 'media/merch/bottle-black-back.png',
      },
    ],
  },
];

// 10 hanging garments across the Offcut 3D chrome clothing rail
export const RAIL_GARMENT_SLOTS: RailGarmentSlot[] = [
  {
    slotId: 'slot-01',
    itemId: 'polo-honeycool',
    variantId: 'white',
    label: 'Polo Honeycool • White',
    sublabel: '100% Micro Polyester Moisture Management',
    category: 'T-Shirts',
    material: '100% Micro Polyester Fabric with Moisture Management',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/polo-honeycool-white-front.png',
    backImage: 'media/merch/polo-honeycool-white-back.png',
    swatchHex: '#f1f2ee',
  },
  {
    slotId: 'slot-02',
    itemId: 'polo-honeycool',
    variantId: 'blue',
    label: 'Polo Honeycool • Blue',
    sublabel: '100% Micro Polyester Moisture Management',
    category: 'T-Shirts',
    material: '100% Micro Polyester Fabric with Moisture Management',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/polo-honeycool-blue-front.png',
    backImage: 'media/merch/polo-honeycool-blue-back.png',
    swatchHex: '#2f4564',
  },
  {
    slotId: 'slot-03',
    itemId: 'polo-honeycool',
    variantId: 'black',
    label: 'Polo Honeycool • Black',
    sublabel: '100% Micro Polyester Moisture Management',
    category: 'T-Shirts',
    material: '100% Micro Polyester Fabric with Moisture Management',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/polo-honeycool-black-front.png',
    backImage: 'media/merch/polo-honeycool-black-back.png',
    swatchHex: '#18181b',
  },
  {
    slotId: 'slot-04',
    itemId: 'polo-cotton',
    variantId: 'green',
    label: 'Polo Cotton • Green',
    sublabel: 'Premium Cotton High-Performance Dyes',
    category: 'T-Shirts',
    material: 'Premium Cotton Fabric with high performance Dyes',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/polo-cotton-green-front.png',
    backImage: 'media/merch/polo-cotton-green-back.png',
    swatchHex: '#525f3d',
  },
  {
    slotId: 'slot-05',
    itemId: 'polo-cotton',
    variantId: 'blue',
    label: 'Polo Cotton • Blue',
    sublabel: 'Premium Cotton High-Performance Dyes',
    category: 'T-Shirts',
    material: 'Premium Cotton Fabric with high performance Dyes',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/polo-cotton-blue-front.png',
    backImage: 'media/merch/polo-cotton-blue-back.png',
    swatchHex: '#2f4564',
  },
  {
    slotId: 'slot-06',
    itemId: 'round-honeycool',
    variantId: 'white',
    label: 'Round Neck Honeycool • White',
    sublabel: '100% Micro Polyester Moisture Management',
    category: 'T-Shirts',
    material: '100% Micro Polyester Fabric with Moisture Management',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/round-honeycool-white-front.png',
    backImage: 'media/merch/round-honeycool-white-back.png',
    swatchHex: '#f1f2ee',
  },
  {
    slotId: 'slot-07',
    itemId: 'round-honeycool',
    variantId: 'black',
    label: 'Round Neck Honeycool • Black',
    sublabel: '100% Micro Polyester Moisture Management',
    category: 'T-Shirts',
    material: '100% Micro Polyester Fabric with Moisture Management',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/round-honeycool-black-front.png',
    backImage: 'media/merch/round-honeycool-black-back.png',
    swatchHex: '#18181b',
  },
  {
    slotId: 'slot-08',
    itemId: 'jacket-fleece',
    variantId: 'black',
    label: 'Bonded Fleece Jacket • Black',
    sublabel: '2-Layer Bonded Fleece • Pit-Lane Edition',
    category: 'Jackets',
    material: '2 Layer Bonded Fleece Fabric which keeps you Warm',
    sizes: ['M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/jacket-fleece-black-front.png',
    backImage: 'media/merch/jacket-fleece-black-back.png',
    swatchHex: '#121215',
  },
  {
    slotId: 'slot-09',
    itemId: 'jacket-polyester',
    variantId: 'blue',
    label: 'Polyester Jacket • Blue',
    sublabel: 'Lightweight All-Weather Touring Shell',
    category: 'Jackets',
    material: 'A Lightweight all weather jacket',
    sizes: ['M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/jacket-polyester-blue-front.png',
    backImage: 'media/merch/jacket-polyester-blue-back.png',
    swatchHex: '#253959',
  },
  {
    slotId: 'slot-10',
    itemId: 'round-cotton',
    variantId: 'green',
    label: 'Round Neck Cotton • Green',
    sublabel: 'Premium Cotton High-Performance Dyes',
    category: 'T-Shirts',
    material: 'Premium Cotton Fabric with high performance Dyes',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontImage: 'media/merch/round-cotton-green-front.png',
    backImage: 'media/merch/round-cotton-green-back.png',
    swatchHex: '#525f3d',
  },
];

// --- HONDA CARS INDIA 2026 LINEUP & TRANSFORMED ALPHA DATA ---

export interface VehicleColorOption {
  name: string;
  slug?: string;
  hex: string;
  roofHex?: string;
  image?: string;
}

export interface HondaVehicleModel {
  id: string;
  name: string;
  tagline: string;
  bodyType: 'SUV' | 'Sedan';
  fuelTypes: ('Petrol' | 'Hybrid' | 'Electric')[];
  badge?: string;
  startingPrice: string;
  priceSubtext: string;
  image: string;
  officialUrl: string;
  virtualShowroomUrl: string;
  brochureUrl?: string;
  engineSummary: string;
  transmissionSummary: string;
  mileageOrRange: string;
  accentHex: string;
  highlights: string[];
  colors: VehicleColorOption[];
}

export const HONDA_INDIA_LINEUP: HondaVehicleModel[] = [
  {
    id: 'honda-alpha',
    name: 'Honda ALPHA',
    tagline: 'Distinct by Instinct — Honda India’s Pure Electric Flagship',
    bodyType: 'SUV',
    fuelTypes: ['Electric'],
    badge: 'NEW EV FLAGSHIP',
    startingPrice: '₹ 18,99,000*',
    priceSubtext: 'BaaS option from ₹ 10.89 Lakh + ₹3.89/km • Ultra Dual-Tone ₹ 21,29,000',
    image: 'media/lineup/alpha.png',
    officialUrl: 'https://www.hondacarindia.com/honda-alpha',
    virtualShowroomUrl:
      'https://virtualshowroom.hondacarindia.com/honda-alpha/?utm_source=hondacarindia&utm_medium=homepage_vr_section&utm_campaign=explore_virtual_showroom#/car/alpha',
    engineSummary: '51.3 kWh Liquid-Cooled LFP • 121 kW [165 PS] / 196 Nm',
    transmissionSummary: 'Shift-by-Wire Single Speed FWD • 6-Level Paddle Regen',
    mileageOrRange: '502 km (MIDC Part 1 + Part 2)',
    accentHex: '#38bdf8',
    highlights: [
      'IP67 / IPX9K rated Prismatic LFP battery with 90 kW DC fast charge (15–80% in ~32 min)',
      'Single Pedal Drive, Customisable Creep, and Normal / Econ / Sport drive modes',
      'Honda SENSING 9-function ADAS including Traffic Jam Assist & Blind Spot Information',
      '4,359 × 1,810 × 1,585 mm stance with 548 L boot (1,220 L folded) and V2L outlet',
    ],
    colors: [
      {
        name: 'Moonlit White Pearl with Crystal Black Pearl Roof',
        slug: 'moonlit-white-black-roof',
        hex: '#edf0f2',
        roofHex: '#101216',
        image: 'media/alpha360/moonlit-white-black-roof/00.webp',
      },
      {
        name: 'Nordic Forest Pearl',
        slug: 'nordic-forest-pearl',
        hex: '#3a645f',
        image: 'media/alpha360/nordic-forest-pearl/00.webp',
      },
      {
        name: 'Crystal Black Pearl',
        slug: 'crystal-black-pearl',
        hex: '#111317',
        image: 'media/alpha360/crystal-black-pearl/00.webp',
      },
      {
        name: 'Obsidian Blue Pearl',
        slug: 'obsidian-blue-pearl',
        hex: '#28365c',
        image: 'media/alpha360/obsidian-blue-pearl/00.webp',
      },
      {
        name: 'Radiant Red Metallic',
        slug: 'radiant-red-metallic',
        hex: '#b9141d',
        image: 'media/alpha360/radiant-red-metallic/00.webp',
      },
      {
        name: 'Meteoroid Gray Metallic',
        slug: 'meteoroid-gray-metallic',
        hex: '#4e565c',
        image: 'media/alpha360/meteoroid-gray-metallic/00.webp',
      },
      {
        name: 'Lunar Silver Metallic',
        slug: 'lunar-silver-metallic',
        hex: '#a8abae',
        image: 'media/alpha360/lunar-silver-metallic/00.webp',
      },
      {
        name: 'Moonlit White Pearl',
        slug: 'moonlit-white-pearl',
        hex: '#eef0ef',
        image: 'media/alpha360/moonlit-white-pearl/00.webp',
      },
    ],
  },
  {
    id: 'new-elevate',
    name: 'New Elevate',
    tagline: 'All New. All Bold — Long-Owner Proven NH44 Tourer',
    bodyType: 'SUV',
    fuelTypes: ['Petrol'],
    badge: 'SUV • NEW',
    startingPrice: '₹ 11,80,000*',
    priceSubtext: 'Ex-showroom • Also available in ZX+ Black Edition',
    image: 'media/lineup/elevate.png',
    officialUrl: 'https://www.hondacarindia.com/honda-elevate',
    virtualShowroomUrl: 'https://virtualshowroom.hondacarindia.com/honda-elevate/#/car/elevate',
    engineSummary: '1,498 cc 4-Cylinder i-VTEC Petrol',
    transmissionSummary: '6-Speed MT / 7-Step Paddle CVT Automatic',
    mileageOrRange: '16.61 km/l (CVT) • 15.31 km/l (MT)',
    accentHex: '#dc2626',
    highlights: [
      'Proven across our 3,157 km Hyderabad–Delhi NH44 run with up to 20.2 km/l real-world highway returns',
      'Ultra-high 220 mm ground clearance paired with bold mesh grille & tri-bar LED lamps',
      'Honda SENSING suite with Collision Mitigation Braking & Adaptive Cruise Control',
      '10 exterior finishes including 3 Crystal Black Pearl Dual-Tone roof combinations',
    ],
    colors: [
      {
        name: 'Nordic Forest Pearl with Crystal Black Pearl Roof',
        hex: '#3a645f',
        roofHex: '#111111',
        image: 'media/colors/new-elevate/nordic-forest-black-roof.webp',
      },
      {
        name: 'Radiant Red Metallic with Crystal Black Pearl Roof',
        hex: '#d1141c',
        roofHex: '#111111',
        image: 'media/colors/new-elevate/radiant-red-black-roof.webp',
      },
      {
        name: 'Platinum White Pearl with Crystal Black Pearl Roof',
        hex: '#f4f4f2',
        roofHex: '#111111',
        image: 'media/colors/new-elevate/platinum-white-black-roof.webp',
      },
      {
        name: 'Nordic Forest Pearl',
        hex: '#3a645f',
        image: 'media/colors/new-elevate/nordic-forest-pearl.webp',
      },
      {
        name: 'Crystal Black Pearl',
        hex: '#141416',
        image: 'media/colors/new-elevate/crystal-black-pearl.webp',
      },
      {
        name: 'Obsidian Blue Pearl',
        hex: '#29375f',
        image: 'media/colors/new-elevate/obsidian-blue-pearl.webp',
      },
      {
        name: 'Radiant Red Metallic',
        hex: '#b5121a',
        image: 'media/colors/new-elevate/radiant-red-metallic.webp',
      },
      {
        name: 'Meteoroid Gray Metallic',
        hex: '#4b5359',
        image: 'media/colors/new-elevate/meteoroid-gray-metallic.webp',
      },
      {
        name: 'Lunar Silver Metallic',
        hex: '#9fa2a4',
        image: 'media/colors/new-elevate/lunar-silver-metallic.webp',
      },
      {
        name: 'Platinum White Pearl',
        hex: '#f2f2ef',
        image: 'media/colors/new-elevate/platinum-white-pearl.webp',
      },
    ],
  },
  {
    id: 'new-city',
    name: 'New City',
    tagline: 'Pure Sporty Vibe in Motion — Strong Hybrid & i-VTEC Icon',
    bodyType: 'Sedan',
    fuelTypes: ['Petrol', 'Hybrid'],
    badge: 'e:HEV + PETROL',
    startingPrice: '₹ 11,99,900*',
    priceSubtext: 'Ex-showroom • 40 L Fuel Tank • Up to 253 Nm e:HEV Torque',
    image: 'media/lineup/city.png',
    officialUrl: 'https://www.hondacarindia.com/honda-city',
    virtualShowroomUrl: 'https://virtualshowroom.hondacarindia.com/honda-city/#/car/honda-city',
    engineSummary: 'e:HEV Strong Hybrid (253 Nm) / 1.5L i-VTEC Petrol',
    transmissionSummary: 'e-CVT (EV / Hybrid / Engine Drive) / 6MT / CVT',
    mileageOrRange: '27.26 km/l (e:HEV) • 17.77 / 17.97 km/l (Petrol)',
    accentHex: '#e11d48',
    highlights: [
      'Seamless self-charging 3-mode Strong Hybrid switching between EV, Hybrid & Engine Drive',
      '2026 Sporty Facelift: Blade-Eye LED lighting, Matrix-Mesh grille & Z-Edge tail lamps',
      'Honda SENSING with Low-Speed Follow ACC & Lead Car Departure Notification',
    ],
    colors: [
      {
        name: 'Crystal Black Pearl',
        hex: '#111113',
        image: 'media/colors/new-city/crystal-black-pearl.webp',
      },
      {
        name: 'Obsidian Blue Pearl',
        hex: '#28365e',
        image: 'media/colors/new-city/obsidian-blue-pearl.webp',
      },
      {
        name: 'Radiant Red Metallic',
        hex: '#b9121a',
        image: 'media/colors/new-city/radiant-red-metallic.webp',
      },
      {
        name: 'Platinum White Pearl',
        hex: '#f2f2ef',
        image: 'media/colors/new-city/platinum-white-pearl.webp',
      },
      {
        name: 'Meteoroid Gray Metallic',
        hex: '#4f575d',
        image: 'media/colors/new-city/meteoroid-gray-metallic.webp',
      },
      {
        name: 'Lunar Silver Metallic',
        hex: '#a4a6a7',
        image: 'media/colors/new-city/lunar-silver-metallic.webp',
      },
    ],
  },
  {
    id: 'all-new-zrv',
    name: 'All New ZR-V',
    tagline: 'Sports e:HEV Global C-Segment Grand Touring SUV',
    bodyType: 'SUV',
    fuelTypes: ['Hybrid'],
    badge: 'SPORTS e:HEV',
    startingPrice: '₹ 49,99,900*',
    priceSubtext: 'Ex-showroom • CBU Global Flagship',
    image: 'media/lineup/zr-v.png',
    officialUrl: 'https://www.hondacarindia.com/honda-zrv',
    virtualShowroomUrl: 'https://virtualshowroom.hondacarindia.com/honda-zr-v/#/car/zr-v',
    engineSummary: 'Sports e:HEV 2.0L Direct Injection Atkinson-Cycle',
    transmissionSummary: 'e-CVT with Linear Shift Control & Metallic Decel Paddles',
    mileageOrRange: '22.8 km/l (Sports e:HEV)',
    accentHex: '#f59e0b',
    highlights: [
      'Vertical front grille, sequential LED turn signals & R18 diamond-cut alloy wheels',
      'ECON / NORMAL / SPORT selector paired with Direct Accelerator & Linear Shift Control',
      'Full Honda SENSING ADAS suite with low-speed follow & lane keeping assist',
    ],
    colors: [
      {
        name: 'Twilight Mist Black Pearl',
        hex: '#2d2336',
        image: 'media/colors/all-new-zrv/twilight-mist-black-pearl.webp',
      },
      {
        name: 'Platinum White Pearl',
        hex: '#f3f3f0',
        image: 'media/colors/all-new-zrv/platinum-white-pearl.webp',
      },
      {
        name: 'Crystal Black Pearl',
        hex: '#101012',
        image: 'media/colors/all-new-zrv/crystal-black-pearl.webp',
      },
      {
        name: 'Meteoroid Grey Metallic',
        hex: '#4f575d',
        image: 'media/colors/all-new-zrv/meteoroid-grey-metallic.webp',
      },
    ],
  },
  {
    id: 'new-amaze',
    name: 'New Amaze',
    tagline: 'Here to Outclass — ADAS-Equipped Compact Executive Sedan',
    bodyType: 'Sedan',
    fuelTypes: ['Petrol'],
    badge: '5-STAR SAFETY',
    startingPrice: '₹ 7,65,400*',
    priceSubtext: 'Ex-showroom • Chequered Flag Pattern Grille',
    image: 'media/lineup/amaze.png',
    officialUrl: 'https://www.hondacarindia.com/honda-amaze',
    virtualShowroomUrl: 'https://virtualshowroom.hondacarindia.com/honda-amaze/#/car/honda-amaze',
    engineSummary: '1,199 cc i-VTEC Petrol • 66 kW [90 ps] / 110 Nm',
    transmissionSummary: '5-Speed Manual / 7-Step Paddle CVT Automatic',
    mileageOrRange: '19.46 km/l (CVT) • 18.65 km/l (MT)',
    accentHex: '#94a3b8',
    highlights: [
      'Camera-based Honda SENSING ADAS with Adaptive Cruise Control in the compact sedan segment',
      'Signature Chequered Flag Pattern Grille paired with refined dual-tone cockpit',
      'Smooth 1.2L 4-cylinder i-VTEC tuned for effortless urban & weekend cruising',
    ],
    colors: [
      {
        name: 'Lunar Silver Metallic',
        hex: '#a3a6a8',
        image: 'media/colors/new-amaze/lunar-silver-metallic.webp',
      },
      {
        name: 'Obsidian Blue Pearl',
        hex: '#28365e',
        image: 'media/colors/new-amaze/obsidian-blue-pearl.webp',
      },
      {
        name: 'Radiant Red Metallic',
        hex: '#b9121a',
        image: 'media/colors/new-amaze/radiant-red-metallic.webp',
      },
      {
        name: 'Platinum White Pearl',
        hex: '#f3f3f0',
        image: 'media/colors/new-amaze/platinum-white-pearl.webp',
      },
      {
        name: 'Golden Brown Metallic',
        hex: '#6c5845',
        image: 'media/colors/new-amaze/golden-brown-metallic.webp',
      },
      {
        name: 'Meteoroid Grey Metallic',
        hex: '#4e565c',
        image: 'media/colors/new-amaze/meteoroid-grey-metallic.webp',
      },
      {
        name: 'Crystal Black Pearl',
        hex: '#101012',
        image: 'media/colors/new-amaze/crystal-black-pearl.webp',
      },
    ],
  },
  {
    id: 'amaze-2g',
    name: 'Amaze - 2nd Gen',
    tagline: 'Tailored for Magnificence — Value Sedan Favourite',
    bodyType: 'Sedan',
    fuelTypes: ['Petrol'],
    badge: 'CLASSIC VALUE',
    startingPrice: '₹ 6,97,700*',
    priceSubtext: 'Ex-showroom • Backed by 10-Year Anytime Warranty Eligibility',
    image: 'media/lineup/amaze-2g.png',
    officialUrl: 'https://www.hondacarindia.com/honda-amaze-2g',
    virtualShowroomUrl: 'https://virtualshowroom.hondacarindia.com/honda-amaze-2g/#/car/honda-amaze-2g',
    brochureUrl:
      'https://www.hondacarindia.com/web-data/brochures/pdfs/04022025_Amaze%20Spec_Leaflet%20Rev%20copy.pdf',
    engineSummary: '1,198 cc i-VTEC Petrol • 66 kW [90 ps] / 110 Nm',
    transmissionSummary: '5-Speed Manual / CVT Automatic',
    mileageOrRange: '18.6 km/l (MT) • 18.3 km/l (CVT)',
    accentHex: '#71717a',
    highlights: [
      'Low-friction 1.2L i-VTEC engineering built for fleet and family longevity',
      'Eligible for Honda 10-Year Anytime Warranty & genuine chrome/utility kits',
    ],
    colors: [
      {
        name: 'Lunar Silver Metallic',
        hex: '#a3a6a8',
        image: 'media/colors/amaze-2g/lunar-silver-metallic.webp',
      },
      {
        name: 'Radiant Red Metallic',
        hex: '#b9121a',
        image: 'media/colors/amaze-2g/radiant-red-metallic.webp',
      },
      {
        name: 'Platinum White Pearl',
        hex: '#f3f3f0',
        image: 'media/colors/amaze-2g/platinum-white-pearl.webp',
      },
      {
        name: 'Golden Brown Metallic',
        hex: '#6c5845',
        image: 'media/colors/amaze-2g/golden-brown-metallic.webp',
      },
      {
        name: 'Meteoroid Grey Metallic',
        hex: '#4e565c',
        image: 'media/colors/amaze-2g/meteoroid-grey-metallic.webp',
      },
    ],
  },
];

export const ALPHA_PRICING_GRADES = [
  {
    grade: 'Core',
    standardPrice: '₹ 18.99 Lakh',
    standardNum: 18.99,
    baasUpfront: '₹ 10.89 Lakh',
    baasNum: 10.89,
    baasPerKm: '₹ 3.89 / km',
    highlights: [
      '51.3 kWh Liquid-Cooled LFP Blade-Prismatic Pack',
      '121 kW (165 PS) / 196 Nm Motor • 502 km MIDC Range',
      '90 kW CCS2 DC Fast Charge (15–80% in ~32 min)',
      '6-Level Paddle Regen + Single Pedal Drive',
    ],
  },
  {
    grade: 'Pro',
    standardPrice: '₹ 19.99 Lakh',
    standardNum: 19.99,
    baasUpfront: '₹ 11.89 Lakh',
    baasNum: 11.89,
    baasPerKm: '₹ 3.89 / km',
    highlights: [
      'Expanded Next-Gen Honda Connect EV Route Planner',
      'Power Tailgate & Enhanced Comfort Convenience Package',
      '18x7 J Alloy Wheels • 215/55R18 Radial Tubeless',
      'V2L External Power Outlet & Home Charge Management',
    ],
  },
  {
    grade: 'Ultra',
    standardPrice: '₹ 20.99 – 21.29 Lakh',
    standardNum: 21.29,
    baasUpfront: '₹ 12.89 Lakh*',
    baasNum: 12.89,
    baasPerKm: '₹ 3.89 / km',
    highlights: [
      'Moonlit White Pearl w/ Crystal Black Pearl Dual-Tone Roof (₹ 21.29L)',
      'Full 9-Function Honda SENSING ADAS + Multi-Angle Camera',
      'Front Ventilated Seats + Built-In Rear Door Sunshades & Foldable Table',
      'Multi-Finger Gesture Control + Art-Stone Eco-Friendly Cabin Finish',
    ],
  },
];

export const ALPHA_SENSING_SUITE = [
  {
    code: 'TJA',
    name: 'Traffic Jam Assist',
    desc: 'Reduces highway congestion fatigue with steering & speed follow assistance.',
  },
  {
    code: 'BSI',
    name: 'Blind Spot Information System',
    desc: 'Radar alerts inside door mirrors when adjacent lane vehicles occupy blind zones.',
  },
  {
    code: 'CTM',
    name: 'Cross Traffic Monitor',
    desc: 'Detects approaching lateral vehicles while reversing out of tight dealership or mall bays.',
  },
  {
    code: 'CMBS',
    name: 'Collision Mitigation Braking',
    desc: 'Forward camera + radar pre-collision alert and autonomous emergency braking.',
  },
  {
    code: 'ACC',
    name: 'ACC w/ Low Speed Follow',
    desc: 'Maintains safe gap right down to complete stop-and-go city traffic.',
  },
  {
    code: 'LKAS',
    name: 'Lane Keeping Assist System',
    desc: 'Gentle steering torque centering on expressways like NH44 and Hyderabad ORR.',
  },
  {
    code: 'LCDN',
    name: 'Lead Car Departure Notification',
    desc: 'Alerts the driver visually and audibly when traffic ahead begins rolling.',
  },
  {
    code: 'RDMS',
    name: 'Road Departure Mitigation',
    desc: 'Corrective steering and braking intervention near unintentional shoulder drift.',
  },
  {
    code: 'AHB',
    name: 'Auto High-Beam',
    desc: 'Automatically switches high/low beams for oncoming rural highway traffic.',
  },
];

export const ALPHA_TECH_SPEC_TABS = [
  {
    key: 'battery',
    label: 'Battery & Range',
    rows: [
      ['Chemistry / Cell', 'Prismatic Lithium-ion Battery (LFP)'],
      ['Capacity', '51.3 kWh'],
      ['Certified Range', '502 km (MIDC Part 1 + Part 2)'],
      ['Thermal Control', 'Liquid Cooled (Advanced Thermal Management System)'],
      ['Ingress Protection', 'IP67 / IPX9K Rated (Dust-Tight & High-Pressure Jet Resistant)'],
    ],
  },
  {
    key: 'charging',
    label: 'Charging Architecture',
    rows: [
      ['Port Standard', 'CCS2 Combo (AC / DC) w/ Illumination & Status Indicator'],
      ['DC Fast Charge', '90 kW / 250A (15% to 80% in approx. 32 minutes)'],
      ['AC Wall-Box 11 kW', 'Optional 3-Phase 16A (15% to 100% in approx. 5 hours)'],
      ['AC Wall-Box 7.4 kW', 'Optional 1-Phase 32A (15% to 100% in approx. 7 hours)'],
      ['Portable P-EVSE', '3.3 kW 230V / 14.3A Included (approx. 16 hours)'],
    ],
  },
  {
    key: 'motor',
    label: 'Motor & Drive',
    rows: [
      ['Architecture', 'Pure Electric Vehicle, Front-Wheel Drive'],
      ['Motor Type', 'AC Synchronous (3-Phase Permanent Magnet)'],
      ['Peak Output', '121 kW [165 PS]'],
      ['Peak Torque', '196 Nm Instantaneous'],
      ['Drive Modes', 'NORMAL (Default), ECON, SPORT + Single Pedal Drive (Creep ON/OFF)'],
    ],
  },
  {
    key: 'dimensions',
    label: 'Dimensions & Chassis',
    rows: [
      ['Length × Width × Height', '4,359 × 1,810 × 1,585 mm'],
      ['Wheelbase / Track', '2,660 mm Wheelbase • 1,547 / 1,550 mm Track'],
      ['Kerb Weight / GVW', '1,625 kg Kerb • 2,119 kg Max GVW'],
      ['Boot Volume', 'Up to 548 L (Expandable up to 1,220 L seats folded)'],
      ['Suspension / Wheels', 'McPherson Strut + Torsion Beam • 215/55R18 95V Alloys'],
    ],
  },
];
