import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CORRIDOR_NODES, type TimeOfDayMood } from "../data/isroTripData";

interface SriharikotaThreeSceneProps {
  activeChapterId: string;
  mood: TimeOfDayMood;
  overviewMode: boolean;
  onSelectChapter: (chapterId: string) => void;
}

const MOOD_THEME: Record<
  TimeOfDayMood,
  {
    skyHex: number;
    fogHex: number;
    sunHex: number;
    sunInt: number;
    ambInt: number;
    waterHex: number;
    beamIntensity: number;
    sunPos: [number, number, number];
  }
> = {
  evening: {
    skyHex: 0x090d16,
    fogHex: 0x090d16,
    sunHex: 0xffa857,
    sunInt: 1.15,
    ambInt: 0.7,
    waterHex: 0x0d2136,
    beamIntensity: 2.8,
    sunPos: [-10, 4.5, -5],
  },
  morning: {
    skyHex: 0x0d1620,
    fogHex: 0x0d1620,
    sunHex: 0xdbeafe,
    sunInt: 1.55,
    ambInt: 1.05,
    waterHex: 0x164e63,
    beamIntensity: 0.35,
    sunPos: [9, 7, -3],
  },
  launch: {
    skyHex: 0x11131a,
    fogHex: 0x11131a,
    sunHex: 0xfff0c2,
    sunInt: 1.75,
    ambInt: 1.0,
    waterHex: 0x134e4a,
    beamIntensity: 0.2,
    sunPos: [6, 10, 2],
  },
  afternoon: {
    skyHex: 0x12100d,
    fogHex: 0x12100d,
    sunHex: 0xfcd34d,
    sunInt: 1.8,
    ambInt: 0.95,
    waterHex: 0x0f3b4a,
    beamIntensity: 0.15,
    sunPos: [-6, 8, 6],
  },
};

function terrainY(x: number, z: number): number {
  // Deccan plateau on west (x < -1.5), Eastern Ghats / Tirumala hills around x = -1.2..0.8, flat coast x > 2.2
  const deccan = x < -1.5 ? 0.58 + 0.12 * Math.sin(x * 0.7 + z * 0.6) : 0;
  const ghats =
    Math.exp(-Math.pow(x + 0.6, 2) / 2.2) *
    (0.45 + 0.3 * Math.cos(z * 1.1) + 0.25 * Math.sin(z * 1.9));
  const tirumala =
    Math.exp(-((x + 0.35) ** 2 / 0.9 + (z - 0.15) ** 2 / 0.7)) * 0.55;
  const coastTaper = x > 2.0 ? 0.05 : 0.14;
  return Math.max(0.04, deccan + ghats * 0.72 + tirumala * 0.6 + coastTaper * 0.4);
}

function makeBadgeSprite(title: string, accent = "#e4b04a"): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 68;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(8, 12, 18, 0.9)";
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;

  const r = 18;
  const x = 14;
  const y = 10;
  const w = 292;
  const h = 48;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 22px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  );
  sprite.scale.set(2.05, 0.44, 1);
  return sprite;
}

export function SriharikotaThreeScene({
  activeChapterId,
  mood,
  overviewMode,
  onSelectChapter,
}: SriharikotaThreeSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    activeChapterId,
    mood,
    overviewMode,
  });
  stateRef.current = { activeChapterId, mood, overviewMode };

  const callbackRef = useRef(onSelectChapter);
  callbackRef.current = onSelectChapter;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || 720;
    const height = el.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(MOOD_THEME[stateRef.current.mood].skyHex);
    scene.fog = new THREE.FogExp2(MOOD_THEME[stateRef.current.mood].fogHex, 0.042);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 7.2, 8.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    el.appendChild(renderer.domElement);

    const ambLight = new THREE.AmbientLight(0xdbeafe, 0.9);
    scene.add(ambLight);

    const sunLight = new THREE.DirectionalLight(0xffe4b5, 1.5);
    sunLight.position.set(-6, 8, 5);
    scene.add(sunLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 0.9, 25);
    rimLight.position.set(5.5, 3, -1);
    scene.add(rimLight);

    // Terrain mesh
    const tGeo = new THREE.PlaneGeometry(15, 9, 96, 58);
    tGeo.rotateX(-Math.PI / 2);
    const pos = tGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const vy = vx > 4.15 ? 0.01 : terrainY(vx, vz);
      pos.setY(i, vy);

      if (vx > 4.0) {
        tmpColor.setHex(0x162b26); // Coastal Sriharikota island / barrier
      } else if (vy > 0.65) {
        tmpColor.setHex(0x2d3544); // Tirumala / Ghats peaks
      } else if (vx < -1.5) {
        tmpColor.setHex(0x1b232e); // Deccan plateau
      } else {
        tmpColor.setHex(0x17202b);
      }
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
    tGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    tGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.08,
    });
    const terrain = new THREE.Mesh(tGeo, terrainMat);
    scene.add(terrain);

    // Subtle elevation wireframe
    const wire = new THREE.Mesh(
      tGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.045,
      })
    );
    wire.position.y = 0.008;
    scene.add(wire);

    // Bay of Bengal & Pulicat Lagoon water plane
    const waterGeo = new THREE.PlaneGeometry(4.6, 9);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: MOOD_THEME[stateRef.current.mood].waterHex,
      roughness: 0.25,
      metalness: 0.65,
      transparent: true,
      opacity: 0.88,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(5.4, 0.045, 0);
    scene.add(water);

    // Sriharikota barrier island strip inside water
    const islandGeo = new THREE.BoxGeometry(1.15, 0.11, 4.6);
    const islandMat = new THREE.MeshStandardMaterial({
      color: 0x1d382c,
      roughness: 0.85,
    });
    const island = new THREE.Mesh(islandGeo, islandMat);
    island.position.set(5.45, 0.06, -0.5);
    scene.add(island);

    // Outbound corridor (Bengaluru -> Kolar -> Renigunta -> Srikalahasti -> Sullurpeta -> Pulicat -> SHAR)
    const outboundIds = [
      "blr",
      "kolar-ghats",
      "renigunta",
      "srikalahasti",
      "sullurpeta",
      "pulicat",
      "shar",
    ];
    const outVecs = outboundIds.map((id) => {
      const n = CORRIDOR_NODES.find((c) => c.id === id)!;
      return new THREE.Vector3(n.mapX, terrainY(n.mapX, n.mapZ) + 0.14, n.mapZ);
    });
    const outCurve = new THREE.CatmullRomCurve3(outVecs);
    const outTube = new THREE.Mesh(
      new THREE.TubeGeometry(outCurve, 96, 0.06, 10, false),
      new THREE.MeshStandardMaterial({
        color: 0xe4b04a,
        emissive: 0x78350f,
        emissiveIntensity: 0.75,
        roughness: 0.35,
      })
    );
    scene.add(outTube);

    // Return Bypass corridor (SHAR -> Pulicat -> Sullurpeta -> Srikalahasti -> Tirupati Bypass NH71 -> Bengaluru)
    const returnIds = [
      "shar",
      "pulicat",
      "sullurpeta",
      "srikalahasti",
      "tirupati-bypass",
      "blr",
    ];
    const retVecs = returnIds.map((id) => {
      const n = CORRIDOR_NODES.find((c) => c.id === id)!;
      return new THREE.Vector3(n.mapX, terrainY(n.mapX, n.mapZ) + 0.16, n.mapZ);
    });
    const retCurve = new THREE.CatmullRomCurve3(retVecs);
    const retTube = new THREE.Mesh(
      new THREE.TubeGeometry(retCurve, 96, 0.048, 10, false),
      new THREE.MeshStandardMaterial({
        color: 0x2dd4bf,
        emissive: 0x0f766e,
        emissiveIntensity: 0.7,
        roughness: 0.35,
      })
    );
    scene.add(retTube);

    // Tirupati Town marker (shown slightly north of NH 71 bypass so bypass separation is obvious)
    const townPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.2, 12),
      new THREE.MeshBasicMaterial({ color: 0xf87171 })
    );
    townPin.position.set(-0.25, terrainY(-0.25, 0.95) + 0.12, 0.95);
    scene.add(townPin);
    const townBadge = makeBadgeSprite("Tirupati Town (Bypassed)", "#f87171");
    townBadge.scale.set(1.85, 0.38, 1);
    townBadge.position.set(-0.25, terrainY(-0.25, 0.95) + 0.62, 0.95);
    scene.add(townBadge);

    // Clickable corridor nodes & badges
    const interactables: THREE.Object3D[] = [];
    const nodeRings: THREE.Mesh[] = [];

    CORRIDOR_NODES.forEach((node) => {
      const y = terrainY(node.mapX, node.mapZ) + 0.16;
      const color = node.isLaunchPad
        ? 0xf97316
        : node.isBypass
        ? 0x2dd4bf
        : 0xe4b04a;

      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(node.isLaunchPad ? 0.16 : 0.12, 16, 16),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.85,
        })
      );
      dot.position.set(node.mapX, y, node.mapZ);
      dot.userData = { chapterId: node.chapterId };
      scene.add(dot);
      interactables.push(dot);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.25, 28),
        new THREE.MeshBasicMaterial({
          color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(node.mapX, y + 0.02, node.mapZ);
      ring.userData = { chapterId: node.chapterId };
      scene.add(ring);
      nodeRings.push(ring);

      const badge = makeBadgeSprite(
        node.name,
        node.isLaunchPad ? "#fb923c" : node.isBypass ? "#2dd4bf" : "#e4b04a"
      );
      badge.position.set(node.mapX, y + (node.isLaunchPad ? 1.15 : 0.62), node.mapZ);
      scene.add(badge);
    });

    // Launch tower + ascending Vikram-1 rocket at SDSC SHAR
    const sharNode = CORRIDOR_NODES.find((c) => c.id === "shar")!;
    const sharY = terrainY(sharNode.mapX, sharNode.mapZ) + 0.12;
    const launchGroup = new THREE.Group();
    launchGroup.position.set(sharNode.mapX, sharY, sharNode.mapZ);

    const gantry = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.82, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.4 })
    );
    gantry.position.set(-0.16, 0.41, 0);
    launchGroup.add(gantry);

    const rocketGroup = new THREE.Group();
    const rBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.065, 0.62, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.35, roughness: 0.3 })
    );
    rBody.position.y = 0.31;
    const rNose = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.18, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    rNose.position.y = 0.71;
    const rFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.48, 12),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 })
    );
    rFlame.rotation.x = Math.PI;
    rFlame.position.y = -0.18;
    rocketGroup.add(rBody, rNose, rFlame);
    launchGroup.add(rocketGroup);

    const padGlow = new THREE.PointLight(0xf97316, 0.4, 5);
    padGlow.position.set(0, 0.35, 0);
    launchGroup.add(padGlow);
    scene.add(launchGroup);

    // Stylized Platinum White Honda Elevate Marker
    const carGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.14, 0.56),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.4, roughness: 0.25 })
    );
    body.position.y = 0.09;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.1, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 })
    );
    cabin.position.set(0, 0.2, -0.03);
    carGroup.add(body, cabin);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    });
    const beamLeft = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 10, 1, true), beamMat);
    beamLeft.rotation.x = Math.PI / 2;
    beamLeft.position.set(-0.09, 0.08, 0.65);
    const beamRight = beamLeft.clone();
    beamRight.position.x = 0.09;
    carGroup.add(beamLeft, beamRight);
    scene.add(carGroup);

    // Drag / Orbit state
    let yawOffset = 0;
    let pitchOffset = 0;
    let dragging = false;
    let prevX = 0;
    let prevY = 0;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      yawOffset = Math.max(-1.1, Math.min(1.1, yawOffset + (e.clientX - prevX) * 0.0045));
      pitchOffset = Math.max(-0.45, Math.min(0.6, pitchOffset + (e.clientY - prevY) * 0.0035));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactables, false);
        if (hits.length > 0 && hits[0].object.userData?.chapterId) {
          callbackRef.current(hits[0].object.userData.chapterId);
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const resizeObs = new ResizeObserver(() => {
      const w = el.clientWidth || 720;
      const h = el.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(el);

    const targetCamPos = new THREE.Vector3(0, 6.2, 8.2);
    const lookTarget = new THREE.Vector3(0, 0.3, 0);
    const curLook = new THREE.Vector3(0, 0.3, 0);
    const clock = new THREE.Clock();
    let raf = 0;

    const chapterFocusMap: Record<string, { pos: [number, number, number]; look: [number, number, number]; curve: "out" | "ret"; tRange: [number, number] }> = {
      "evening-run": { pos: [-2.8, 4.3, 6.4], look: [-1.4, 0.4, 0.8], curve: "out", tRange: [0.04, 0.48] },
      "morning-coast": { pos: [3.2, 3.8, 5.2], look: [3.6, 0.3, -0.9], curve: "out", tRange: [0.52, 0.94] },
      "vikram1-launch": { pos: [4.7, 3.4, 4.4], look: [5.3, 0.9, -0.4], curve: "out", tRange: [0.96, 0.99] },
      "afternoon-bypass": { pos: [-0.8, 4.4, 6.9], look: [-0.2, 0.4, 1.3], curve: "ret", tRange: [0.42, 0.94] },
    };

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { activeChapterId: cid, mood: m, overviewMode: ov } = stateRef.current;
      const theme = MOOD_THEME[m];

      // Smooth sky / lighting / water transitions
      scene.background = new THREE.Color().lerpColors(
        scene.background instanceof THREE.Color ? scene.background : new THREE.Color(theme.skyHex),
        new THREE.Color(theme.skyHex),
        0.06
      );
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
      }
      sunLight.color.lerp(new THREE.Color(theme.sunHex), 0.06);
      sunLight.intensity += (theme.sunInt - sunLight.intensity) * 0.06;
      sunLight.position.lerp(new THREE.Vector3(...theme.sunPos), 0.05);
      ambLight.intensity += (theme.ambInt - ambLight.intensity) * 0.06;
      waterMat.color.lerp(new THREE.Color(theme.waterHex), 0.06);
      beamMat.opacity += (Math.min(0.65, theme.beamIntensity * 0.25) - beamMat.opacity) * 0.08;

      // Chapter focus & Elevate car cruising along active leg
      const focus = chapterFocusMap[cid] ?? chapterFocusMap["evening-run"];
      const osc = (Math.sin(t * 0.45) + 1) * 0.5;
      const curveT = focus.tRange[0] + (focus.tRange[1] - focus.tRange[0]) * osc;
      const curve = focus.curve === "ret" ? retCurve : outCurve;
      const pt = curve.getPointAt(curveT);
      const tang = curve.getTangentAt(curveT);
      carGroup.position.lerp(pt, 0.14);
      carGroup.lookAt(pt.clone().add(tang));

      // Rocket animation when Launch chapter active
      if (cid === "vikram1-launch") {
        const loopT = (t * 0.28) % 1;
        const alt = loopT < 0.25 ? 0 : Math.pow((loopT - 0.25) / 0.75, 1.55) * 3.1;
        rocketGroup.position.y = alt;
        rFlame.visible = true;
        rFlame.scale.set(1, 0.8 + Math.sin(t * 28) * 0.25, 1);
        padGlow.intensity = 1.6 + Math.sin(t * 24) * 0.6;
      } else {
        rocketGroup.position.y += (0 - rocketGroup.position.y) * 0.12;
        rFlame.visible = false;
        padGlow.intensity = 0.25;
      }

      // Pulse corridor rings
      nodeRings.forEach((ring, i) => {
        const s = 1 + 0.18 * Math.sin(t * 2.6 + i);
        ring.scale.set(s, s, 1);
      });

      // Camera target
      if (ov) {
        targetCamPos.set(0.1 + yawOffset * 4, 7.6 + pitchOffset * 3, 9.6);
        lookTarget.set(0.2, 0.25, 0.2);
      } else {
        targetCamPos.set(
          focus.pos[0] + yawOffset * 2.8,
          focus.pos[1] + pitchOffset * 2.2,
          focus.pos[2]
        );
        lookTarget.set(...focus.look);
      }
      camera.position.lerp(targetCamPos, 0.055);
      curLook.lerp(lookTarget, 0.07);
      camera.lookAt(curLook);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      resizeObs.disconnect();
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      renderer.dispose();
      if (dom.parentElement === el) el.removeChild(dom);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[380px] sm:h-[460px] rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing select-none"
    />
  );
}
