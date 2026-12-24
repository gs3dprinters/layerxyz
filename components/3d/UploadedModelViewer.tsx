'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ModelStats } from '@/lib/model-analysis';
import { INSTANT_QUOTE } from '@/lib/config';

interface UploadedModelViewerProps {
  positions: Float32Array;
  stats: ModelStats;
  mmPerUnit: number;
  label: string;
}

interface Stage {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  render: () => void;
}

/** Shows the customer's model at true size on the printer's build plate. */
export function UploadedModelViewer({ positions, stats, mmPerUnit, label }: UploadedModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [mesh, setMesh] = useState<THREE.Mesh | null>(null);
  const [failed, setFailed] = useState(false);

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

    const plate = new THREE.GridHelper(INSTANT_QUOTE.buildVolumeMm, 16, '#A58B70', '#DCCFBC');
    scene.add(plate);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 5000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    // The wheel should keep scrolling the page
    controls.enableZoom = false;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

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
    setStage({ renderer, scene, camera, controls, render });

    return () => {
      observer.disconnect();
      controls.dispose();
      plate.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      setStage(null);
    };
  }, []);

  useEffect(() => {
    if (!stage) return;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    // Print files point up along Z. Centre the model and rest it on the plate.
    geometry.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(...stats.min.map((low, axis) => low + stats.size[axis] / 2)),
      Math.hypot(...stats.size) / 2
    );
    const material = new THREE.MeshStandardMaterial({
      color: '#C8B89F',
      roughness: 0.7,
      side: THREE.DoubleSide,
    });
    const next = new THREE.Mesh(geometry, material);
    next.rotation.x = -Math.PI / 2;
    stage.scene.add(next);
    setMesh(next);

    return () => {
      stage.scene.remove(next);
      geometry.dispose();
      material.dispose();
      setMesh(null);
    };
  }, [stage, positions, stats]);

  useEffect(() => {
    if (!stage || !mesh) return;
    const { camera, controls, render } = stage;
    const [width, depth, height] = stats.size.map((side) => side * mmPerUnit);
    mesh.scale.setScalar(mmPerUnit);
    mesh.position.set(
      -(stats.min[0] * mmPerUnit + width / 2),
      -stats.min[2] * mmPerUnit,
      stats.min[1] * mmPerUnit + depth / 2
    );

    const radius = Math.max(Math.hypot(width, depth, height) / 2, 0.01);
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const distance = (radius / Math.sin(halfFov)) * (camera.aspect < 1 ? 1.15 / camera.aspect : 1.1);
    camera.near = distance / 100;
    camera.far = distance * 10 + INSTANT_QUOTE.buildVolumeMm * 2;
    controls.target.set(0, height / 2, 0);
    camera.position
      .set(0.55, 0.5, 1)
      .normalize()
      .multiplyScalar(distance)
      .add(controls.target);
    camera.updateProjectionMatrix();
    controls.update();
    render();
  }, [stage, mesh, stats, mmPerUnit]);

  if (failed) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8 text-center text-sm text-[#6F6B63]">
        This device can’t show the 3D preview. The price is still correct.
      </div>
    );
  }

  return <div ref={containerRef} role="img" aria-label={label} className="absolute inset-0 cursor-grab active:cursor-grabbing" />;
}

export default UploadedModelViewer;
