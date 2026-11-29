"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { Environment, Html, MeshReflectorMaterial, Preload, useGLTF, useProgress } from "@react-three/drei";
import gsap from "gsap";
import dynamic from "next/dynamic";
import * as THREE from "three";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type MutableRefObject } from "react";
import { site, type Project } from "@site";
import { PortfolioTerminal } from "./portfolio-terminal";
import styles from "./three-portfolio.module.css";

const RunnerGame = dynamic(() => import("./runner-game"), { ssr: false });

type Section = "home" | "projects" | "about" | "contact";
type Route = { view: Section; project: string | null };
type RouteState = Route & { portfolioRoute: true; scrollY: number; openedFromPortfolio: boolean };

const sections: Section[] = ["home", "projects", "about", "contact"];
const { profile, about, world } = site;

function readRoute(): Route {
  if (typeof window === "undefined") return { view: "home", project: null };
  const params = new URLSearchParams(window.location.search);
  const view = params.get("view");
  const rawProject = params.get("project");
  const project = site.projects.find((item) => item.slug === rawProject)?.slug ?? null;
  return {
    view: project ? "projects" : sections.find((section) => section === view) ?? "home",
    project,
  };
}

function routeUrl(view: Section, project: string | null = null) {
  const params = new URLSearchParams();
  if (view !== "home") params.set("view", view);
  if (project) params.set("project", project);
  const query = params.toString();
  return `${window.location.pathname}${query ? `?${query}` : ""}`;
}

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

function AboutContent() {
  return (
    <div className={styles.contentPlate}>
      <h2 id="about-title">{world.aboutTitle}</h2>
      {about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <h3>Education</h3>
      <p><strong>{about.education.degree}</strong><br />{about.education.institution} · {about.education.dates}<br />{about.education.details}</p>
      <h3>Technical skills</h3>
      <dl className={styles.specRows}>
        {about.skills.map(({ label, tools }) => <div key={label}><dt>{label}</dt><dd>{tools}</dd></div>)}
      </dl>
      <h3>Achievements &amp; training</h3>
      <ul className={styles.achievements}>
        {about.achievements.map((achievement) => (
          <li key={achievement.title}>
            <strong>{achievement.title}</strong>
            <p>{achievement.detail}</p>
            {"link" in achievement && <a href={achievement.link}>{achievement.linkLabel}</a>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ContactContent() {
  return (
    <div className={styles.contentPlate}>
      <h2 id="contact-title">{world.contactTitle}</h2>
      <p>{world.contactNote}</p>
      <dl className={styles.specRows}>
        <div><dt>Email</dt><dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd></div>
        <div><dt>GitHub</dt><dd><a href={profile.github}>Sahebeer</a></dd></div>
        <div><dt>LinkedIn</dt><dd><a href={profile.linkedin}>{profile.fullName}</a></dd></div>
        <div><dt>Resume</dt><dd><a href={profile.resumeUrl} download>Download resume (PDF)</a></dd></div>
      </dl>
    </div>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  return (
    <>
      <p>{project.summary}</p>
      <a className={styles.action} href={project.repository}>View {project.title} on GitHub</a>
      <dl className={styles.specRows}>
        <div><dt>Role</dt><dd>{project.role}</dd></div>
        <div><dt>Period</dt><dd>{project.year}</dd></div>
        <div><dt>Status</dt><dd>{project.status}</dd></div>
        {project.stack.length > 0 && <div><dt>Stack</dt><dd>{project.stack.join(" / ")}</dd></div>}
      </dl>
      {project.problem && <><h3>Problem</h3><p>{project.problem}</p></>}
      {project.contributions.length > 0 && (
        <>
          <h3>What I built</h3>
          <ul>{project.contributions.map((contribution) => <li key={contribution}>{contribution}</li>)}</ul>
        </>
      )}
      <h3>Results</h3>
      <p>{project.evidence}</p>
      {project.limits && <><h3>Known limits</h3><p>{project.limits}</p></>}
    </>
  );
}

function ProjectScreen({ project, index, onOpen }: { project: Project; index: number; onOpen: (event: MouseEvent<HTMLAnchorElement>, slug: string) => void }) {
  return (
    <Html position={[(-3.5 + index * 3.5) * 0.82, 2.15, -1.5 - 1.42 * 0.82]} transform distanceFactor={7}>
      <a className={styles.projectScreen} href={routeUrl("projects", project.slug)} onClick={(event) => onOpen(event, project.slug)} tabIndex={-1}>
        <span>{project.code}</span><strong>{project.title}</strong>
        {(project.metric.signLines ?? [project.metric.value]).map((line) => <small key={line}>{line}</small>)}
      </a>
    </Html>
  );
}

function Boot({ started, progress, onStart, ready }: { started: boolean; progress: number; onStart: () => void; ready: boolean }) {
  if (ready) return null;
  return (
    <div className={`${styles.boot} ${started ? styles.bootLoading : ""}`}>
      <div className={styles.bootInner}>
        <h1>{world.bootTitle}</h1>
        <p>{world.bootBody}</p>
        {started ? (
          <div className={styles.bootProgress} role="progressbar" aria-label="Loading scene" aria-valuenow={progress}>
            <div><span>Loading scene</span><strong>{progress}%</strong></div>
            <i><b style={{ width: `${progress}%` }} /></i>
          </div>
        ) : <button className={styles.action} type="button" onClick={onStart}>{world.bootAction}</button>}
      </div>
    </div>
  );
}

export function ThreePortfolio() {
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [route, setRoute] = useState(readRoute);
  const [gamePromptVisible, setGamePromptVisible] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const sectionRefs = useRef<Partial<Record<Section, HTMLElement | null>>>({});
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const gameSentinelRef = useRef<HTMLDivElement>(null);
  const gameSectionRef = useRef<HTMLDivElement>(null);
  const gameStartRef = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { view, project } = route;
  const activeProject = site.projects.find((item) => item.slug === project);
  const markReady = useCallback(() => setReady(true), []);

  function scrollToView(nextView: Section) {
    const section = sectionRefs.current[nextView];
    if (section) window.scrollTo({ top: section.offsetTop, behavior: "instant" });
  }

  function storeRoute(next: Route, method: "pushState" | "replaceState", openedFromPortfolio = false) {
    const state: RouteState = { ...next, portfolioRoute: true, scrollY: window.scrollY, openedFromPortfolio };
    window.history[method](state, "", routeUrl(next.view, next.project));
  }

  useLayoutEffect(() => {
    if (!ready) return;
    const initial = readRoute();
    window.history.scrollRestoration = "manual";
    scrollToView(initial.view);
    storeRoute(initial, "replaceState");
    if (!initial.project) sectionRefs.current[initial.view]?.focus({ preventScroll: true });
    function onPop(event: PopStateEvent) {
      const next = readRoute();
      setRoute(next);
      const scrollY = event.state?.scrollY;
      if (typeof scrollY === "number") window.scrollTo({ top: scrollY, behavior: "instant" });
      else scrollToView(next.view);
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [ready]);

  useEffect(() => {
    if (!ready || project || gameOpen) return;
    function onScroll() {
      if (window.history.state?.project) return;
      const midpoint = window.scrollY + window.innerHeight * 0.48;
      const nextView = sections.reduce<Section>((current, section) => (
        (sectionRefs.current[section]?.offsetTop ?? Infinity) <= midpoint ? section : current
      ), "home");
      if (nextView === view) return;
      const next = { view: nextView, project: null };
      storeRoute(next, "replaceState");
      setRoute(next);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ready, project, view, gameOpen]);

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      pointer.current.x = event.clientX / window.innerWidth * 2 - 1;
      pointer.current.y = -(event.clientY / window.innerHeight * 2 - 1);
    }
    function onVisibility() { setHidden(document.hidden); }
    onVisibility();
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const sentinel = gameSentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => setGamePromptVisible(entry.isIntersecting && !gameOpen));
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [gameOpen, ready]);

  useEffect(() => {
    const gameSection = gameSectionRef.current;
    if (!gameOpen || !gameSection) return;
    gameStartRef.current = window.scrollY;
    const observer = new ResizeObserver(() => {
      if (!gameSection.offsetHeight) return;
      gameSection.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
      observer.disconnect();
    });
    observer.observe(gameSection);
    function onScroll() {
      if (window.scrollY + window.innerHeight < gameStartRef.current) setGameOpen(false);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [gameOpen, reducedMotion]);

  useLayoutEffect(() => {
    if (!ready) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeProject) {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
      const opener = openerRef.current;
      if (opener?.isConnected && opener.offsetWidth) opener.focus({ preventScroll: true });
      else sectionRefs.current.projects?.focus({ preventScroll: true });
      openerRef.current = null;
    }
  }, [activeProject, ready]);

  function navigate(nextView: Section) {
    setGameOpen(false);
    const next = { view: nextView, project: null };
    if (nextView !== view || project) {
      storeRoute(route, "replaceState");
      scrollToView(nextView);
      storeRoute(next, "pushState");
    } else {
      scrollToView(nextView);
    }
    setRoute(next);
    sectionRefs.current[nextView]?.focus({ preventScroll: true });
  }

  function openProject(event: MouseEvent<HTMLAnchorElement>, slug: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openerRef.current = event.currentTarget;
    storeRoute(route, "replaceState");
    const next: Route = { view: "projects", project: slug };
    storeRoute(next, "pushState", true);
    setRoute(next);
  }

  function closeProject() {
    if (window.history.state?.openedFromPortfolio) {
      window.history.back();
      return;
    }
    const next: Route = { view: "projects", project: null };
    storeRoute(next, "replaceState");
    setRoute(next);
  }

  return (
    <main className={styles.world}>
      <div className={styles.canvas}>
        {started && (
          <Canvas
            frameloop={gameOpen || hidden || reducedMotion ? "demand" : "always"}
            dpr={[1, 2]}
            shadows
            gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5 }}
            camera={{ fov: 35, near: 0.1, far: 100, position: cameraTargets.home.position }}
            onCreated={({ gl }) => gl.domElement.setAttribute("aria-hidden", "true")}
          >
            <Suspense fallback={null}>
              <ProgressReporter onProgress={setProgress} />
              <Scene view={view} reducedMotion={reducedMotion} pointer={pointer} onReady={markReady} />
              {ready && view === "projects" && site.projects.map((item, index) => (
                <ProjectScreen key={item.slug} project={item} index={index} onOpen={openProject} />
              ))}
            </Suspense>
          </Canvas>
        )}
      </div>
      <Boot started={started} progress={progress} onStart={() => setStarted(true)} ready={ready} />
      {ready && (
        <>
          <header className={styles.header}>
            <span className={styles.headerTitle}>{site.navigation.headerTitle}</span>
            <nav aria-label="Primary navigation">
              {sections.map((item) => (
                <button key={item} type="button" aria-current={item === view ? "location" : undefined} onClick={() => navigate(item)}>
                  {world.nav[item]}
                </button>
              ))}
            </nav>
            <span className={styles.status}>{profile.location}</span>
          </header>

          <section className={`${styles.station} ${styles.homeStation}`} ref={(element) => { sectionRefs.current.home = element; }} tabIndex={-1} aria-labelledby="portfolio-name">
            <div className={styles.identity}>
              <p className={styles.profileLabel}>{profile.heroLabel}</p>
              <h1 id="portfolio-name">{profile.name}</h1>
              <p className={styles.statement}>{profile.statement}</p>
              <p className={styles.availability}>{profile.availability}</p>
              <div className={styles.actions}>
                <button type="button" className={styles.action} onClick={() => navigate("projects")}>View projects</button>
                <a className={styles.action} href={profile.resumeUrl} download>Download resume (PDF)</a>
              </div>
            </div>
            <section className={styles.homeWorkbench} aria-labelledby="workbench-title">
              <div className={styles.workingStack}>
                <h2 id="workbench-title">Working stack</h2>
                <ul className={styles.stackList}>{about.techStack.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <PortfolioTerminal />
            </section>
          </section>

          <section className={`${styles.station} ${styles.projectsStation}`} ref={(element) => { sectionRefs.current.projects = element; }} tabIndex={-1} aria-labelledby="projects-title">
            <div className={styles.contentPlate}>
              <h2 id="projects-title">{world.projectsTitle}</h2>
              <p>{world.projectsNote}</p>
              <ul className={styles.projectList}>
                {site.projects.map((item) => (
                  <li key={item.slug}>
                    <a href={routeUrl("projects", item.slug)} onClick={(event) => openProject(event, item.slug)}>
                      <span className={styles.eyebrow}>{item.code} · {item.status}</span>
                      <strong>{item.title}</strong>
                      <span>{item.summary}</span>
                      <small>{item.metric.value} · {item.metric.label}</small>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={`${styles.station} ${styles.aboutStation}`} ref={(element) => { sectionRefs.current.about = element; }} tabIndex={-1} aria-labelledby="about-title">
            <AboutContent />
          </section>

          <section className={`${styles.station} ${styles.contactStation}`} ref={(element) => { sectionRefs.current.contact = element; }} tabIndex={-1} aria-labelledby="contact-title">
            <ContactContent />
            <footer ref={gameSentinelRef} className={styles.serviceExit}>
              {gamePromptVisible && <span>{site.miniGame.prompt}</span>}
              {!gameOpen && <button type="button" className={styles.action} onClick={() => setGameOpen(true)}>{site.miniGame.openLabel}</button>}
            </footer>
          </section>
          {gameOpen && <div ref={gameSectionRef} className={styles.gameMount}><RunnerGame onClose={() => setGameOpen(false)} /></div>}
          <dialog
            className={styles.panel}
            ref={dialogRef}
            aria-labelledby="project-panel-title"
            onCancel={(event) => { event.preventDefault(); closeProject(); }}
            onClick={(event) => { if (event.target === event.currentTarget) closeProject(); }}
          >
            {activeProject && (
              <article className={styles.panelBody}>
                <header className={styles.panelHeader}>
                  <span>{world.projectsTitle} / {activeProject.code}</span>
                  <button type="button" onClick={closeProject} aria-label={world.closeLabel} autoFocus>×</button>
                </header>
                <h2 id="project-panel-title">{activeProject.title}</h2>
                <ProjectDetails project={activeProject} />
                <button type="button" className={styles.action} onClick={closeProject}>{world.backLabel}</button>
              </article>
            )}
          </dialog>
        </>
      )}
    </main>
  );
}

