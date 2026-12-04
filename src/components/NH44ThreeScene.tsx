import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ROUTE_LEGS } from "../data/elevateData";

interface NH44ThreeSceneProps {
  activeIdx: number;
  is3D: boolean;
  overviewMode: boolean;
  onSelectLeg: (idx: number) => void;
}

/**
 * Computes terrain height at world (x, z) across the India corridor:
 * North (z < -4) = flat Punjab/Haryana plains
 * Center (-3.5 < z < 1.5) = Vindhya & Satpura undulating hills
 * South (z > 1.5) = Deccan plateau tapering into Bengaluru
 */
function terrainHeight(x: number, z: number): number {
  const plains = z < -4.2 ? 0.05 : 0;
  const vindhya =
    Math.exp(-Math.pow(z + 0.8, 2) / 3.4) *
    (0.65 + 0.35 * Math.sin(x * 0.9) * Math.cos(z * 1.1));
  const satpura =
    Math.exp(-Math.pow(z - 0.8, 2) / 2.8) *
    (0.75 + 0.25 * Math.cos(x * 1.2));
  const deccan =
    z > 1.8 ? 0.32 * Math.sin(x * 0.55 + z * 0.45) + 0.22 : 0;
  // Smooth valley carve along the NH 44 highway spine so road sits cleanly
  const ridge = vindhya + satpura + deccan + plains;
  return Math.max(0, ridge * 0.85);
}

/** Map data coordinates (0..100) into Three.js world coordinates (-7..7, -9..9) */
function toWorld(mapX: number, mapY: number): THREE.Vector3 {
  const x = ((mapX - 46) / 50) * 6.5;
  const z = ((mapY - 50) / 50) * 11.2;
  const y = terrainHeight(x, z) + 0.16;
  return new THREE.Vector3(x, y, z);
}

export function NH44ThreeScene({
  activeIdx,
  is3D,
  overviewMode,
  onSelectLeg,
}: NH44ThreeSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeIdxRef = useRef(activeIdx);
  const is3DRef = useRef(is3D);
  const overviewRef = useRef(overviewMode);
  const onSelectLegRef = useRef(onSelectLeg);

  activeIdxRef.current = activeIdx;
  is3DRef.current = is3D;
  overviewRef.current = overviewMode;
  onSelectLegRef.current = onSelectLeg;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161d18);
    scene.fog = new THREE.FogExp2(0x161d18, 0.032);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 10.5, 11.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Warm Route-66 sunlight + cool ambient sky fill
    const ambient = new THREE.HemisphereLight(0xfde68a, 0x1e293b, 0.95);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xfff1c9, 1.85);
    dirLight.position.set(8, 15, 6);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    // Sculpted 3D Terrain Plane
    const geo = new THREE.PlaneGeometry(18, 24, 64, 84);
    geo.rotateX(-Math.PI / 2);
    const posAttr = geo.attributes.position;
    const colors: number[] = [];
    const cPlains = new THREE.Color(0x4a5b3e);
    const cForest = new THREE.Color(0x2e4d34);
    const cHill = new THREE.Color(0x7c6244);
    const cDeccan = new THREE.Color(0x5b543b);

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = terrainHeight(vx, vz);
      posAttr.setY(i, vy);

      const col = cPlains.clone();
      if (vz > -2 && vz < 2.6) {
        col.lerp(vy > 0.55 ? cHill : cForest, 0.85);
      } else if (vz >= 2.6) {
        col.lerp(cDeccan, 0.72);
      }
      colors.push(col.r, col.g, col.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.05,
      flatShading: true,
    });
    const terrain = new THREE.Mesh(geo, terrainMat);
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Subtle cartographic survey grid hovering just above terrain
    const grid = new THREE.GridHelper(18, 22, 0xe4b04a, 0xe4b04a);
    grid.position.y = 0.03;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.14;
    scene.add(grid);

    // Stylized Indian Peninsula Coastline & North Border Outline
    const indiaPoints = [
      [-4.6, -10.2],
      [-2.2, -10.8],
      [-0.4, -9.0],
      [1.8, -7.8],
      [4.5, -6.4],
      [5.4, -3.5],
      [3.8, -0.5],
      [2.6, 2.5],
      [1.4, 6.2],
      [0.3, 10.2],
      [-0.7, 10.3],
      [-1.8, 6.8],
      [-3.1, 2.2],
      [-4.2, -1.5],
      [-5.6, -4.5],
      [-4.1, -7.2],
    ].map(([ix, iz]) => new THREE.Vector3(ix, terrainHeight(ix, iz) + 0.12, iz));
    const indiaGeo = new THREE.BufferGeometry().setFromPoints(indiaPoints);
    const indiaBorder = new THREE.LineLoop(
      indiaGeo,
      new THREE.LineBasicMaterial({ color: 0xe4b04a, transparent: true, opacity: 0.48 })
    );
    scene.add(indiaBorder);

    // Stylized Betwa / Narmada River ribbon across central MP
    const riverGeo = new THREE.BoxGeometry(11, 0.06, 0.45);
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.25,
      metalness: 0.3,
    });
    const river = new THREE.Mesh(riverGeo, riverMat);
    river.position.set(0.4, 0.12, -2.5);
    river.rotation.y = 0.18;
    scene.add(river);

    // Miniature 3D Pine Trees around Pench / Satpura forest corridor
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x2f7a44,
      flatShading: true,
    });
    const treePositions: [number, number][] = [
      [-1.4, -0.4],
      [-1.9, 0.2],
      [1.7, 0.1],
      [2.2, 0.6],
      [1.5, 1.3],
      [-1.3, 1.1],
      [2.5, -0.6],
      [-2.3, -0.9],
      [1.9, 2.0],
      [-1.6, 2.1],
    ];
    for (const [tx, tz] of treePositions) {
      const ty = terrainHeight(tx, tz);
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.24, 6), trunkMat);
      trunk.position.y = 0.12;
      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 6), leafMat);
      cone1.position.y = 0.44;
      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 6), leafMat);
      cone2.position.y = 0.68;
      cone1.castShadow = true;
      cone2.castShadow = true;
      tree.add(trunk, cone1, cone2);
      tree.position.set(tx, ty, tz);
      scene.add(tree);
    }

    // Build smooth CatmullRomCurve3 along the 8 real waypoints
    const wayVectors = ROUTE_LEGS.map((l) => toWorld(l.coords.mapX, l.coords.mapY));
    const curve = new THREE.CatmullRomCurve3(wayVectors);

    // Extruded NH 44 Highway Ribbon
    const tubeGeo = new THREE.TubeGeometry(curve, 120, 0.095, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0xffd100,
      emissive: 0xd97706,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const roadMesh = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(roadMesh);

    // Interactive Waypoint Beacons
    const beacons: THREE.Mesh[] = [];
    const beaconGeo = new THREE.CylinderGeometry(0.22, 0.28, 0.16, 16);
    wayVectors.forEach((v, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: idx === 0 ? 0xffd100 : 0xe4b04a,
        emissive: 0xb45309,
        emissiveIntensity: 0.4,
      });
      const mesh = new THREE.Mesh(beaconGeo, mat);
      mesh.position.copy(v);
      mesh.position.y += 0.06;
      mesh.userData = { legIndex: idx };
      mesh.castShadow = true;
      scene.add(mesh);
      beacons.push(mesh);
    });

    // Stylized 3D Platinum White Pearl Honda Elevate SUV
    const carGroup = new THREE.Group();
    const whitePaint = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.25,
      metalness: 0.2,
    });
    const darkGlass = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.6,
    });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.82), whitePaint);
    chassis.position.y = 0.2;
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.44), darkGlass);
    cabin.position.set(0, 0.36, -0.05);
    cabin.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 0.42), whitePaint);
    roof.position.set(0, 0.45, -0.05);

    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.04), headLightMat);
    hlL.position.set(-0.13, 0.21, 0.41);
    const hlR = hlL.clone();
    hlR.position.x = 0.13;

    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.04), tailLightMat);
    tlL.position.set(-0.13, 0.22, -0.41);
    const tlR = tlL.clone();
    tlR.position.x = 0.13;

    const wheelGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.07, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-0.21, 0.25],
      [0.21, 0.25],
      [-0.21, -0.25],
      [0.21, -0.25],
    ]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.09, wz);
      carGroup.add(w);
    }

    carGroup.add(chassis, cabin, roof, hlL, hlR, tlL, tlR);
    scene.add(carGroup);

    // Drag / Hover orbit state + Raycasting for waypoint clicks
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let isDragging = false;
    let prevPointer = { x: 0, y: 0 };
    let movedDuringDrag = false;
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      movedDuringDrag = false;
      prevPointer = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevPointer.x;
        const dy = e.clientY - prevPointer.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) movedDuringDrag = true;
        dragOffsetX = Math.max(-4.5, Math.min(4.5, dragOffsetX - dx * 0.015));
        dragOffsetY = Math.max(-2.5, Math.min(3.5, dragOffsetY + dy * 0.015));
        prevPointer = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = () => {
      if (!movedDuringDrag) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(beacons, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.legIndex as number;
          onSelectLegRef.current(idx);
        }
      }
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Smooth animation loop
    let currentT = activeIdxRef.current / (ROUTE_LEGS.length - 1);
    let rafId = 0;
    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const targetT = activeIdxRef.current / (ROUTE_LEGS.length - 1);
      currentT += (targetT - currentT) * Math.min(1, dt * 3.8);

      const pos = curve.getPointAt(Math.max(0.001, Math.min(0.999, currentT)));
      const ahead = curve.getPointAt(Math.max(0.001, Math.min(0.999, currentT + 0.015)));
      carGroup.position.copy(pos);
      carGroup.lookAt(ahead);

      // Update waypoint beacon highlights
      beacons.forEach((b, i) => {
        const isSel = i === activeIdxRef.current;
        b.scale.setScalar(isSel ? 1.35 + Math.sin(clock.elapsedTime * 4) * 0.08 : 1);
        (b.material as THREE.MeshStandardMaterial).color.setHex(
          isSel ? 0xffd100 : 0xe4b04a
        );
      });

      // Camera glide: Full India Overview vs 3D tilted diorama vs 2D top-down survey
      const desiredCam = overviewRef.current
        ? new THREE.Vector3(dragOffsetX * 0.8, is3DRef.current ? 19.5 : 23.0, is3DRef.current ? 10.5 : 1.0)
        : is3DRef.current
        ? new THREE.Vector3(pos.x + 3.8 + dragOffsetX, pos.y + 6.2 + dragOffsetY, pos.z + 6.8)
        : new THREE.Vector3(pos.x + dragOffsetX * 0.5, 16.5, pos.z + 0.5);

      const desiredTarget = overviewRef.current ? new THREE.Vector3(0, 0.2, 0) : pos;

      camera.position.lerp(desiredCam, Math.min(1, dt * 3.2));
      lookTarget.lerp(desiredTarget, Math.min(1, dt * 4.0));
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full min-h-[420px] sm:min-h-[560px] cursor-grab active:cursor-grabbing"
      title="Drag to orbit 3D camera • Click glowing waypoints to jump legs"
    />
  );
}
