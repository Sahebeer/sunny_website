# Build decisions

- The cinematic night gas station is the primary portfolio surface. The previous Three.js primitive scene is retired instead of being incrementally decorated.
- Poly Haven is the source for downloaded lighting and material references because its public assets are CC0 and can be refreshed by a repeatable script.
- The station and car are authored as GLB assets by Blender. Three.js is reserved for loading, lighting, camera choreography, post-processing, and explicitly requested particles/reflection effects.
- The visual system is deliberately narrow: near-black ground, cold fluorescent light, one warm orange canopy line, and a left/front wedge-car silhouette.
- The route is still content-driven through `src/content/site.ts`; demo fallbacks are allowed only where the current owner content is still bracketed.
- Blender source sketches use Y as the design-height axis, so the export pipeline applies a documented X-axis rotation before GLB export to present the assets upright in the Y-up web runtime.
- Review rounds 1–6 were kept as evidence. The current build is functional and visually coherent, but the generated car/station meshes remain the largest gap to a true award-site finish.
- The bottom-of-page game is a separate lazy-mounted R3F canvas. It reuses the dedicated car GLB, permits primitive road/obstacle geometry because that is the requested gameplay layer, pauses the main scene while active, and stores only the best score in localStorage.
- The car remains stock-material at runtime by owner request; the loader only normalizes invalid GLB texture channels so the supplied asset renders without shader errors.
- Extra asset review: the lightweight sci-fi vehicle is staged only on Projects as a secondary parked object. The 47 MB bus was tested in the scene and removed because its campsite diorama overwhelmed the station; the 61 MB traffic pack, 29 MB jet, and 383 MB mech remain excluded because they are either off-language or materially harmful to the scene's loading budget. Only the selected 398 KB vehicle is shipped; the other owner-supplied files stay outside the commit.
- The selected prototype vehicle is normalized at runtime, grounded on the reflective floor, scaled to read as a real secondary vehicle, and rotated to a front-left three-quarter presentation so its nose and lamps are visible instead of its rear.
- The Projects prototype now remains mounted for 900ms during navigation, lifting and drifting out with a yaw before unmounting; this preserves the focus shift to the stock car without an abrupt disappearance.
- Reconstructed the supplied one-page LaTeX resume as `output/Sahebjot_Singh_Bandeshah_Resume.tex` from its embedded PDF text layer and rendered layout. The original `.tex` source and profile URLs were not embedded in the PDF, so the visible LinkedIn/GitHub labels remain unlinked.

### Forecourt scenery

- Five stationary GLBs share world coordinates across all four camera views. The MiG sits on the rear apron at a twelve-unit span. The camper occupies a separate turnout behind the pumps. The vending machine faces the forecourt, and a concrete barrier marks the apron entrance.
- The T200's torso, legs and fittings form a retired service machine alongside the Projects bay. The car's departure lane stays open. During review the poster case bloomed into a white rectangle, so the concrete barrier took its place.
- The Blender bake reads the four original downloads from the repository's local `extra_glbs/` folder. The static export contains the reduced meshes with WebP textures and a local Draco decoder. Embedded source credits are recorded in `public/model-credits.md`.
- Created an academic Environmental Management exam-answer PDF as a separate deliverable; preserved the website code and used the attached six-module notes as the primary source, with clearly identified official supplementary references for gaps and current-standard context.

### Personalized portfolio

- The live portfolio uses the owner-approved applied AI and ML positioning and the latest resume. AgriNexus, EcoSnap, and Kora have shareable project URLs. Kora also appears under About achievements.
- The four stops are regular document sections over the shared canvas. Projects are also reachable from an HTML list, and the case-study dialog participates in browser history.
- The public resume is derived from the owner’s PDF with the contact line rebuilt without the phone number. The original is kept outside the static export.
- The intro and Home lead with Sahebjot’s name. The header keeps its centered navigation and location without a second name label.
- Home identifies Sahebjot as an IT fresher in acid green and describes what he wants to learn about applied AI and model evaluation.
- Home opens an interactive, simulated terminal on the full AgriNexus evaluation. Commands read portfolio data and virtual files locally. The header uses “Portfolio Website” as its label.
- On laptop and desktop layouts the terminal sits lower on the right side of Home. The Home camera keeps the forecourt visible beneath it. Review includes 1366×768 by default and checks placement and command input visibility at laptop sizes.

### Ranked portfolio fixes

- AgriNexus metrics share a sourced data file. The PlantDoc result remains visible with the split marked unverified.
- The portfolio renders static scenery on compact, reduced-motion and low-power visits. The interactive desktop scene loads after Start.
- The Contact footer credits verified third-party models. The current car and station exports need provenance, and the asset inventory and replacement decisions are tracked in FIX.md.

### Interactive project displays

- The optimized T200 Dieselpunk Mech represents AgriNexus, the vending machine represents EcoSnap, and the cyberpunk car represents Kora. Floating labels move with each display and use the existing project routes and dialogs.
- Entering Projects brings the three displays in front of the canopy. The T200 and vending machine return to their parked positions on exit. The cyberpunk car glides back toward its earlier spot and fades as it exits. The fuel pumps stay under the canopy.
- The rear apron and barrier ease right on Projects to clear the foreground display area.
- The compact and reduced-motion layouts use stills and project thumbnails captured from the rendered scene.
- About is titled Readme.md. Its workflow plate sits above the center of the car body and moves inline in the compact and reduced-motion layouts.

### Performance and asset optimization

- Hero GLBs were optimized via `scripts/blender/optimize_hero_glbs.py` (originals preserved locally in `extra_glbs/originals/`): `car.glb` reduced from 20.85 MB (118 meshes, 369k tris, 233 PNGs) to 2.3 MB (1 mesh, 48k tris, 107 deduplicated WebP textures); `station.glb` reduced from 9.44 MB (178 meshes, 314 PNGs) to 1.3 MB (4 style-bucketed meshes, 194 deduplicated WebP textures); `free_sci-fi_vehicle_007` Draco-compressed from 399 KB to 84 KB.
- Resized `public/assets/hdri-moonlit_golf.hdr` from 6.7 MB to 414 KB (512×256) for fast PMREM lighting without main-thread stalls, and moved ~42 MB of unused Blender-only `.jpg` maps out of `public/assets/` into `extra_glbs/source-textures/`.
- Replaced the real-time planar `MeshReflectorMaterial` ground (which doubled full-scene rendering every frame) with a tileable CC0 Poly Haven asphalt texture (`public/images/asphalt-ground.webp`, 95 KB) on a standard PBR ground plane, per owner direction.
- Removed blocking `<Preload all />`, unused canvas/mesh shadow flags, `RectAreaLight` LTC passes, and 3 redundant WebGL postprocessing passes (moving the vignette to CSS `.canvas::after`), routed all `useGLTF` calls through the local `/draco/` decoder, capped `dpr` at `[1, 1.5]` (and `[1, 1]` with Bloom disabled on software/integrated Intel HD/UHD GPUs), and replaced `RunnerGame`'s per-frame `Box3().setFromObject()` over the car mesh with constant-time position-based collision bounds.
