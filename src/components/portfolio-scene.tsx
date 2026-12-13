"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Environment, Html, useGLTF, useProgress, useTexture } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type MutableRefObject, type RefObject } from "react";
import { site } from "@site";
import { ModelWorkflow } from "./model-workflow";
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

function Model({ path, name, ...props }: {
  path: string;
  name: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const { scene } = useGLTF(path, "/draco/");
  const model = useMemo(() => {
    const next = scene.clone(true);
    next.name = name;
    next.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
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
  return <primitive object={model} {...props} />;
}

function ProjectCar({ active, showPreview, reducedMotion, ...previews }: ProjectPreviewProps & {
  active: boolean;
  showPreview: boolean;
  reducedMotion: boolean;
}) {
  const { scene } = useGLTF("/models/extra_glbs/free_sci-fi_vehicle_007_-_public_domain_cc0.glb", "/draco/");
  const { model, materials } = useMemo(() => {
    const model = scene.clone(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 4.2 / Math.max(size.x, size.z, 0.001);
    const normalized = new THREE.Group();
    normalized.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
    normalized.scale.setScalar(scale);
    normalized.add(model);

    const materials: THREE.Material[] = [];
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const source = Array.isArray(object.material) ? object.material : [object.material];
      const copies = source.map((material) => {
        const copy = material.clone();
        copy.transparent = true;
        copy.opacity = 0;
        normalizeTextureChannels(copy);
        materials.push(copy);
        return copy;
      });
      object.material = Array.isArray(object.material) ? copies : copies[0];
    });
    return { model: normalized, materials };
  }, [scene]);
  const position = useForecourtPosition(active ? projectsPrototypePosition : parkedPrototypePosition, reducedMotion, parkedPrototypePosition);

  useEffect(() => () => {
    materials.forEach((material) => material.dispose());
  }, [materials]);

  useLayoutEffect(() => {
    if (reducedMotion) {
      gsap.set(materials, { opacity: Number(active) });
      return;
    }
    const fade = gsap.to(materials, { opacity: Number(active), duration: 0.45, ease: "power2.out" });
    return () => { fade.kill(); };
  }, [active, materials, reducedMotion]);

  return (
    <group {...position}>
      <group rotation-y={-Math.PI * 0.5}><primitive object={model} /></group>
      {showPreview && <ProjectPreview slug="kora" position={[0, 1.55, 0]} {...previews} />}
    </group>
  );
}

function Snow({ lowPower }: { lowPower: boolean }) {
  const count = useThree((state) => (state.size.width <= 768 || lowPower ? 140 : 320));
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
    const step = Math.min(delta, 0.05);
    flakes.forEach((flake, index) => {
      flake.y -= step * flake.speed;
      flake.x += Math.sin(flake.y * 0.4 + index) * step * flake.drift;
      if (flake.y < -1) flake.y = 12;
      if (flake.x > 13) flake.x = -13;
      dummy.position.set(flake.x, flake.y, flake.z);
      dummy.scale.setScalar(index % 7 === 0 ? 0.032 : 0.018);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(index, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}><sphereGeometry args={[1, 4, 3]} /><meshBasicMaterial color="#d8eff4" transparent opacity={0.72} /></instancedMesh>;
}

function Ground() {
  const { viewport } = useThree();
  const sourceAsphalt = useTexture("/images/asphalt-ground.webp");
  const asphalt = useMemo(() => {
    const texture = sourceAsphalt.clone();
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(12, 12);
    texture.anisotropy = 4;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, [sourceAsphalt]);
  useEffect(() => () => asphalt.dispose(), [asphalt]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.58, 0]}>
      <planeGeometry args={[Math.max(48, viewport.width * 3), 48]} />
      <meshStandardMaterial map={asphalt} color="#3a4d52" roughness={0.68} metalness={0.22} envMapIntensity={0.9} />
    </mesh>
  );
}

function LightRig({ reducedMotion, projects }: { reducedMotion: boolean; projects: boolean }) {
  const coldLeft = useRef<THREE.PointLight>(null);
  const coldRight = useRef<THREE.PointLight>(null);
  const warm = useRef<THREE.PointLight>(null);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += delta;
    if (reducedMotion || elapsed.current > 2.4) return;
    const pulse = elapsed.current > 0.55 && elapsed.current < 0.9 ? 0.25 : 1;
    if (coldLeft.current) coldLeft.current.intensity = 18 * pulse;
    if (coldRight.current) coldRight.current.intensity = 16 * (elapsed.current > 1.1 ? 1 : 0.35);
    if (warm.current) warm.current.intensity = 5 * (elapsed.current > 1.5 ? 1 : 0.2);
  });
  return (
    <>
      <ambientLight intensity={0.78} color="#b6d3d8" />
      <directionalLight color="#c4e8ed" intensity={projects ? 6.2 : 8} position={[-6, 9, 10]} />
      <pointLight ref={coldLeft} color="#bcecff" intensity={18} distance={22} decay={2} position={[-3.8, 6.2, -0.2]} />
      <pointLight ref={coldRight} color="#d5f5ff" intensity={16} distance={22} decay={2} position={[4.4, 6.2, -0.2]} />
      <pointLight ref={warm} color="#ff6338" intensity={5} distance={16} position={[0, 6.5, -4.3]} />
      <pointLight color="#b7e5ee" intensity={16} distance={24} position={[-5, 3.5, 8]} />
    </>
  );
}

const cameraTargets: Record<Section, { position: [number, number, number]; lookAt: [number, number, number] }> = {
  home: { position: [-22, 4.7, 28], lookAt: [0, 2.8, 0] },
  projects: { position: [-18, 4.5, 23], lookAt: [1.7, 2.28, 0.4] },
  about: { position: [-12, 2.65, 14], lookAt: [-0.5, 1.2, 5] },
  contact: { position: [14, 4.8, 29], lookAt: [-4.5, 2.1, -1.5] },
};
const compactContactCamera = {
  position: [3, 5.2, 61],
  lookAt: [1.6, 13, -0.5],
} as const;
const carPosition: THREE.Vector3Tuple = [2.25, 0.12, 6];
// The car body sits behind the GLB's origin. Align the callout above its roof.
const carWorkflowPosition: THREE.Vector3Tuple = [carPosition[0] - 0.79, carPosition[1] + 2.43, carPosition[2] + 1.98];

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

type Point = [number, number, number];

const forecourtOrigin: Point = [0, 0, 0];
const projectsApronPosition: Point = [5.2, 0, 0];
const parkedMechPosition: Point = [-5.45, 0, -0.2];
const projectsMechPosition: Point = [-8.65, 0, 4];
const parkedVendingPosition: Point = [5.45, 0, -1.15];
const projectsVendingPosition: Point = [-5.8, 0, 4.9];
const parkedPrototypePosition: Point = [-3.6, -0.32, 3.05];
const projectsPrototypePosition: Point = [-1.25, -0.32, 4.3];
const projectsPorschePosition: Point = [0.4, -0.08, 6.35];
const forecourtMoveSeconds = 0.55;
const porscheMoveSeconds = 0.8;

type ProjectPreviewProps = Pick<PortfolioSceneProps, "markerLayer" | "projectHref" | "onProjectOpen">;

function useForecourtPosition(target: Point, reducedMotion: boolean, start = target, duration = forecourtMoveSeconds) {
  const ref = useRef<THREE.Group>(null);
  const [initialPosition] = useState(reducedMotion ? target : start);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const [x, y, z] = target;
    if (reducedMotion) {
      ref.current.position.set(x, y, z);
      return;
    }
    const move = gsap.to(ref.current.position, { x, y, z, duration, ease: "power2.inOut" });
    return () => { move.kill(); };
  }, [duration, reducedMotion, target]);

  return { ref, position: initialPosition };
}

function Porsche({ view, reducedMotion }: { view: Section; reducedMotion: boolean }) {
  const target = view === "projects" ? projectsPorschePosition : carPosition;
  const position = useForecourtPosition(target, reducedMotion, carPosition, porscheMoveSeconds);
  return (
    <group {...position}>
      <Model path="/models/car.glb" name="car" rotation={[0, -0.38, 0]} scale={1.05} />
    </group>
  );
}

function ProjectPreview({ slug, position, markerLayer, projectHref, onProjectOpen }: ProjectPreviewProps & { slug: string; position: Point }) {
  const project = site.projects.find((item) => item.slug === slug);
  if (!project) return null;
  return (
    <Html center position={position} portal={markerLayer}>
      <a className={styles.projectScreen} data-project-preview={slug} href={projectHref(slug)} aria-haspopup="dialog" onClick={(event) => onProjectOpen(event, slug)}>
        {project.title}<span aria-hidden="true">↗</span>
      </a>
    </Html>
  );
}

function Forecourt({ view, ready, reducedMotion, ...previews }: ProjectPreviewProps & Pick<PortfolioSceneProps, "view" | "ready" | "reducedMotion">) {
  const [jet, barrier, camper, serviceUnit, vending] = useGLTF(
    ["apron", "lane-barrier", "camper", "service-unit", "vend"].map(name => `/models/forecourt/${name}.glb`),
    "/draco/",
  );
  const projects = view === "projects";
  const apron = useForecourtPosition(projects ? projectsApronPosition : forecourtOrigin, reducedMotion);
  const mechPosition = useForecourtPosition(projects ? projectsMechPosition : parkedMechPosition, reducedMotion);
  const vendingPosition = useForecourtPosition(projects ? projectsVendingPosition : parkedVendingPosition, reducedMotion);

  return (
    <group position-y={-0.57} dispose={null}>
      <group {...apron}>
        <primitive object={jet.scene} position={[17, 0, -8]} rotation-y={0.94} />
        <primitive object={barrier.scene} position={[8.8, 0, -3.4]} rotation-y={0.45} />
      </group>
      <primitive object={camper.scene} position={[-3.4, 0, -10.4]} rotation-y={0.35} scale={0.83} />
      <group {...mechPosition}>
        <primitive object={serviceUnit.scene} rotation-y={-0.45} />
        {ready && projects && <ProjectPreview slug="agrinexus" position={[0, 2.94, 0]} {...previews} />}
      </group>
      <group {...vendingPosition}>
        <primitive object={vending.scene} rotation-y={-1.72} />
        {ready && projects && <ProjectPreview slug="ecosnap" position={[0, 2.58, 0]} {...previews} />}
      </group>
    </group>
  );
}

function Scene({ view, ready, reducedMotion, lowPower, pointer, onReady, ...previews }: Omit<PortfolioSceneProps, "paused" | "onProgress"> & { lowPower: boolean }) {
  const projects = view === "projects";
  const showProjectPreviews = ready && projects;
  const [showPrototype, setShowPrototype] = useState(projects);
  useEffect(() => {
    const timer = window.setTimeout(onReady, reducedMotion ? 120 : 650);
    return () => window.clearTimeout(timer);
  }, [onReady, reducedMotion]);
  useEffect(() => {
    if (projects) {
      const frame = window.requestAnimationFrame(() => setShowPrototype(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const timer = window.setTimeout(() => setShowPrototype(false), reducedMotion ? 0 : forecourtMoveSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [projects, reducedMotion]);
  return (
    <>
      <Environment files="/assets/hdri-moonlit_golf.hdr" background={false} />
      <color attach="background" args={["#030708"]} />
      <fog attach="fog" args={["#071013", 12, 59]} />
      <CameraRig view={view} reducedMotion={reducedMotion} pointer={pointer} />
      <LightRig reducedMotion={reducedMotion} projects={projects} />
      <Model path="/models/station.glb" name="station" position={[0, -0.35, -1.5]} scale={0.82} />
      <Porsche view={view} reducedMotion={reducedMotion} />
      {ready && view === "about" && (
        <Html center position={carWorkflowPosition} portal={previews.markerLayer}>
          <div className={styles.workflowMarker}><ModelWorkflow /></div>
        </Html>
      )}
      {(projects || showPrototype) && (
        <Suspense fallback={null}>
          <ProjectCar active={projects} showPreview={showProjectPreviews} reducedMotion={reducedMotion} {...previews} />
        </Suspense>
      )}
      <Suspense fallback={null}>
        <Forecourt view={view} ready={ready} reducedMotion={reducedMotion} {...previews} />
      </Suspense>
      <Suspense fallback={null}>
        <Ground />
      </Suspense>
      {!reducedMotion && <Snow lowPower={lowPower} />}
      {!lowPower && (
        <EffectComposer multisampling={0}>
          <Bloom luminanceThreshold={0.82} mipmapBlur intensity={0.85} radius={0.58} />
        </EffectComposer>
      )}
    </>
  );
}

function detectLowPowerGpu(gl: THREE.WebGLRenderer) {
  try {
    const ctx = gl.getContext();
    const ext = ctx.getExtension("WEBGL_debug_renderer_info");
    const renderer = ext ? String(ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? "") : "";
    return /swiftshader|llvmpipe|software|mesa|intel.*uhd|intel.*hd graphics/i.test(renderer);
  } catch {
    return false;
  }
}

type PortfolioSceneProps = {
  view: Section;
  reducedMotion: boolean;
  paused: boolean;
  ready: boolean;
  pointer: MutableRefObject<{ x: number; y: number }>;
  onReady: () => void;
  onProgress: (value: number) => void;
  markerLayer: RefObject<HTMLElement>;
  projectHref: (slug: string) => string;
  onProjectOpen: (event: MouseEvent<HTMLAnchorElement>, slug: string) => void;
};

export default function PortfolioScene({
  paused, onProgress, ...sceneProps
}: PortfolioSceneProps) {
  const [lowPower, setLowPower] = useState(false);
  return (
    <>
      <ProgressReporter onProgress={onProgress} />
      <Canvas
        frameloop={paused || sceneProps.reducedMotion ? "demand" : "always"}
        dpr={lowPower ? [1, 1] : [1, 1.5]}
        gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5 }}
        camera={{ fov: 35, near: 0.1, far: 100, position: cameraTargets.home.position }}
        onCreated={({ gl }) => {
          gl.domElement.setAttribute("aria-hidden", "true");
          if (detectLowPowerGpu(gl)) setLowPower(true);
        }}
      >
        <Suspense fallback={null}>
          <Scene {...sceneProps} lowPower={lowPower} />
        </Suspense>
      </Canvas>
    </>
  );
}
