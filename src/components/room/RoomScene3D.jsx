import React, { useEffect, useRef } from "react";
import { modelOf } from "../../../dist/js/scene.js";

function box(T, parent, size, position, color, options = {}) {
  const material = new T.MeshStandardMaterial({ color, roughness: options.roughness ?? .55, metalness: options.metalness ?? 0 });
  const mesh = new T.Mesh(new T.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeDesk(T, item, wallH) {
  const group = new T.Group();
  const w = item.width / 100, d = item.length / 100, h = item.height / 100;
  const top = Math.min(.055, h * .09), leg = Math.max(.035, Math.min(.065, Math.min(w, d) * .06));
  box(T, group, [w, top, d], [0, h - top / 2, 0], 0x9b6a43);
  for (const x of [-1, 1]) for (const z of [-1, 1]) box(T, group, [leg, h - top, leg], [x * (w / 2 - leg), (h - top) / 2, z * (d / 2 - leg)], 0x68452f);
  box(T, group, [w * .34, .018, d * .32], [0, h + .016, -d * .06], 0x333c48);
  box(T, group, [w * .31, .012, d * .025], [0, h + .031, d * .12], 0x4d5864);
  return group;
}

function makeFloorAc(T, item, wallH) {
  const group = new T.Group();
  const w = item.width / 100, d = item.length / 100, h = item.height / 100;
  box(T, group, [w, h * .94, d], [0, h * .47, 0], 0xf1f3f2, { roughness: .36 });
  box(T, group, [w * .82, .035, d * 1.04], [0, .018, 0], 0x959fa4, { metalness: .35 });
  box(T, group, [w * .74, h * .35, .012], [0, h * .68, d / 2 + .008], 0x343e45, { roughness: .7 });
  for (let i = 0; i < 8; i++) box(T, group, [w * .68, .009, .009], [0, h * (.54 + i * .019), d / 2 + .017], 0xa9b8bd, { metalness: .3 });
  box(T, group, [w * .16, .025, .012], [w * .26, h * .88, d / 2 + .009], 0x83bfbd);
  return group;
}

function makeWallAc(T, item, wallH) {
  const group = new T.Group();
  const w = item.width / 100, d = item.length / 100, h = item.height / 100;
  box(T, group, [w, h, d], [0, h / 2, 0], 0xf6f5f2, { roughness: .38 });
  box(T, group, [w * .83, h * .19, .01], [0, h * .23, d / 2 + .008], 0x82939c, { roughness: .6 });
  for (let i = 0; i < 7; i++) box(T, group, [w * .78, .006, .008], [0, h * (.15 + i * .014), d / 2 + .015], 0xd1d8d9);
  box(T, group, [w * .1, h * .08, .01], [w * .34, h * .8, d / 2 + .008], 0x5a8d90);
  return group;
}

function makeGenericMachine(T, item) {
  const group = new T.Group();
  const w = item.width / 100, d = item.length / 100, h = item.height / 100;
  const mainH = h * .72;
  box(T, group, [w * .92, mainH, d * .82], [0, mainH / 2 + .035, -d * .035], 0xe7ebed, { roughness: .4 });
  box(T, group, [w * .96, .07, d * .88], [0, .045, -d * .035], 0x293744, { roughness: .55 });
  box(T, group, [w * .4, h * .055, .018], [0, mainH * .79, d * .39], 0x283744);
  box(T, group, [w * .33, h * .045, .01], [0, mainH * .78, d * .405], 0x78aeb1, { roughness: .25 });
  box(T, group, [w * .86, h * .13, d * .65], [0, mainH + h * .095, -d * .06], 0xf2f4f4);
  for (let i = 0; i < 4; i++) box(T, group, [w * .06, .012, d * .09], [(i - 1.5) * w * .17, mainH + h * .17, d * .16], [0x2e6b8a, 0x65ad94, 0xd39a46, 0x835784][i]);
  return group;
}

function disposeObject(object) {
  const geometries = new Set();
  const materials = new Set();
  object.traverse((child) => {
    if (child.geometry) geometries.add(child.geometry);
    for (const material of [].concat(child.material || [])) if (material) materials.add(material);
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => { material.map?.dispose?.(); material.dispose?.(); });
}

export default function RoomScene3D({ room, items, selectedId, onMove, onSelect }) {
  const resetView = useRef(null);
  const host = useRef(null);
  const sceneRef = useRef(null);
  const equipmentRootRef = useRef(null);
  const equipmentMap = useRef(new Map());
  const onMoveRef = useRef(onMove);
  const onSelectRef = useRef(onSelect);
  const itemsRef = useRef(items);
  const selectedIdRef = useRef(selectedId);
  onMoveRef.current = onMove;
  onSelectRef.current = onSelect;
  itemsRef.current = items;
  selectedIdRef.current = selectedId;

  useEffect(() => {
    const T = globalThis.THREE;
    if (!T || !host.current) return undefined;
    const el = host.current;
    const scene = new T.Scene();
    scene.background = new T.Color("#e8eef1");
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, .01, 300);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    el.replaceChildren(renderer.domElement);
    const canvas = renderer.domElement;
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    const controls = new T.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.minPolarAngle = .12;
    controls.maxPolarAngle = Math.PI * .48;
    const hemi = new T.HemisphereLight(0xf7fbfc, 0x84939c, .68);
    scene.add(hemi);
    const light = new T.DirectionalLight(0xffffff, .72);
    light.position.set(-3, 7, 5);
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    scene.add(light);

    const w = room.width / 100, d = room.length / 100;
    const wallH = Math.max(.1, room.height / 100);
    box(T, scene, [w + .08, .095, d + .08], [0, -.055, 0], 0x536b7d);
    box(T, scene, [w + .08, .025, d + .08], [0, -.014, 0], 0xc4d8dc);
    const floor = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ color: 0xd6e2e5, roughness: .88 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const tileMaterial = new T.LineBasicMaterial({ color: 0xb6c7ca, transparent: true, opacity: .76 });
    for (let x = -w / 2 + .5; x < w / 2; x += .5) scene.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(x, .012, -d / 2), new T.Vector3(x, .012, d / 2)]), tileMaterial));
    for (let z = -d / 2 + .5; z < d / 2; z += .5) scene.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-w / 2, .012, z), new T.Vector3(w / 2, .012, z)]), tileMaterial));
    const wallMaterial = new T.MeshStandardMaterial({ color: 0xc5d2d5, transparent: true, opacity: .43, side: T.DoubleSide, roughness: .95 });
    const trimMaterial = new T.MeshStandardMaterial({ color: 0x586f7c, roughness: .62 });
    const accentMaterial = new T.MeshStandardMaterial({ color: 0x568b8d, roughness: .56 });
    const wallData = [
      [w, wallH, .045, 0, wallH / 2, -d / 2], [.045, wallH, d, -w / 2, wallH / 2, 0],
      [.045, wallH, d, w / 2, wallH / 2, 0], [w, wallH, .045, 0, wallH / 2, d / 2],
    ];
    wallData.forEach(([x, y, z, px, py, pz], index) => {
      const wall = new T.Mesh(new T.BoxGeometry(x, y, z), wallMaterial);
      wall.position.set(px, py, pz);
      wall.visible = index === 0 || index === 2;
      scene.add(wall);
      if (index === 0 || index === 2) {
        const railWidth = x + (z < x ? .035 : 0);
        const railDepth = z + (x < z ? .035 : 0);
        const baseboard = new T.Mesh(new T.BoxGeometry(railWidth, .12, railDepth), trimMaterial);
        baseboard.position.set(px, .06, pz);
        scene.add(baseboard);
        const topCap = new T.Mesh(new T.BoxGeometry(railWidth, .055, railDepth), trimMaterial);
        topCap.position.set(px, wallH - .025, pz);
        scene.add(topCap);
        const accent = new T.Mesh(new T.BoxGeometry(railWidth, .018, railDepth), accentMaterial);
        accent.position.set(px, wallH * .89, pz + (index === 0 ? .008 : 0));
        if (index === 2) accent.position.x = px - .008;
        scene.add(accent);
      }
    });
    const equipmentRoot = new T.Group();
    equipmentRoot.name = "room-equipment";
    scene.add(equipmentRoot);
    sceneRef.current = scene;
    equipmentRootRef.current = equipmentRoot;
    equipmentMap.current = new Map();

    const raycaster = new T.Raycaster();
    const pointer = new T.Vector2();
    const floorPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    const hitPoint = new T.Vector3();
    let dragging = null;
    const setRay = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
    };
    const onPointerDown = (event) => {
      setRay(event);
      const hits = raycaster.intersectObjects(equipmentRoot.children, true);
      let target = hits[0]?.object;
      while (target && !target.userData.placementId) target = target.parent;
      if (!target) return;
      const id = target.userData.placementId;
      const item = itemsRef.current.find((entry) => entry.id === id);
      if (!item || !raycaster.ray.intersectPlane(floorPlane, hitPoint)) return;
      const roomX = (hitPoint.x + w / 2) * 100;
      const roomY = (hitPoint.z + d / 2) * 100;
      dragging = { id, dx: item.x - roomX, dy: item.y - roomY };
      onSelectRef.current?.(id);
      controls.enabled = false;
      canvas.style.cursor = "grabbing";
      canvas.setPointerCapture(event.pointerId);
      event.preventDefault();
    };
    const onPointerMove = (event) => {
      if (!dragging) { canvas.style.cursor = "grab"; return; }
      setRay(event);
      if (!raycaster.ray.intersectPlane(floorPlane, hitPoint)) return;
      onMoveRef.current?.(dragging.id, { x: (hitPoint.x + w / 2) * 100 + dragging.dx, y: (hitPoint.z + d / 2) * 100 + dragging.dy });
    };
    const onPointerUp = () => {
      if (!dragging) return;
      dragging = null;
      controls.enabled = true;
      canvas.style.cursor = "grab";
    };
    canvas.addEventListener("pointerdown", onPointerDown, true);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    const target = new T.Vector3(0, wallH / 2, 0);
    controls.target.copy(target);
    controls.enablePan = false;
    controls.minZoom = .4;
    controls.maxZoom = 10;
    const fitCamera = () => {
      const width = Math.max(1, el.clientWidth), height = Math.max(1, el.clientHeight);
      const aspect = width / height;
      const direction = new T.Vector3(-.68, .72, 1).normalize();
      camera.position.copy(target).addScaledVector(direction, 100);
      camera.lookAt(target);
      camera.updateMatrixWorld();
      const bounds = new T.Box3(new T.Vector3(-w/2, -.11, -d/2), new T.Vector3(w/2, wallH, d/2));
      const span = bounds.applyMatrix4(camera.matrixWorldInverse).getSize(new T.Vector3());
      const half = Math.max(span.x / aspect, span.y) * .55;
      camera.top = half;
      camera.bottom = -half;
      camera.left = -half * aspect;
      camera.right = half * aspect;
      camera.zoom = 1;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      controls.update();
    };
    resetView.current = fitCamera;
    const observer = new ResizeObserver(fitCamera);
    observer.observe(el);
    fitCamera();
    let frame = 0;
    const render = () => { frame = requestAnimationFrame(render); controls.update(); renderer.render(scene, camera); };
    render();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      canvas.removeEventListener("pointerdown", onPointerDown, true);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      equipmentMap.current.forEach((record) => { record.cancelled = true; });
      disposeObject(scene);
      equipmentMap.current.clear();
      equipmentRootRef.current = null;
      sceneRef.current = null;
      renderer.dispose();
      el.replaceChildren();
    };
  }, [room.width, room.length, room.height]);

  useEffect(() => {
    const T = globalThis.THREE;
    const scene = sceneRef.current;
    const root = equipmentRootRef.current;
    if (!T || !scene || !root) return;
    const map = equipmentMap.current;
    const alive = new Set(items.map((item) => item.id));
    map.forEach((record, id) => {
      if (alive.has(id)) return;
      record.cancelled = true;
      root.remove(record.group);
      disposeObject(record.group);
      map.delete(id);
    });
    items.forEach((item) => {
      const signature = [item.kind, item.productId, item.productModule, item.width, item.length, item.height].join(":");
      let record = map.get(item.id);
      if (!record || record.signature !== signature) {
        if (record) { record.cancelled = true; root.remove(record.group); disposeObject(record.group); }
        const group = item.kind === "desk" ? makeDesk(T, item, room.height / 100)
          : item.kind === "floorAc" ? makeFloorAc(T, item, room.height / 100)
            : item.kind === "wallAc" ? makeWallAc(T, item, room.height / 100)
              : makeGenericMachine(T, item);
        group.userData.placementId = item.id;
        record = { signature, group, cancelled: false };
        map.set(item.id, record);
        root.add(group);
        if (item.kind === "product" && item.productModule && Number.isFinite(Number(item.productId))) {
          modelOf({ id: Number(item.productId), module: item.productModule }).then(({ pivot, size }) => {
            if (record.cancelled || map.get(item.id) !== record) { disposeObject(pivot); return; }
            const baseScale = pivot.scale.x;
            pivot.scale.set(
              baseScale * item.width / 100 / Math.max(size.x, .001),
              baseScale * item.height / 100 / Math.max(size.y, .001),
              baseScale * item.length / 100 / Math.max(size.z, .001),
            );
            pivot.userData.placementId = item.id;
            pivot.userData.roomCenteredModel = true;
            root.remove(record.group);
            disposeObject(record.group);
            record.group = pivot;
            root.add(pivot);
            setSelectedHighlight(T, pivot, item.id === selectedIdRef.current);
            const latest = itemsRef.current.find((entry) => entry.id === item.id);
            if (latest) updateTransform(pivot, latest, room);
          }).catch((error) => console.warn(`Không tải được model phòng của ${item.name}`, error));
        }
      }
      updateTransform(record.group, item, room);
      setSelectedHighlight(T, record.group, item.id === selectedIdRef.current);
    });
  }, [items, room, selectedId]);

  return <div className="room-3d-stage"><div ref={host} className="room-scene-3d" aria-label="Bản xem trước phòng 3D; kéo máy trên sàn để đổi vị trí, kéo nền để xoay góc nhìn" /><button className="room-reset" onClick={() => resetView.current?.()}>Vừa khung</button><div className="room-3d-tip">Kéo máy để di chuyển · Kéo nền để xoay</div></div>;
}

function updateTransform(group, item, room) {
  const x = item.x / 100 - room.width / 200;
  const z = item.y / 100 - room.length / 200;
  const height = item.height / 100;
  const y = item.kind === "wallAc" ? room.height / 100 - height - .12 : group.userData.roomCenteredModel ? height / 2 : 0;
  group.position.set(x, y, z);
  group.rotation.y = -item.rotation * Math.PI / 180;
}

function setSelectedHighlight(T, group, selected) {
  group.traverse((object) => {
    if (!object.isMesh || !object.material) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => {
      if (!material.emissive) return;
      if (!material.userData.roomEmissive) material.userData.roomEmissive = material.emissive.clone();
      material.emissive.copy(selected ? new T.Color(0x062125) : material.userData.roomEmissive);
    });
  });
}
