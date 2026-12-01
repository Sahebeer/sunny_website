"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { site, type Project } from "@site";
import { ModelWorkflow } from "./model-workflow";
import { PortfolioTerminal } from "./portfolio-terminal";
import styles from "./three-portfolio.module.css";

const PortfolioScene = dynamic(() => import("./portfolio-scene"), { ssr: false });
const RunnerGame = dynamic(() => import("./runner-game"), { ssr: false });

type Section = keyof typeof site.world.nav;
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

function AboutContent({ showStill }: { showStill: boolean }) {
  return (
    <div className={styles.contentPlate}>
      <h2 id="about-title">{world.aboutTitle}</h2>
      {about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <div className={styles.workflowInline} data-still={showStill || undefined}><ModelWorkflow /></div>
      <h3>Education</h3>
      <p><strong>{about.education.degree}</strong><br />{about.education.institution} · {about.education.dates}<br />{about.education.details}</p>
      <h3>Technical skills</h3>
      <dl className={styles.specRows}>
        {about.skills.map(({ label, tools }) => <div key={label}><dt>{label}</dt><dd>{tools}</dd></div>)}
      </dl>
      <h3>Achievements</h3>
      <ul className={styles.achievements}>
        {about.achievements.map((achievement) => (
          <li key={achievement.title}>
            <strong>{achievement.title}</strong>
            <p>{achievement.detail}</p>
            {"link" in achievement && <a href={achievement.link}>{achievement.linkLabel}</a>}
          </li>
        ))}
      </ul>
      <h3 className={styles.certificationsTitle}>Certifications</h3>
      <p><strong>{about.training.title}</strong><br />{about.training.detail}</p>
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

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function prefersStillScene() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return window.matchMedia("(max-width: 768px)").matches
    || device.connection?.saveData === true
    || (device.deviceMemory !== undefined && device.deviceMemory <= 4)
    || (device.hardwareConcurrency > 0 && device.hardwareConcurrency <= 4);
}

export function ThreePortfolio() {
  const [started, setStarted] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [preferStill, setPreferStill] = useState(false);
  const [progress, setProgress] = useState(0);
  const [route, setRoute] = useState(readRoute);
  const [gamePromptVisible, setGamePromptVisible] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const sectionRefs = useRef<Partial<Record<Section, HTMLElement | null>>>({});
  const dialogRef = useRef<HTMLDialogElement>(null);
  const projectMarkerLayerRef = useRef<HTMLDivElement>(null!);
  const aboutMarkerLayerRef = useRef<HTMLDivElement>(null!);
  const openerRef = useRef<HTMLElement | null>(null);
  const gameSentinelRef = useRef<HTMLDivElement>(null);
  const gameSectionRef = useRef<HTMLDivElement>(null);
  const gameStartRef = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const showStill = preferStill || reducedMotion;
  const ready = sceneReady || (started && showStill);
  const { view, project } = route;
  const activeProject = site.projects.find((item) => item.slug === project);
  const markReady = useCallback(() => setSceneReady(true), []);

  function startPortfolio() {
    setPreferStill(prefersStillScene() || reducedMotion);
    setStarted(true);
  }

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
        {started && (showStill ? (
          <picture className={styles.stillScene}>
            <source media="(max-width: 768px)" srcSet={world.staticScene.compact} />
            <Image src={world.staticScene.wide} width={1152} height={720} alt="" unoptimized loading="eager" />
          </picture>
        ) : (
          <PortfolioScene
            view={view}
            paused={gameOpen || hidden}
            reducedMotion={reducedMotion}
            ready={ready}
            pointer={pointer}
            onReady={markReady}
            onProgress={setProgress}
            markerLayer={view === "about" ? aboutMarkerLayerRef : projectMarkerLayerRef}
            projectHref={(slug) => routeUrl("projects", slug)}
            onProjectOpen={openProject}
          />
        ))}
      </div>
      <Boot started={started} progress={progress} onStart={startPortfolio} ready={ready} />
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
                      <small>{"recognition" in item ? item.recognition : `${item.metric.value} · ${item.metric.label}`}</small>
                      {showStill && item.sceneThumbnail && (
                        <Image className={styles.projectThumbnail} src={item.sceneThumbnail} width={196} height={136} alt="" unoptimized />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div ref={projectMarkerLayerRef} className={styles.sceneMarkerLayer} />
          </section>

          <section className={`${styles.station} ${styles.aboutStation}`} ref={(element) => { sectionRefs.current.about = element; }} tabIndex={-1} aria-labelledby="about-title">
            <AboutContent showStill={showStill} />
            <div ref={aboutMarkerLayerRef} className={styles.sceneMarkerLayer} />
          </section>

          <section className={`${styles.station} ${styles.contactStation}`} ref={(element) => { sectionRefs.current.contact = element; }} tabIndex={-1} aria-labelledby="contact-title">
            <ContactContent />
            <footer ref={gameSentinelRef} className={styles.serviceExit}>
              {gamePromptVisible && <span>{site.miniGame.prompt}</span>}
              {!gameOpen && <button type="button" className={styles.action} onClick={() => setGameOpen(true)}>{site.miniGame.openLabel}</button>}
              <a className={styles.action} href="/credits/">{world.modelCreditsLabel}</a>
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

