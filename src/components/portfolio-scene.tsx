"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { Environment, Html, MeshReflectorMaterial, Preload, useGLTF, useProgress } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type MutableRefObject } from "react";
import { site, type Project } from "@site";
import styles from "./three-portfolio.module.css";

type Section = keyof typeof site.world.nav;

function ProgressReporter({ onProgress }: { onProgress: (value: number) => void }) {
  const { progress } = useProgress();
  useEffect(() => onProgress(Math.round(progress)), [onProgress, progress]);
  return null;
}

function normalizeTextureChannels(material: THREE.Material) {
  if (!(material instanceof THREE.MeshStandardMaterial)) return;
  [material.map, material.normalMap, material.roughnessMap, material.metalnessMap, material.aoMap, material.emissiveMap, material.bumpMap, material.displacementMap, material.alphaMap, material.lightMap].forEach((texture) => {
    if (texture) texture.channel = 0;
  });
}

function Model({ path, name, ...props }: { path: string; name: string; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number }) {
  const { scene } = useGLTF(path);
  const clone = useMemo(() => {
    const next = scene.clone(true);
    next.name = name;
    next.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      const materialName = object.name.toUpperCase();
      const sourceMaterials = Array.isArray(object.material) ? object.material : [object.material];
      const styledMaterials = sourceMaterials.map((material) => {
        const materialLabel = material instanceof THREE.Material ? material.name.toUpperCase() : "";
        if (name !== "car" && (materialName.includes("COLD_EMISSIVE") || materialLabel.includes("COLD FLUORESCENT"))) return new THREE.MeshBasicMaterial({ color: "#c9f5ff" });
        if (name !== "car" && (materialName.includes("CAR_REAR_LIGHT") || materialLabel.includes("REAR RED"))) return new THREE.MeshBasicMaterial({ color: "#ff402b" });
        if (name !== "car" && (materialName.includes("ORANGE_EDGE") || materialName.includes("SIDE_LIVERY") || materialLabel.includes("WARM ORANGE") || materialLabel.includes("CAR ORANGE"))) return new THREE.MeshBasicMaterial({ color: "#ff6338" });
        if (!(material instanceof THREE.MeshStandardMaterial)) return material;
        normalizeTextureChannels(material);
        if (name === "station") {
          material.envMapIntensity = 1.2;
          if (!materialName.includes("SNOW")) material.color.set("#3a5d61");
          if (materialName.includes("CANOPY") || materialName.includes("PILLAR") || materialName.includes("JUNCTION")) material.color.set("#20383c");
          else if (materialName.includes("PUMP") || materialName.includes("BOLLARD")) material.color.set("#496b6d");
          else material.color.multiplyScalar(1.45);
        }
        return material;
      });
      object.material = Array.isArray(object.material) ? styledMaterials : styledMaterials[0];
    });
    return next;
  }, [name, scene]);
  return <primitive object={clone} {...props} />;
}

function ImportedAsset({ path, targetSize, position, rotation = [0, 0, 0], active, reducedMotion }: { path: string; targetSize: number; position: [number, number, number]; rotation?: [number, number, number]; active: boolean; reducedMotion: boolean }) {
  const { scene } = useGLTF(path);
  const groupRef = useRef<THREE.Group>(null);
  const [positionX, positionY, positionZ] = position;
  const [rotationX, rotationY, rotationZ] = rotation;
  const entryPosition = useMemo<[number, number, number]>(() => [positionX, positionY - 0.28, positionZ + 0.2], [positionX, positionY, positionZ]);
  const entryRotation = useMemo<[number, number, number]>(() => [rotationX + 0.04, rotationY - 0.12, rotationZ], [rotationX, rotationY, rotationZ]);
  const exitPosition = useMemo<[number, number, number]>(() => [positionX - 4.4, positionY + 0.08, positionZ + 2], [positionX, positionY, positionZ]);
  const exitRotation = useMemo<[number, number, number]>(() => [rotationX + 0.02, rotationY + 0.26, rotationZ - 0.03], [rotationX, rotationY, rotationZ]);
  const clone = useMemo(() => {
    const next = scene.clone(true);
    const bounds = new THREE.Box3().setFromObject(next);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    next.position.sub(center);
    next.scale.setScalar(targetSize / Math.max(size.x, size.z, 0.001));
    const normalizedBounds = new THREE.Box3().setFromObject(next);
    next.position.y -= normalizedBounds.min.y;
    next.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      const animatedMaterials = materials.map((material) => {
        if (!(material instanceof THREE.Material)) return material;
        const copy = material.clone();
        copy.transparent = true;
        copy.opacity = 1;
        normalizeTextureChannels(copy);
        return copy;
      });
      object.material = Array.isArray(object.material) ? animatedMaterials : animatedMaterials[0];
    });
    return next;
  }, [scene, targetSize]);
  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const setOpacity = (opacity: number) => {
      clone.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          if (material instanceof THREE.Material) material.opacity = opacity;
        });
      });
    };
    if (reducedMotion) {
      group.position.set(...(active ? position : exitPosition));
      group.rotation.set(...(active ? rotation : exitRotation));
      group.scale.setScalar(active ? 1 : 0.72);
      setOpacity(active ? 1 : 0);
      return;
    }
    const tween = gsap.timeline();
    if (active) {
      gsap.set(group.position, { x: entryPosition[0], y: entryPosition[1], z: entryPosition[2] });
      gsap.set(group.rotation, { x: entryRotation[0], y: entryRotation[1], z: entryRotation[2] });
      gsap.set(group.scale, { x: 0.9, y: 0.9, z: 0.9 });
      setOpacity(0);
      tween.to(group.position, { x: position[0], y: position[1], z: position[2], duration: 0.9, ease: "power3.out" }, 0);
      tween.to(group.rotation, { x: rotation[0], y: rotation[1], z: rotation[2], duration: 0.9, ease: "power2.out" }, 0);
      tween.to(group.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: "back.out(1.2)" }, 0.08);
      const opacity = { value: 0 };
      tween.to(opacity, { value: 1, duration: 0.55, ease: "power2.out", onUpdate: () => setOpacity(opacity.value) }, 0.14);
    } else {
      tween.to(group.position, { x: position[0] - 0.5, y: position[1] + 0.16, z: position[2] + 0.28, duration: 0.24, ease: "power2.out" }, 0);
      tween.to(group.position, { x: exitPosition[0], y: exitPosition[1], z: exitPosition[2], duration: 1.22, ease: "power3.in" }, 0.22);
      tween.to(group.rotation, { x: exitRotation[0], y: exitRotation[1], z: exitRotation[2], duration: 1.34, ease: "power2.inOut" }, 0);
      tween.to(group.scale, { x: 0.84, y: 0.84, z: 0.84, duration: 1.34, ease: "power2.in" }, 0.04);
      const opacity = { value: 1 };
      tween.to(opacity, { value: 0, duration: 0.46, ease: "power2.in", onUpdate: () => setOpacity(opacity.value) }, 1.02);
    }
    return () => { tween.kill(); };
  }, [active, clone, entryPosition, entryRotation, exitPosition, exitRotation, position, reducedMotion, rotation]);
  const [initialTransform] = useState(() => ({
    position: active ? entryPosition : exitPosition,
    rotation: active ? entryRotation : exitRotation,
    scale: active ? 0.9 : 0.78,
  }));
  return <group ref={groupRef} position={initialTransform.position} rotation={initialTransform.rotation} scale={initialTransform.scale}><primitive object={clone} /></group>;
}

function Snow() {
  const count = useThree((state) => state.size.width <= 768 ? 180 : 520);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const flakes = useMemo(() => Array.from({ length: count }, (_, index) => ({
    x: ((index * 37) % 100) / 100 * 24 - 12,
    y: ((index * 61) % 100) / 100 * 12,
    z: ((index * 17) % 100) / 100 * 18 - 9,
    speed: 0.6 + ((index * 13) % 10) / 12,
    drift: ((index * 7) % 10) / 25,
  })), [count]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, delta) => {
    if (!mesh.current) return;
    flakes.forEach((flake, index) => {
      flake.y -= delta * flake.speed;
      flake.x += Math.sin(flake.y * 0.4 + index) * delta * flake.drift;
      if (flake.y < -1) flake.y = 12;
      if (flake.x > 13) flake.x = -13;
      dummy.position.set(flake.x, flake.y, flake.z);
      dummy.scale.setScalar(index % 7 === 0 ? 0.032 : 0.018);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(index, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}><sphereGeometry args={[1, 5, 5]} /><meshBasicMaterial color="#d8eff4" transparent opacity={0.72} /></instancedMesh>;
}

function Ground() {
  const { viewport } = useThree();
  const mobile = useThree((state) => state.size.width <= 768);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.58, 0]} receiveShadow>
      <planeGeometry args={[Math.max(40, viewport.width * 3), 40]} />
      {mobile
        ? <meshStandardMaterial color="#0b1618" roughness={0.82} metalness={0.38} />
        : <MeshReflectorMaterial blur={[280, 80]} resolution={512} mixBlur={1} mixStrength={1.25} roughness={0.82} depthScale={1.4} minDepthThreshold={0.4} maxDepthThreshold={1.4} color="#0b1618" metalness={0.38} />}
    </mesh>
  );
}

function LightRig({ reducedMotion }: { reducedMotion: boolean }) {
  const coldLeft = useRef<THREE.RectAreaLight>(null);
  const coldRight = useRef<THREE.RectAreaLight>(null);
  const warm = useRef<THREE.PointLight>(null);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += delta;
    if (reducedMotion || elapsed.current > 2.4) return;
    const pulse = elapsed.current > 0.55 && elapsed.current < 0.9 ? 0.25 : 1;
    if (coldLeft.current) coldLeft.current.intensity = 8 * pulse;
    if (coldRight.current) coldRight.current.intensity = 7 * (elapsed.current > 1.1 ? 1 : 0.35);
    if (warm.current) warm.current.intensity = 1.6 * (elapsed.current > 1.5 ? 1 : 0.2);
  });
  return <><ambientLight intensity={0.72} color="#b6d3d8" /><directionalLight color="#c4e8ed" intensity={8} position={[-6, 9, 10]} /><rectAreaLight ref={coldLeft} color="#bcecff" intensity={24} width={9} height={1.2} position={[-3.8, 6.4, -0.2]} rotation={[-Math.PI / 2, 0, 0]} /><rectAreaLight ref={coldRight} color="#d5f5ff" intensity={22} width={9} height={1.2} position={[4.4, 6.4, -0.2]} rotation={[-Math.PI / 2, 0, 0]} /><pointLight ref={warm} color="#ff6338" intensity={5} distance={16} position={[0, 6.5, -4.3]} /><pointLight color="#b7e5ee" intensity={16} distance={24} position={[-5, 3.5, 8]} /></>;
}

const cameraTargets: Record<Section, { position: [number, number, number]; lookAt: [number, number, number] }> = {
  home: { position: [-22, 4.7, 28], lookAt: [0, 2.8, 0] },
  projects: { position: [-15, 4.1, 18], lookAt: [0, 2.2, -0.8] },
  about: { position: [-12.5, 2.4, 15.5], lookAt: [1.0, 0.9, 5.0] },
  contact: { position: [14, 4.8, 29], lookAt: [-4.5, 2.1, -1.5] },
};
const compactContactCamera = {
  position: [3, 5.2, 61],
  lookAt: [1.6, 13, -0.5],
} as const;

function CameraRig({ view, reducedMotion, pointer }: { view: Section; reducedMotion: boolean; pointer: MutableRefObject<{ x: number; y: number }> }) {
  const { camera, invalidate } = useThree();
  const wideHome = useThree((state) => state.size.width >= 1000) && view === "home";
  const compactContact = useThree((state) => state.size.width <= 700) && view === "contact";
  const lookAt = useRef(new THREE.Vector3(...cameraTargets.home.lookAt));
  useEffect(() => {
    const target = compactContact ? compactContactCamera : cameraTargets[view];
    const [cameraX, cameraY, cameraZ] = target.position;
    const [x, y, z] = target.lookAt;
    // Aim higher on wide Home layouts to leave the forecourt below the terminal.
    const lookY = y + (wideHome ? 3.5 : 0);
    if (reducedMotion) {
      camera.position.set(cameraX, cameraY, cameraZ);
      lookAt.current.set(x, lookY, z);
      camera.lookAt(lookAt.current);
      invalidate();
      return;
    }
    gsap.to(camera.position, { x: cameraX, y: cameraY, z: cameraZ, duration: 1.5, ease: "power3.inOut", overwrite: true });
    gsap.to(lookAt.current, { x, y: lookY, z, duration: 1.5, ease: "power3.inOut", overwrite: true });
  }, [camera, compactContact, invalidate, reducedMotion, view, wideHome]);
  useFrame(() => camera.lookAt(lookAt.current.x + (reducedMotion ? 0 : pointer.current.x * 0.18), lookAt.current.y + (reducedMotion ? 0 : pointer.current.y * 0.18), lookAt.current.z));
  return null;
}

function Forecourt() {
  const [jet, camper, machine, barrier, serviceUnit] = useGLTF(
    ["apron", "camper", "vend", "lane-barrier", "service-unit"].map(name => `/models/forecourt/${name}.glb`),
    "/draco/",
  );
  return (
    <group position-y={-0.57} dispose={null}>
      <primitive object={jet.scene} position={[17, 0, -8]} rotation-y={0.94} />
      <primitive object={camper.scene} position={[-3.4, 0, -10.4]} rotation-y={0.35} scale={0.88} />
      <primitive object={machine.scene} position={[5.45, 0, -1.15]} rotation-y={-1.72} />
      <primitive object={barrier.scene} position={[8.8, 0, -3.4]} rotation-y={0.45} />
      <primitive object={serviceUnit.scene} position={[-5.45, 0, -0.2]} rotation-y={-0.45} />
    </group>
  );
}

function Scene({ view, reducedMotion, pointer, onReady }: { view: Section; reducedMotion: boolean; pointer: MutableRefObject<{ x: number; y: number }>; onReady: () => void }) {
  const [showPrototype, setShowPrototype] = useState(view === "projects");
  useEffect(() => {
    const timer = window.setTimeout(onReady, reducedMotion ? 120 : 1050);
    return () => window.clearTimeout(timer);
  }, [onReady, reducedMotion]);
  useEffect(() => {
    if (view === "projects") {
      const frame = window.requestAnimationFrame(() => setShowPrototype(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const timer = window.setTimeout(() => setShowPrototype(false), reducedMotion ? 0 : 1600);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, view]);
  return <><Environment files="/assets/hdri-moonlit_golf.hdr" background={false} /><color attach="background" args={["#030708"]} /><fog attach="fog" args={["#071013", 12, 59]} /><CameraRig view={view} reducedMotion={reducedMotion} pointer={pointer} /><LightRig reducedMotion={reducedMotion} /><Model path="/models/station.glb" name="station" position={[0, -0.35, -1.5]} scale={0.82} /><Model path="/models/car.glb" name="car" position={[2.25, 0.12, 6]} rotation={[0, -0.38, 0]} scale={1.05} />{showPrototype && <ImportedAsset path="/models/extra_glbs/free_sci-fi_vehicle_007_-_public_domain_cc0.glb" targetSize={4.2} position={[-3.6, -0.32, 3.05]} rotation={[0, -Math.PI * 0.5, 0]} active={view === "projects"} reducedMotion={reducedMotion} />}<Suspense fallback={null}><Forecourt /></Suspense><Ground />{!reducedMotion && <Snow />}<EffectComposer multisampling={0}><Bloom luminanceThreshold={0.8} mipmapBlur intensity={0.9} radius={0.62} /><Vignette eskil={false} offset={0.18} darkness={0.84} /><Noise premultiply opacity={0.1} /><ChromaticAberration offset={new THREE.Vector2(0.00045, 0.00045)} radialModulation modulationOffset={0.35} /></EffectComposer><Preload all /></>;
}

function ProjectScreen({ project, index, href, onOpen }: { project: Project; index: number; href: string; onOpen: (event: MouseEvent<HTMLAnchorElement>, slug: string) => void }) {
  return (
    <Html position={[(-3.5 + index * 3.5) * 0.82, 2.15, -1.5 - 1.42 * 0.82]} transform distanceFactor={7}>
      <a className={styles.projectScreen} href={href} onClick={(event) => onOpen(event, project.slug)} tabIndex={-1}>
        <span>{project.code}</span><strong>{project.title}</strong>
        {(project.metric.signLines ?? [project.metric.value]).map((line) => <small key={line}>{line}</small>)}
      </a>
    </Html>
  );
}

type PortfolioSceneProps = {
  view: Section;
  reducedMotion: boolean;
  paused: boolean;
  ready: boolean;
  pointer: MutableRefObject<{ x: number; y: number }>;
  onReady: () => void;
  onProgress: (value: number) => void;
  projectHref: (slug: string) => string;
  onProjectOpen: (event: MouseEvent<HTMLAnchorElement>, slug: string) => void;
};

export default function PortfolioScene({
  view, reducedMotion, paused, ready, pointer, onReady, onProgress, projectHref, onProjectOpen,
}: PortfolioSceneProps) {
  return (
    <Canvas
      frameloop={paused || reducedMotion ? "demand" : "always"}
      dpr={[1, 2]}
      shadows
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5 }}
      camera={{ fov: 35, near: 0.1, far: 100, position: cameraTargets.home.position }}
      onCreated={({ gl }) => gl.domElement.setAttribute("aria-hidden", "true")}
    >
      <Suspense fallback={null}>
        <ProgressReporter onProgress={onProgress} />
        <Scene view={view} reducedMotion={reducedMotion} pointer={pointer} onReady={onReady} />
        {ready && view === "projects" && site.projects.map((item, index) => (
          <ProjectScreen key={item.slug} project={item} index={index} href={projectHref(item.slug)} onOpen={onProjectOpen} />
        ))}
      </Suspense>
    </Canvas>
  );
}
