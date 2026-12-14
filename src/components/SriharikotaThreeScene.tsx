import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, Minus, RotateCcw, Eye, EyeOff } from "lucide-react";
import {
  CORRIDOR_NODES,
  type MapCorridorNode,
  type TimeOfDayMood,
} from "../data/isroTripData";

interface SriharikotaThreeSceneProps {
  activeChapterId: string;
  mood: TimeOfDayMood;
  is3D: boolean;
  overviewMode: boolean;
  onSelectChapter: (chapterId: string) => void;
}

/** True geographic projection centered on Peninsular India (North = -Z, East = +X) */
export function latLonToWorld(lat: number, lon: number): [number, number] {
  const x = (lon - 78.2) * 1.28;
  const z = -(lat - 13.0) * 1.28;
  return [x, z];
}

// Unmistakable Peninsular India polygon [lat, lon] (Konkan/Mumbai -> Goa -> Kerala -> Kanyakumari -> Coromandel/Chennai -> Sriharikota -> Vizag)
const INDIA_PENINSULA_COAST: [number, number][] = [
  [19.5, 72.7], // Mumbai / North Konkan
  [17.6, 73.1], // Ratnagiri
  [15.4, 73.75], // Goa
  [14.8, 74.12], // Karwar
  [12.9, 74.82], // Mangaluru
  [11.2, 75.78], // Kozhikode
  [9.95, 76.24], // Kochi
  [8.48, 76.95], // Thiruvananthapuram
  [8.08, 77.55], // Kanyakumari (Southern Tip of India)
  [8.8, 78.16], // Thoothukudi
  [9.29, 79.31], // Rameswaram
  [10.29, 79.86], // Point Calimere
  [11.94, 79.84], // Puducherry
  [13.08, 80.28], // Chennai
  [13.55, 80.2], // Pulicat south spit
  [13.73, 80.26], // Sriharikota / SDSC SHAR East Coast
  [14.45, 80.18], // Nellore coast
  [15.75, 80.35], // Ongole / Nizampatnam
  [16.3, 81.25], // Krishna Delta
  [17.7, 83.3], // Visakhapatnam
  [19.5, 84.8], // Odisha border
  [19.5, 72.7], // Northern closure across central Deccan
];

const COAST_POLY_XZ: [number, number][] = INDIA_PENINSULA_COAST.map(([lat, lon]) =>
  latLonToWorld(lat, lon)
);

function pointInCoast(px: number, pz: number): boolean {
  let inside = false;
  for (let i = 0, j = COAST_POLY_XZ.length - 1; i < COAST_POLY_XZ.length; j = i++) {
    const [xi, zi] = COAST_POLY_XZ[i];
    const [xj, zj] = COAST_POLY_XZ[j];
    const intersect =
      zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function minDistToCoastEdge(px: number, pz: number): number {
  let minD = 99;
  for (let i = 0; i < COAST_POLY_XZ.length - 2; i++) {
    const [ax, az] = COAST_POLY_XZ[i];
    const [bx, bz] = COAST_POLY_XZ[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const len2 = dx * dx + dz * dz;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
    const d = Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
    if (d < minD) minD = d;
  }
  return minD;
}

function terrainHeight(x: number, z: number): number {
  if (!pointInCoast(x, z)) return -0.45; // Submerged continental shelf under Bay of Bengal / Arabian Sea

  const edgeDist = minDistToCoastEdge(x, z);
  const shelfDrop = Math.min(1, edgeDist / 0.45);

  // Western Ghats ridge along west coast (Mumbai -> Kerala)
  const wgCenterX = -4.5 + (z + 4.0) * 0.42;
  const westernGhats =
    Math.exp(-Math.pow(x - wgCenterX, 2) / 0.9) *
    (0.75 + 0.25 * Math.sin(z * 1.2) + 0.15 * Math.cos(x * 1.8));

  // Deccan Plateau & Mysore highlands (Bengaluru -> North)
  const deccan =
    Math.exp(-((x + 0.8) ** 2 / 8.5 + (z + 0.8) ** 2 / 9.5)) *
    (0.38 + 0.08 * Math.sin(x * 0.8 + z * 0.7));

  // Eastern Ghats & Tirumala range just north of NH 71 bypass
  const tirumala =
    Math.exp(-((x - 1.25) ** 2 / 0.55 + (z + 0.92) ** 2 / 0.35)) * 0.52;
  const chittoor =
    Math.exp(-((x - 0.35) ** 2 / 0.7 + (z + 0.3) ** 2 / 0.5)) * 0.34;

  // Pulicat coastal depression on eastern edge
  const pulicat =
    Math.exp(-((x - 2.45) ** 2 / 0.09 + (z + 0.88) ** 2 / 0.18));

  return Math.max(0.06, (0.18 + westernGhats + deccan + tirumala + chittoor) * shelfDrop - pulicat * 0.12);
}

// Geographic lat/lon for every stop so roads follow real Southern India geometry
const NODE_GEO: Record<string, { lat: number; lon: number; staggerY?: number }> = {
  blr: { lat: 12.98, lon: 77.62 },
  "kolar-ghats": { lat: 13.15, lon: 78.48 },
  renigunta: { lat: 13.62, lon: 79.38 },
  srikalahasti: { lat: 13.76, lon: 79.68 },
  sullurpeta: { lat: 13.78, lon: 79.96, staggerY: 16 },
  pulicat: { lat: 13.66, lon: 80.13, staggerY: 18 },
  shar: { lat: 13.73, lon: 80.26 },
  "tirupati-bypass": { lat: 13.42, lon: 79.3 },
};

function getNodeWorld(nodeId: string): THREE.Vector3 {
  const g = NODE_GEO[nodeId] ?? { lat: 13.5, lon: 79.5 };
  const [x, z] = latLonToWorld(g.lat, g.lon);
  const y = Math.max(0.16, terrainHeight(x, z)) + 0.12;
  return new THREE.Vector3(x, y, z);
}

// Mood palette matching NH44ThreeScene warm earthly Expedia Route 66 diorama look
const MOOD_LIGHTING: Record<
  TimeOfDayMood,
  { sky: number; sun: number; sunInt: number; ambInt: number; water: number; beam: number }
> = {
  evening: { sky: 0x1b2320, sun: 0xffcf99, sunInt: 1.55, ambInt: 0.88, water: 0x175e80, beam: 0.56 },
  morning: { sky: 0x18251e, sun: 0xfff3d1, sunInt: 1.95, ambInt: 1.02, water: 0x1978a0, beam: 0.05 },
  launch: { sky: 0x1a2621, sun: 0xfff6dc, sunInt: 2.05, ambInt: 1.05, water: 0x1685ad, beam: 0.04 },
  afternoon: { sky: 0x20221c, sun: 0xffe4a0, sunInt: 1.92, ambInt: 0.96, water: 0x187096, beam: 0.04 },
};

interface ProjectedPin {
  node: MapCorridorNode;
  el: HTMLButtonElement | null;
}

export function SriharikotaThreeScene({
  activeChapterId,
  mood,
  is3D,
  overviewMode,
  onSelectChapter,
}: SriharikotaThreeSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const pinsRef = useRef<ProjectedPin[]>(CORRIDOR_NODES.map((node) => ({ node, el: null })));
  const tirupatiRef = useRef<HTMLDivElement | null>(null);
  const chennaiRef = useRef<HTMLDivElement | null>(null);
  const kanyaRef = useRef<HTMLDivElement | null>(null);
  const goaRef = useRef<HTMLDivElement | null>(null);
  const bayRef = useRef<HTMLDivElement | null>(null);

  const zoomDeltaRef = useRef(0);
  const resetReqRef = useRef(false);
  const [showAllLabels, setShowAllLabels] = useState(false);

  const stateRef = useRef({ activeChapterId, mood, is3D, overviewMode });
  stateRef.current = { activeChapterId, mood, is3D, overviewMode };
  const callbackRef = useRef(onSelectChapter);
  callbackRef.current = onSelectChapter;

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const width = host.clientWidth || 720;
    const height = host.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(MOOD_LIGHTING[stateRef.current.mood].sky);
    scene.fog = new THREE.FogExp2(MOOD_LIGHTING[stateRef.current.mood].sky, 0.015);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(1.2, 6.2, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    // Expedia Route 66 Warm Sun + Hemisphere Sky Light
    const ambient = new THREE.HemisphereLight(0xfde68a, 0x1e293b, 0.98);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xfff1c9, 1.9);
    dirLight.position.set(8, 16, 7);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.left = -10;
    dirLight.shadow.camera.right = 10;
    dirLight.shadow.camera.top = 10;
    dirLight.shadow.camera.bottom = -10;
    scene.add(dirLight);

    // 1. Extruded Low-Poly Indian Peninsula Landmass (flatShading like NH44ThreeScene!)
    const tGeo = new THREE.PlaneGeometry(20, 22, 120, 130);
    tGeo.rotateX(-Math.PI / 2);
    const pos = tGeo.attributes.position;
    const colors: number[] = [];

    const cPlains = new THREE.Color(0x526944); // Rich green agricultural plains
    const cForest = new THREE.Color(0x2f5436); // Dense forest / Eastern & Western Ghats
    const cHill = new THREE.Color(0x8c6d49);   // Deccan ridges / Tirumala hills
    const cDeccan = new THREE.Color(0x695e42); // Karnataka plateau
    const cCoast = new THREE.Color(0xcab47f);  // Golden coastal beaches
    const cSeabed = new THREE.Color(0x0d4262); // Deep continental shelf

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const vy = terrainHeight(vx, vz);
      pos.setY(i, vy);

      let col = cPlains.clone();
      if (vy < 0) {
        col = cSeabed.clone();
      } else {
        const edge = minDistToCoastEdge(vx, vz);
        if (edge < 0.24) {
          col.lerp(cCoast, 0.6);
        } else if (vy > 0.56) {
          col.lerp(cHill, 0.86);
        } else if (vy > 0.34 && vx < 1.0) {
          col.lerp(cDeccan, 0.72);
        } else if (vx > 0.5 && vx < 2.2) {
          col.lerp(cForest, 0.65);
        }
      }
      colors.push(col.r, col.g, col.b);
    }
    tGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    tGeo.computeVertexNormals();

    const terrain = new THREE.Mesh(
      tGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.04,
        flatShading: true,
      })
    );
    terrain.receiveShadow = true;
    scene.add(terrain);

    // 2. Signature Amber India Coastline Loop + State Borders
    const coastVecs = COAST_POLY_XZ.slice(0, -1).map(([ix, iz]) => {
      const y = Math.max(0.08, terrainHeight(ix, iz)) + 0.08;
      return new THREE.Vector3(ix, y, iz);
    });
    scene.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(coastVecs),
        new THREE.LineBasicMaterial({ color: 0xffd100, transparent: true, opacity: 0.9 })
      )
    );

    // Karnataka / Andhra / Tamil Nadu interior border lines
    const kaApBorder = [
      latLonToWorld(15.2, 76.8),
      latLonToWorld(14.1, 77.9),
      latLonToWorld(13.15, 78.48),
      latLonToWorld(12.6, 78.3),
    ].map(([bx, bz]) => new THREE.Vector3(bx, terrainHeight(bx, bz) + 0.06, bz));
    scene.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(kaApBorder),
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 })
      )
    );

    // 3. Sparkling Sapphire Ocean (Arabian Sea + Bay of Bengal) & Survey Grid
    const waterGeo = new THREE.PlaneGeometry(32, 32);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: MOOD_LIGHTING[stateRef.current.mood].water,
      roughness: 0.24,
      metalness: 0.35,
      transparent: true,
      opacity: 0.9,
    });
    const ocean = new THREE.Mesh(waterGeo, waterMat);
    ocean.position.y = 0.025;
    ocean.receiveShadow = true;
    scene.add(ocean);

    const grid = new THREE.GridHelper(22, 26, 0xe4b04a, 0xe4b04a);
    grid.position.y = 0.032;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.1;
    scene.add(grid);

    // Coastal Pulicat Lagoon shallow turquoise patch & Krishna/Palar River ribbons
    const [pulX, pulZ] = latLonToWorld(13.68, 80.17);
    const pulLagoon = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 20),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.55 })
    );
    pulLagoon.rotation.x = -Math.PI / 2;
    pulLagoon.scale.set(0.85, 1.5, 1);
    pulLagoon.position.set(pulX, 0.045, pulZ);
    scene.add(pulLagoon);

    // Stylized rivers across South India for instant terrain scale
    const riverMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.3 });
    const kaveri = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 0.14), riverMat);
    const [kavX, kavZ] = latLonToWorld(11.3, 77.9);
    kaveri.position.set(kavX, 0.18, kavZ);
    kaveri.rotation.y = -0.22;
    scene.add(kaveri);

    // Miniature low-poly Pine/Palm trees along Western Ghats, Palamaner & Sriharikota Island
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7a44, flatShading: true });
    [
      [13.32, 78.75],
      [13.48, 78.95],
      [13.68, 79.3],
      [13.76, 79.52],
      [13.7, 80.24],
      [13.79, 80.27],
      [11.8, 75.9],
      [11.3, 76.4],
      [10.4, 76.9],
      [14.2, 74.9],
    ].forEach(([lat, lon]) => {
      const [tx, tz] = latLonToWorld(lat, lon);
      const ty = terrainHeight(tx, tz);
      if (ty < 0.05) return;
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.15, 5), trunkMat);
      trunk.position.y = 0.075;
      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.25, 6), leafMat);
      cone1.position.y = 0.22;
      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 6), leafMat);
      cone2.position.y = 0.35;
      cone1.castShadow = true;
      cone2.castShadow = true;
      tree.add(trunk, cone1, cone2);
      tree.position.set(tx, ty, tz);
      scene.add(tree);
    });

    // 4. Unified Continuous Highway Network (Golden Outbound Curve + Teal Return NH 71 Bypass Curve)
    const outboundPts = ["blr", "kolar-ghats", "renigunta", "srikalahasti", "sullurpeta", "pulicat", "shar"].map(
      (id) => getNodeWorld(id)
    );
    const outCurve = new THREE.CatmullRomCurve3(outboundPts);
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(outCurve, 120, 0.055, 8, false),
        new THREE.MeshStandardMaterial({
          color: 0xffd100,
          emissive: 0xd97706,
          emissiveIntensity: 0.45,
          roughness: 0.34,
        })
      )
    );

    const returnPts = ["shar", "pulicat", "sullurpeta", "srikalahasti", "tirupati-bypass", "blr"].map(
      (id) => getNodeWorld(id)
    );
    const retCurve = new THREE.CatmullRomCurve3(returnPts);
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(retCurve, 120, 0.044, 8, false),
        new THREE.MeshStandardMaterial({
          color: 0x2dd4bf,
          emissive: 0x0f766e,
          emissiveIntensity: 0.52,
          roughness: 0.34,
        })
      )
    );

    // Unified continuous route path for the SUV (smoothly progresses BLR -> SHAR -> NH71 Bypass -> BLR!)
    const fullLoopCurve = new THREE.CatmullRomCurve3([
      getNodeWorld("blr"),
      getNodeWorld("kolar-ghats"),
      getNodeWorld("renigunta"),
      getNodeWorld("srikalahasti"),
      getNodeWorld("sullurpeta"),
      getNodeWorld("pulicat"),
      getNodeWorld("shar"),
      getNodeWorld("pulicat"),
      getNodeWorld("sullurpeta"),
      getNodeWorld("srikalahasti"),
      getNodeWorld("tirupati-bypass"),
      getNodeWorld("blr"),
    ]);

    // Miniature Green Indian Highway Gantries straddling roads (Expedia Route 66 touch)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.4 });
    const gantryBoardMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      emissive: 0x052e16,
      emissiveIntensity: 0.25,
      roughness: 0.5,
    });
    const addGantry = (c: THREE.CatmullRomCurve3, u: number) => {
      const gp = c.getPointAt(u);
      const ga = c.getPointAt(Math.min(0.999, u + 0.02));
      const g = new THREE.Group();
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.36, 6), pillarMat);
      pL.position.set(-0.22, 0.18, 0);
      const pR = pL.clone();
      pR.position.x = 0.22;
      const brd = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.025), gantryBoardMat);
      brd.position.set(0, 0.32, 0);
      brd.castShadow = true;
      g.add(pL, pR, brd);
      g.position.copy(gp);
      g.lookAt(ga);
      scene.add(g);
    };
    addGantry(outCurve, 0.22);
    addGantry(outCurve, 0.65);
    addGantry(retCurve, 0.72);

    // 5. Beacon Pins + Geographic Anchor Coordinates
    const nodePositions = new Map<string, THREE.Vector3>();
    const interactables: THREE.Mesh[] = [];
    const beacons: THREE.Mesh[] = [];
    const beaconGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.08, 16);

    CORRIDOR_NODES.forEach((node) => {
      const wPos = getNodeWorld(node.id);
      nodePositions.set(node.id, wPos);
      const hex = node.isLaunchPad ? 0xf97316 : node.isBypass ? 0x2dd4bf : 0xe4b04a;
      const b = new THREE.Mesh(
        beaconGeo,
        new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.48 })
      );
      b.position.copy(wPos);
      b.castShadow = true;
      b.userData = { chapterId: node.chapterId };
      scene.add(b);
      interactables.push(b);
      beacons.push(b);
    });

    // Geographic context anchors (offset cleanly so labels never pile over the highway curve)
    const [tTownX, tTownZ] = latLonToWorld(13.98, 79.08);
    const tTownPos = new THREE.Vector3(tTownX, terrainHeight(tTownX, tTownZ) + 0.14, tTownZ);
    const tPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.07, 0.12, 10),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.45 })
    );
    tPin.position.copy(tTownPos);
    scene.add(tPin);

    // Animated directional pulse beads flowing continuously along Outbound & NH 71 Bypass tubes
    const outPulses = [0, 0.33, 0.66].map(() => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
      );
      scene.add(m);
      return m;
    });
    const retPulses = [0.15, 0.65].map(() => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0x99f6e4 })
      );
      scene.add(m);
      return m;
    });

    const [chnX, chnZ] = latLonToWorld(13.08, 80.27);
    const chennaiPos = new THREE.Vector3(chnX, terrainHeight(chnX, chnZ) + 0.1, chnZ);
    const [kkX, kkZ] = latLonToWorld(8.08, 77.55);
    const kanyaPos = new THREE.Vector3(kkX, 0.2, kkZ);
    const [goaX, goaZ] = latLonToWorld(15.4, 73.8);
    const goaPos = new THREE.Vector3(goaX, 0.25, goaZ);
    const [bayX, bayZ] = latLonToWorld(11.6, 81.8);
    const bayPos = new THREE.Vector3(bayX, 0.1, bayZ);

    // 6. SDSC SHAR Launch Pad + Vikram-1 Rocket Arc over Bay of Bengal
    const sharPos = getNodeWorld("shar");
    const launchGroup = new THREE.Group();
    launchGroup.position.copy(sharPos);
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.48, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.55, roughness: 0.35 })
    );
    tower.position.set(-0.1, 0.24, 0);
    tower.castShadow = true;
    launchGroup.add(tower);

    const trajCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.1, 0),
      new THREE.Vector3(0.3, 0.85, -0.06),
      new THREE.Vector3(1.0, 1.55, -0.18),
      new THREE.Vector3(1.9, 1.8, -0.28),
    ]);
    const trajMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.78 });
    launchGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trajCurve, 44, 0.016, 8, false), trajMat));

    const rocketGroup = new THREE.Group();
    const rBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 0.34, 14),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 })
    );
    rBody.position.y = 0.17;
    const rNose = new THREE.Mesh(
      new THREE.ConeGeometry(0.03, 0.11, 14),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    rNose.position.y = 0.39;
    const rFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.3, 10),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.94 })
    );
    rFlame.rotation.x = Math.PI;
    rFlame.position.y = -0.14;
    rocketGroup.add(rBody, rNose, rFlame);
    launchGroup.add(rocketGroup);
    scene.add(launchGroup);

    // 7. Platinum White Pearl Honda Elevate SUV (matches NH44ThreeScene SUV craft!)
    const carGroup = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.2 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.6 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.52), whiteMat);
    chassis.position.y = 0.12;
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.28), glassMat);
    cabin.position.set(0, 0.225, -0.03);
    cabin.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.025, 0.26), whiteMat);
    roof.position.set(0, 0.285, -0.03);

    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.02), hlMat);
    hlL.position.set(-0.08, 0.13, 0.26);
    const hlR = hlL.clone();
    hlR.position.x = 0.08;

    const beamGeo = new THREE.ConeGeometry(0.18, 0.9, 12, 1, true);
    beamGeo.translate(0, -0.45, 0);
    beamGeo.rotateX(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beamL = new THREE.Mesh(beamGeo, beamMat);
    beamL.position.set(-0.08, 0.12, 0.27);
    const beamR = beamL.clone();
    beamR.position.x = 0.08;

    const wheelGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.044, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    [
      [-0.13, 0.16],
      [0.13, 0.16],
      [-0.13, -0.16],
      [0.13, -0.16],
    ].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.058, wz);
      carGroup.add(w);
    });
    carGroup.add(chassis, cabin, roof, hlL, hlR, beamL, beamR);
    scene.add(carGroup);

    // Drag / Orbit / Beacon click
    let dragOffX = 0;
    let dragOffY = 0;
    let zoomScale = 1;
    let isDragging = false;
    let moved = false;
    let prevPos = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      moved = false;
      prevPos = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (!isDragging) return;
      const dx = e.clientX - prevPos.x;
      const dy = e.clientY - prevPos.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      dragOffX = Math.max(-4.5, Math.min(4.5, dragOffX - dx * 0.014));
      dragOffY = Math.max(-2.8, Math.min(3.2, dragOffY + dy * 0.014));
      prevPos = { x: e.clientX, y: e.clientY };
    };
    const onUp = () => {
      if (!moved) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(interactables, false);
        if (hits.length > 0 && hits[0].object.userData?.chapterId) {
          callbackRef.current(hits[0].object.userData.chapterId);
        }
      }
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let viewW = width;
    let viewH = height;
    const resizeObs = new ResizeObserver(() => {
      viewW = host.clientWidth || 720;
      viewH = host.clientHeight || 520;
      camera.aspect = viewW / viewH;
      camera.updateProjectionMatrix();
      renderer.setSize(viewW, viewH);
    });
    resizeObs.observe(host);

    const chapterLegRange: Record<string, [number, number]> = {
      "evening-run": [0.02, 0.30],
      "morning-coast": [0.31, 0.53],
      "vikram1-launch": [0.535, 0.56],
      "afternoon-bypass": [0.70, 0.99],
    };

    let currentT = 0.08;
    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3();
    const targetSkyColor = new THREE.Color(MOOD_LIGHTING[stateRef.current.mood].sky);
    const targetSunColor = new THREE.Color(MOOD_LIGHTING[stateRef.current.mood].sun);
    const projVec = new THREE.Vector3();
    let rafId = 0;

    const projectEl = (el: HTMLElement | null, wPos: THREE.Vector3, offY = 0) => {
      if (!el) return;
      projVec.copy(wPos).project(camera);
      if (projVec.z > 1) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        return;
      }
      const sx = (projVec.x * 0.5 + 0.5) * viewW;
      const sy = (-projVec.y * 0.5 + 0.5) * viewH + offY;
      const cx = Math.max(46, Math.min(viewW - 46, sx));
      const cy = Math.max(26, Math.min(viewH - 34, sy));
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -100%)`;
      el.style.opacity = "1";
      el.style.pointerEvents = "auto";
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const { activeChapterId: cid, mood: m, is3D: d3, overviewMode: ov } = stateRef.current;

      if (resetReqRef.current) {
        dragOffX = 0;
        dragOffY = 0;
        zoomScale = 1;
        resetReqRef.current = false;
      }
      if (zoomDeltaRef.current !== 0) {
        zoomScale = Math.max(0.65, Math.min(1.55, zoomScale + zoomDeltaRef.current));
        zoomDeltaRef.current = 0;
      }

      // Continuous live SUV cruise along active corridor leg + flowing directional pulses
      const [legStart, legEnd] = chapterLegRange[cid] ?? [0.02, 0.30];
      const legProgress = cid === "vikram1-launch" ? 0.5 + 0.5 * Math.sin(elapsed * 0.9) : (elapsed * 0.14) % 1;
      const tgtT = legStart + (legEnd - legStart) * legProgress;
      const jumpWrap = Math.abs(tgtT - currentT) > 0.18 && Math.abs(tgtT - legStart) < 0.04;
      if (jumpWrap) {
        currentT = tgtT;
      } else {
        currentT += (tgtT - currentT) * Math.min(1, dt * 3.8);
      }
      const carPos = fullLoopCurve.getPointAt(Math.max(0.002, Math.min(0.996, currentT)));
      const ahead = fullLoopCurve.getPointAt(Math.max(0.002, Math.min(0.998, currentT + 0.014)));
      carGroup.position.copy(carPos);
      carGroup.lookAt(ahead);

      outPulses.forEach((pulse, idx) => {
        const pu = (elapsed * 0.18 + idx * 0.33) % 1;
        pulse.position.copy(outCurve.getPointAt(pu));
        pulse.visible = cid === "evening-run" || cid === "morning-coast" || ov;
      });
      retPulses.forEach((pulse, idx) => {
        const pu = (elapsed * 0.18 + idx * 0.5) % 1;
        pulse.position.copy(retCurve.getPointAt(pu));
        pulse.visible = cid === "afternoon-bypass" || ov;
      });

      // Lighting mood blend
      const cfg = MOOD_LIGHTING[m];
      targetSkyColor.setHex(cfg.sky);
      targetSunColor.setHex(cfg.sun);
      const alpha = Math.min(1, dt * 2.6);
      (scene.background as THREE.Color).lerp(targetSkyColor, alpha);
      (scene.fog as THREE.FogExp2).color.lerp(targetSkyColor, alpha);
      dirLight.color.lerp(targetSunColor, alpha);
      dirLight.intensity += (cfg.sunInt - dirLight.intensity) * alpha;
      ambient.intensity += (cfg.ambInt - ambient.intensity) * alpha;
      waterMat.color.lerp(new THREE.Color(cfg.water), alpha);
      beamMat.opacity += (cfg.beam - beamMat.opacity) * alpha;

      // Launch arc animation during Vikram-1 chapter
      const isLaunch = cid === "vikram1-launch";
      trajMat.opacity += ((isLaunch ? 0.85 : 0.22) - trajMat.opacity) * 0.08;
      if (isLaunch) {
        const loopT = (elapsed * 0.24) % 1;
        const arcPos = trajCurve.getPointAt(loopT);
        const arcTan = trajCurve.getTangentAt(loopT);
        rocketGroup.position.copy(arcPos);
        rocketGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arcTan.clone().normalize());
        rFlame.visible = true;
        rFlame.scale.set(1, 0.8 + Math.sin(elapsed * 28) * 0.22, 1);
      } else {
        rocketGroup.position.lerp(new THREE.Vector3(0, 0, 0), 0.14);
        rocketGroup.rotation.set(0, 0, 0);
        rFlame.visible = false;
      }

      // Beacon highlight pulse
      beacons.forEach((b, idx) => {
        const isSel = b.userData.chapterId === cid;
        b.scale.setScalar(isSel ? 1.25 + Math.sin(elapsed * 4 + idx) * 0.08 : 0.92);
      });

      // Camera positioning: calibrated for compact diorama frame so corridor & coast fit cleanly
      const desiredCam = ov
        ? new THREE.Vector3(
            0.2 + dragOffX * 0.75,
            (d3 ? 11.2 : 14.5) * zoomScale,
            (d3 ? 7.8 : 0.9) * zoomScale
          )
        : d3
        ? new THREE.Vector3(
            (carPos.x * 0.28 + 0.65 + dragOffX) * zoomScale,
            6.8 * zoomScale,
            (carPos.z * 0.28 + 6.4 + dragOffY) * zoomScale
          )
        : new THREE.Vector3(
            (carPos.x * 0.3 + 0.6 + dragOffX * 0.5) * zoomScale,
            10.6 * zoomScale,
            (carPos.z * 0.3 + 0.4) * zoomScale
          );

      const desiredLook = ov
        ? new THREE.Vector3(0.2, 0.15, 0.35)
        : new THREE.Vector3(carPos.x * 0.3 + 0.55, 0.2, carPos.z * 0.3 - 0.25);

      camera.position.lerp(desiredCam, Math.min(1, dt * 3.2));
      lookTarget.lerp(desiredLook, Math.min(1, dt * 4.0));
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);

      pinsRef.current.forEach((pin) => {
        const wPos = nodePositions.get(pin.node.id);
        const off = NODE_GEO[pin.node.id]?.staggerY ?? 0;
        if (wPos) projectEl(pin.el, wPos, off);
      });
      projectEl(tirupatiRef.current, tTownPos, 16);
      projectEl(chennaiRef.current, chennaiPos, 14);
      projectEl(kanyaRef.current, kanyaPos, 14);
      projectEl(goaRef.current, goaPos, 14);
      projectEl(bayRef.current, bayPos, 0);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      renderer.dispose();
      if (dom.parentElement === host) host.removeChild(dom);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[320px] sm:h-[380px] lg:h-[440px] select-none bg-[#18251e]"
    >
      <div
        ref={canvasHostRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        title="Drag to orbit 3D map • Click glowing waypoints to switch leg"
      />

      {/* Crisp Projected City & Coastal Anchor Badges — Strictly non-overlapping */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {CORRIDOR_NODES.map((node, idx) => {
          const isCurrent = node.chapterId === activeChapterId;
          const activeFocusId =
            activeChapterId === "evening-run"
              ? "srikalahasti"
              : activeChapterId === "morning-coast"
              ? "pulicat"
              : activeChapterId === "afternoon-bypass"
              ? "tirupati-bypass"
              : "shar";
          const isEndpoints = node.id === "blr" || node.id === "shar";
          const showPill = showAllLabels || isEndpoints || node.id === activeFocusId;

          return (
            <button
              key={node.id}
              ref={(el) => {
                if (pinsRef.current[idx]) pinsRef.current[idx].el = el;
              }}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectChapter(node.chapterId);
              }}
              title={`${node.name} — ${node.sublabel}`}
              className="group absolute top-0 left-0 flex flex-col items-center cursor-pointer focus:outline-none"
              style={{ opacity: 0 }}
            >
              {showPill && (
                <span
                  className={`mb-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-tight whitespace-nowrap border shadow-md transition-all ${
                    isCurrent
                      ? node.isLaunchPad
                        ? "bg-orange-500 text-white border-orange-300"
                        : node.isBypass
                        ? "bg-teal-400 text-[#061317] border-teal-200"
                        : "bg-[#ffd100] text-[#080b10] border-amber-200"
                      : "bg-[#0b1018]/90 text-[#f8fafc] border-amber-300/45 backdrop-blur-sm group-hover:border-[#ffd100]"
                  }`}
                >
                  {node.name}
                </span>
              )}
              <span
                className={`w-2.5 h-2.5 rounded-full border-2 shadow-sm transition-transform group-hover:scale-125 ${
                  node.isLaunchPad
                    ? "bg-orange-500 border-white"
                    : node.isBypass
                    ? "bg-teal-400 border-white"
                    : "bg-[#ffd100] border-[#0b1018]"
                }`}
              />
            </button>
          );
        })}

        <div
          ref={tirupatiRef}
          className={`absolute top-0 left-0 flex flex-col items-center ${
            activeChapterId === "afternoon-bypass" || showAllLabels ? "" : "hidden"
          }`}
          style={{ opacity: 0 }}
        >
          <span className="px-1.5 py-0.5 rounded bg-red-950/90 border border-red-400/60 text-[9px] font-mono text-red-200 whitespace-nowrap">
            Tirupati Town (Bypassed)
          </span>
        </div>

        <div ref={chennaiRef} className="absolute top-0 left-0 flex flex-col items-center" style={{ opacity: 0 }}>
          <span className="px-1.5 py-0.5 rounded bg-black/70 border border-white/20 text-[9px] font-mono text-white/80 whitespace-nowrap">
            Chennai
          </span>
        </div>

        <div
          ref={kanyaRef}
          className={`absolute top-0 left-0 flex flex-col items-center ${overviewMode ? "" : "hidden"}`}
          style={{ opacity: 0 }}
        >
          <span className="px-1.5 py-0.5 rounded bg-black/75 border border-amber-300/45 text-[9px] font-mono text-amber-200 whitespace-nowrap">
            Kanyakumari
          </span>
        </div>

        <div
          ref={goaRef}
          className={`absolute top-0 left-0 flex flex-col items-center ${overviewMode ? "" : "hidden"}`}
          style={{ opacity: 0 }}
        >
          <span className="px-1.5 py-0.5 rounded bg-black/70 border border-white/20 text-[9px] font-mono text-white/75 whitespace-nowrap">
            Goa Coast
          </span>
        </div>

        <div ref={bayRef} className="absolute top-0 left-0 flex flex-col items-center" style={{ opacity: 0 }}>
          <span className="px-2 py-0.5 rounded bg-[#0c3c5c]/80 border border-sky-300/35 text-[9px] font-mono tracking-widest text-sky-200 whitespace-nowrap">
            BAY OF BENGAL
          </span>
        </div>
      </div>

      {/* Compact Top-Right Camera / Label Controls */}
      <div className="absolute top-14 right-3 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setShowAllLabels((v) => !v)}
          className="w-8 h-8 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:border-[#ffd100] cursor-pointer"
          title={showAllLabels ? "Compact labels" : "Show all waypoint labels"}
          aria-label="Toggle map labels"
        >
          {showAllLabels ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => {
            zoomDeltaRef.current = -0.15;
          }}
          aria-label="Zoom in map"
          className="w-8 h-8 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:border-[#ffd100] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            zoomDeltaRef.current = 0.15;
          }}
          aria-label="Zoom out map"
          className="w-8 h-8 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:border-[#ffd100] cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            resetReqRef.current = true;
          }}
          aria-label="Reset map view"
          className="w-8 h-8 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:border-[#ffd100] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
