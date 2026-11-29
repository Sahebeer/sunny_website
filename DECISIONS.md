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

### Forecourt scenery

- Five stationary GLBs share world coordinates across all four camera views. The MiG sits on the rear apron at a twelve-unit span. The camper occupies a separate turnout behind the pumps. The vending machine faces the forecourt, and a concrete barrier marks the apron entrance.
- The T200's torso, legs and fittings form a retired service machine alongside the Projects bay. The car's departure lane stays open. During review the poster case bloomed into a white rectangle, so the concrete barrier took its place.
- The Blender bake reads the four original downloads from the repository's local `extra_glbs/` folder. The static export contains the reduced meshes with WebP textures and a local Draco decoder. Embedded source credits are recorded in `public/model-credits.md`.
- Created an academic Environmental Management exam-answer PDF as a separate deliverable; preserved the website code and used the attached six-module notes as the primary source, with clearly identified official supplementary references for gaps and current-standard context.

### Ranked portfolio fixes

- AgriNexus metrics share a sourced data file. The PlantDoc result remains visible with the split marked unverified.
- The portfolio renders static scenery on compact, reduced-motion and low-power visits. The interactive desktop scene loads after Start.
- The Contact footer credits verified third-party models. The current car and station exports need provenance, and the asset inventory and replacement decisions are tracked in FIX.md.
