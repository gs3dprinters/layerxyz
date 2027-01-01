'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { sectionFace, type CutPlane } from '@/lib/mesh-tools';

interface PartsViewerProps {
  /** Triangles of each part, sharing one set of coordinates */
  parts: Float32Array[];
  mmPerUnit: number;
  min: number[];
  size: number[];
  /** Width and depth of the print bed drawn underneath, in millimetres */
  bed: [number, number];
  /** Cuts to preview, in millimetres */
  planes?: CutPlane[];
  /** 0 keeps the parts together, 1 moves them well apart */
  spread?: number;
  /** 0 to 1: slices the front away to show the inside */
  section?: number | null;
  /** Draws the edges of every triangle */
  wireframe?: boolean;
  /** Looks from a set side. A new object turns the camera again, even to the same side. */
  view?: { side: ViewSide } | null;
  /** Red, green and blue light for every corner of the first part, in place of the plain colours */
  colours?: Uint8Array | null;
  /** Shows the colours as light, without shading */
  glowing?: boolean;
  /** Called with a place on the model, in millimetres, when it is clicked or tapped */
  onPick?: (point: [number, number, number]) => void;
  /** Dots to draw, in millimetres, joined by lines in the order given */
  dots?: [number, number, number][];
  /** Joins the last dot back to the first */
  closeDots?: boolean;
  /** Lets the wheel, pinch and right button zoom and move the model */
  freeCamera?: boolean;
  label: string;
}

export type ViewSide = 'corner' | 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom';

/** Camera directions with Y up. Print files have their front facing -Y, which is +Z here. */
const VIEWS: Record<ViewSide, [number, number, number]> = {
  corner: [0.55, 0.45, 1],
  front: [0, 0, 1],
  back: [0, 0, -1],
  left: [-1, 0, 0],
  right: [1, 0, 0],
  // A hair off straight, so the camera knows which way is up
  top: [0, 1, 0.001],
  bottom: [0, -1, 0.001],
};

interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  render: () => void;
}

const COLOURS = ['#C8B89F', '#8C7258', '#9DAA97', '#D4A181', '#8193A8', '#B9A0AE'];
const NONE: CutPlane[] = [];
const NO_DOTS: [number, number, number][] = [];
const DOT_COLOURS = ['#C2410C', '#1D4ED8', '#15803D'];

/**
 * People who click close to a corner mean the corner. Finds the nearest one on
 * screen that isn't hidden behind the place that was clicked.
 */
function nearestCorner(
  hit: THREE.Intersection,
  camera: THREE.PerspectiveCamera,
  x: number,
  y: number,
  width: number,
  height: number,
  /** In screen pixels */
  reach: number
): THREE.Vector3 | null {
  const mesh = hit.object as THREE.Mesh;
  const corners = mesh.geometry.getAttribute('position').array;
  const m = new THREE.Matrix4()
    .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    .multiply(mesh.matrixWorld).elements;
  // After projection, w is the distance in front of the camera
  const behind = hit.distance * 1.01;
  let nearest = reach * reach;
  let found = -1;
  for (let i = 0; i < corners.length; i += 3) {
    const px = corners[i], py = corners[i + 1], pz = corners[i + 2];
    const w = m[3] * px + m[7] * py + m[11] * pz + m[15];
    if (w <= 0 || w > behind) continue;
    const sx = (((m[0] * px + m[4] * py + m[8] * pz + m[12]) / w + 1) / 2) * width - x;
    const sy = ((1 - (m[1] * px + m[5] * py + m[9] * pz + m[13]) / w) / 2) * height - y;
    const away = sx * sx + sy * sy;
    if (away < nearest) {
      nearest = away;
      found = i;
    }
  }
  return found === -1
    ? null
    : mesh.localToWorld(new THREE.Vector3(corners[found], corners[found + 1], corners[found + 2]));
}

/** 3D preview for the STL tools: parts, cut positions and a look inside. */
export function PartsViewer({
  parts,
  mmPerUnit,
  min,
  size,
  bed,
  planes = NONE,
  spread = 0,
  section = null,
  wireframe = false,
  view = null,
  freeCamera = false,
  colours = null,
  glowing = false,
  onPick,
  dots = NO_DOTS,
  closeDots = false,
  label,
}: PartsViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [model, setModel] = useState<THREE.Group | null>(null);
  const [failed, setFailed] = useState(false);
  const [minX, minY, minZ] = min;
  const [sizeX, sizeY, sizeZ] = size;
  const [bedX, bedY] = bed;
  const hasSection = section !== null;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.localClippingEnabled = true;
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#FAF7F2');
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb8a78f, 1.6));
    const key = new THREE.DirectionalLight(0xfff8ee, 2.4);
    key.position.set(2, 3, 2.5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xe8f0fa, 0.8);
    fill.position.set(-3, 1, -1);
    scene.add(fill);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 5000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    // The wheel should keep scrolling the page
    controls.enableZoom = false;

    // Drawn only when something changes, so large models don't drain a phone
    const render = () => renderer.render(scene, camera);
    controls.addEventListener('change', render);
    const resize = () => {
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight);
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    setStage({ scene, camera, controls, render });

    return () => {
      observer.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      setStage(null);
    };
  }, []);

  // The parts themselves. Print files point up along Z, so the group is turned.
  useEffect(() => {
    if (!stage) return;
    const group = new THREE.Group();
    group.rotation.x = -Math.PI / 2;
    parts.forEach((positions, index) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      const painted = colours !== null && index === 0 && colours.length === positions.length;
      if (painted) geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3, true));
      const look = {
        color: painted ? '#FFFFFF' : COLOURS[index % COLOURS.length],
        vertexColors: painted,
        side: THREE.DoubleSide,
      };
      const material =
        painted && glowing
          ? new THREE.MeshBasicMaterial(look)
          : new THREE.MeshStandardMaterial({ ...look, roughness: 0.7 });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.scale.setScalar(mmPerUnit);
      group.add(mesh);
    });
    group.position.set(-(minX + sizeX / 2), -minZ, minY + sizeY / 2);
    stage.scene.add(group);
    setModel(group);
    return () => {
      stage.scene.remove(group);
      for (const mesh of group.children as THREE.Mesh[]) {
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      }
      setModel(null);
    };
  }, [stage, parts, colours, glowing, mmPerUnit, minX, minY, minZ, sizeX, sizeY, sizeZ]);

  // Print bed
  useEffect(() => {
    if (!stage) return;
    const points: number[] = [];
    const lines = 14;
    for (let i = 0; i <= lines; i++) {
      const x = (i / lines - 0.5) * bedX;
      const z = (i / lines - 0.5) * bedY;
      points.push(x, 0, -bedY / 2, x, 0, bedY / 2, -bedX / 2, 0, z, bedX / 2, 0, z);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    const material = new THREE.LineBasicMaterial({ color: '#D9CBB6' });
    const grid = new THREE.LineSegments(geometry, material);
    stage.scene.add(grid);
    stage.render();
    return () => {
      stage.scene.remove(grid);
      geometry.dispose();
      material.dispose();
    };
  }, [stage, bedX, bedY]);

  useEffect(() => {
    if (!stage) return;
    stage.controls.enableZoom = freeCamera;
    stage.controls.enablePan = freeCamera;
  }, [stage, freeCamera]);

  // Point the camera again only when the model's size changes, or a side is picked
  useEffect(() => {
    if (!stage) return;
    const { camera, controls, render } = stage;
    const radius = Math.max(Math.hypot(sizeX, sizeY, sizeZ) / 2, 0.01);
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const distance = (radius / Math.sin(halfFov)) * (camera.aspect < 1 ? 1.2 / camera.aspect : 1.25);
    camera.near = distance / 100;
    camera.far = distance * 10 + Math.max(bedX, bedY) * 2;
    controls.target.set(0, sizeZ / 2, 0);
    camera.position.set(...VIEWS[view?.side ?? 'corner']).normalize().multiplyScalar(distance).add(controls.target);
    camera.updateProjectionMatrix();
    controls.update();
    render();
  }, [stage, sizeX, sizeY, sizeZ, bedX, bedY, view]);

  useEffect(() => {
    if (!stage || !model) return;
    for (const mesh of model.children as THREE.Mesh[]) {
      const centre = mesh.geometry.boundingBox!.getCenter(new THREE.Vector3()).multiplyScalar(mmPerUnit);
      mesh.position
        .set(centre.x - minX - sizeX / 2, centre.y - minY - sizeY / 2, centre.z - minZ - sizeZ / 2)
        .multiplyScalar(spread * 0.6);
      // Keep the lowest parts on the bed
      mesh.position.z += sizeZ * 0.3 * spread;
    }
    stage.render();
  }, [stage, model, spread, mmPerUnit, minX, minY, minZ, sizeX, sizeY, sizeZ]);

  // A click that didn't turn the model picks the place under it
  const pick = useRef(onPick);
  useEffect(() => {
    pick.current = onPick;
  }, [onPick]);
  const canPick = onPick !== undefined;
  useEffect(() => {
    const container = containerRef.current;
    if (!stage || !model || !container || !canPick) return;
    let from: { x: number; y: number } | null = null;
    const down = (event: PointerEvent) => {
      from = event.isPrimary && event.button === 0 ? { x: event.clientX, y: event.clientY } : null;
    };
    const up = (event: PointerEvent) => {
      if (!from || Math.hypot(event.clientX - from.x, event.clientY - from.y) > 5) return;
      const frame = container.getBoundingClientRect();
      const x = event.clientX - frame.left;
      const y = event.clientY - frame.top;
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((x / frame.width) * 2 - 1, 1 - (y / frame.height) * 2), stage.camera);
      const hit = ray.intersectObjects(model.children, false)[0];
      if (!hit) return;
      // Fingers are less exact than a mouse
      const reach = event.pointerType === 'mouse' ? 14 : 26;
      const place = nearestCorner(hit, stage.camera, x, y, frame.width, frame.height, reach) ?? hit.point;
      const inside = model.worldToLocal(place.clone());
      pick.current?.([inside.x, inside.y, inside.z]);
    };
    container.addEventListener('pointerdown', down);
    container.addEventListener('pointerup', up);
    return () => {
      container.removeEventListener('pointerdown', down);
      container.removeEventListener('pointerup', up);
    };
  }, [stage, model, canPick]);

  // Dots and the lines between them, drawn over the model so they are never hidden
  useEffect(() => {
    if (!stage || dots.length === 0) return;
    const group = new THREE.Group();
    group.rotation.x = -Math.PI / 2;
    group.position.set(-(minX + sizeX / 2), -minZ, minY + sizeY / 2);
    const ball = new THREE.SphereGeometry(Math.hypot(sizeX, sizeY, sizeZ) * 0.009, 16, 12);
    const made: { dispose(): void }[] = [ball];
    dots.forEach((dot, index) => {
      const material = new THREE.MeshBasicMaterial({
        color: DOT_COLOURS[index % DOT_COLOURS.length],
        depthTest: false,
        transparent: true,
      });
      const mesh = new THREE.Mesh(ball, material);
      mesh.position.set(dot[0], dot[1], dot[2]);
      mesh.renderOrder = 2;
      group.add(mesh);
      made.push(material);
    });
    const path: number[] = [];
    for (let i = 1; i < dots.length; i++) path.push(...dots[i - 1], ...dots[i]);
    if (closeDots && dots.length > 2) path.push(...dots[dots.length - 1], ...dots[0]);
    if (path.length > 0) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(path, 3));
      const material = new THREE.LineBasicMaterial({ color: '#242321', depthTest: false, transparent: true });
      const line = new THREE.LineSegments(geometry, material);
      line.renderOrder = 1;
      group.add(line);
      made.push(geometry, material);
    }
    stage.scene.add(group);
    stage.render();
    return () => {
      stage.scene.remove(group);
      made.forEach((item) => item.dispose());
      stage.render();
    };
  }, [stage, dots, closeDots, minX, minY, minZ, sizeX, sizeY, sizeZ]);

  useEffect(() => {
    if (!stage || !model || !wireframe) return;
    const material = new THREE.LineBasicMaterial({ color: '#242321', transparent: true, opacity: 0.35 });
    const lines = (model.children as THREE.Mesh[]).map((mesh) => {
      const edges = new THREE.LineSegments(new THREE.WireframeGeometry(mesh.geometry), material);
      mesh.add(edges);
      return { mesh, edges };
    });
    stage.render();
    return () => {
      for (const { mesh, edges } of lines) {
        mesh.remove(edges);
        edges.geometry.dispose();
      }
      material.dispose();
      stage.render();
    };
  }, [stage, model, wireframe]);

  useEffect(() => {
    if (!stage || planes.length === 0) return;
    const group = new THREE.Group();
    group.rotation.x = -Math.PI / 2;
    group.position.set(-(minX + sizeX / 2), -minZ, minY + sizeY / 2);
    const margin = Math.max(sizeX, sizeY, sizeZ) * 0.06;
    const fill = new THREE.MeshBasicMaterial({
      color: '#C2410C',
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const line = new THREE.LineBasicMaterial({ color: '#C2410C' });
    const made: THREE.BufferGeometry[] = [];
    for (const { axis, at } of planes) {
      const lengths = [sizeX, sizeY, sizeZ].map((side) => side + margin * 2);
      const centre = [minX + sizeX / 2, minY + sizeY / 2, minZ + sizeZ / 2];
      lengths[axis] = 0.001;
      centre[axis] = at;
      const box = new THREE.BoxGeometry(lengths[0], lengths[1], lengths[2]);
      const edges = new THREE.EdgesGeometry(box);
      made.push(box, edges);
      const sheet = new THREE.Mesh(box, fill);
      const outline = new THREE.LineSegments(edges, line);
      sheet.position.set(centre[0], centre[1], centre[2]);
      outline.position.copy(sheet.position);
      group.add(sheet, outline);
    }
    stage.scene.add(group);
    stage.render();
    return () => {
      stage.scene.remove(group);
      made.forEach((geometry) => geometry.dispose());
      fill.dispose();
      line.dispose();
      stage.render();
    };
  }, [stage, planes, minX, minY, minZ, sizeX, sizeY, sizeZ]);

  // Look inside: hide the front and draw the cut plastic as a solid face
  useEffect(() => {
    if (!stage || !model || !hasSection) return;
    const at = minY + sizeY * Math.min(0.995, Math.max(0.005, section ?? 0));
    const clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), -at + minY + sizeY / 2);
    const faces: THREE.Mesh[] = [];
    const material = new THREE.MeshBasicMaterial({ color: '#C2410C', side: THREE.DoubleSide });
    (model.children as THREE.Mesh[]).forEach((mesh, index) => {
      const surface = mesh.material as THREE.MeshStandardMaterial;
      surface.clippingPlanes = [clip];
      surface.needsUpdate = true;
      const geometry = new THREE.BufferGeometry();
      const face = sectionFace(parts[index], 1, at / mmPerUnit);
      geometry.setAttribute('position', new THREE.BufferAttribute(face, 3));
      const cap = new THREE.Mesh(geometry, material);
      cap.scale.setScalar(mmPerUnit);
      cap.rotation.copy(model.rotation);
      cap.position.copy(model.position);
      stage.scene.add(cap);
      faces.push(cap);
    });
    stage.render();
    return () => {
      for (const mesh of model.children as THREE.Mesh[]) {
        (mesh.material as THREE.MeshStandardMaterial).clippingPlanes = null;
        (mesh.material as THREE.MeshStandardMaterial).needsUpdate = true;
      }
      for (const cap of faces) {
        stage.scene.remove(cap);
        cap.geometry.dispose();
      }
      material.dispose();
      stage.render();
    };
  }, [stage, model, parts, hasSection, section, mmPerUnit, minX, minY, sizeY]);

  if (failed) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8 text-center text-sm text-[#6F6B63]">
        This device can’t show the 3D preview. The tool still works.
      </div>
    );
  }
  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={label}
      className={`absolute inset-0 ${canPick ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
    />
  );
}

export default PartsViewer;
