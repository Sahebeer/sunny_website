# Ranked portfolio fixes

## Summary

- **DONE (18/20)** — F-02 through F-18 and F-20. F-03 delivers the requested README draft in this file because AgriNexus is outside the workspace.
- **BLOCKED (2/20)** — F-01 needs the exact training and evaluation image manifests or a clean split evaluation. F-19 needs source and license records for the current car and station. See [Blocked — needs Sahebjot](#blocked--needs-sahebjot).
- **Backup** — `codex/portfolio-before-ranked-fixes` points to the pre-fix website checkpoint `85012fb`.
- **Final verification** — Lint, static build with TypeScript, and Playwright review passed. The final screenshot round covers Home, Projects, About and Contact at 375, 768, 1280, 1366 and 1920 widths.

### Final Lighthouse

Lighthouse 13.6.0 on the initial `/lab/` navigation. Scene loading after Start was checked separately in Playwright.

| Mode | Performance | Accessibility | Best Practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 100 | 100 | 96 | 100 |
| Mobile | 100 | 100 | 96 | 100 |

Both runs logged a missing `favicon.ico` under Best Practices. Reports are in `review/ranked/final/`.

<details>
<summary>Ranked fix commits</summary>

- `7810875` fix(F-01): disclose unverified PlantDoc split
- `7eec39e` fix(F-02): source AgriNexus measurements once
- `034e059` fix(F-03): draft sourced AgriNexus README replacement
- `ddf8a55` fix(F-04): scope the homepage introduction
- `87df743` fix(F-05): keep project drawers below the navbar
- `da1f2b7` fix(F-06): uncover the three project signs
- `6c27915` fix(F-07): soften the hero text backdrop
- `8c9c788` fix(F-08): ground the Contact framing
- `527767e` fix(F-09): separate Contact panel from canopy light
- `07fbbd7` fix(F-10): frame the camper out of About
- `fcf5e40` fix(F-11): increase contrast on small field labels
- `43ce2fa` fix(F-12): defer the 3D scene and add a mobile still
- `7b20fcb` fix(F-13): balance About and raise Contact
- `15f47d4` fix(F-14): use the approved Kora selection wording
- `407ae3a` fix(F-15): update the Projects subtitle
- `24b2637` fix(F-16): show recorded AgriNexus project period
- `b1219ad` fix(F-17): simplify mini-game entry copy
- `0a38bff` fix(F-18): move AWS training under Certifications
- `0f3c7a6` fix(F-19): credit forecourt models and flag unknown sources
- `fix(F-20): document scene story options`

</details>

### P0 — Credibility
- [ ] **F-01 Data leakage check.**

  - Status — BLOCKED
  - Files changed — `src/content/site.ts`, `src/content/site.js`, `src/content/projects/agrinexus.js`, `FIX.md`.
  - Evaluation performed — Inspected AgriNexus `c17fa00`: `ml/disease/train.py`, `ml/disease/dataset.py`, `ml/disease/config.yaml`, `.gitignore`, and `ml/disease/eval_report.json`. Lint and build (includes TypeScript) passed. Grep of `src` leaves only an unrelated API quota use of “external”. Playwright baseline Home/Projects captures are in `review/round-24/`; post-change Home/drawer captures and assertions are in `review/ranked/F-01/` at 1440×900 and 390×844.
  - Result — The report records `leaf_dataset/PlantDoc-Dataset-master/test/`. Training reads `leaf_dataset/unified/train`; `leaf_dataset/` is ignored, with no image-level manifest to compare. Overlap is unknown. The live site and legacy source now say PlantDoc field-image evaluation and disclose the unverified split.
  - Notes — Neither folder naming nor the report label proves independence. Tracked older standalone exports in `dist/` and `bendeshah_road_tests/` are archival copies outside the live Next app. The score and class-mapping limitation remain visible.

  The site says ConvNeXt-Base was trained on PlantVillage
  and PlantDoc, but also reports "external PlantDoc accuracy." Find the training and
  evaluation code and data splits. Determine whether the PlantDoc test images were held
  out from training.
  - If held out: relabel it everywhere as "held-out PlantDoc test set (field images)" and
  add one sentence explaining the split.
  - If not held out: mark BLOCKED, explain the problem in FIX.md, and remove the word
  "external" from the site until I re-run a clean evaluation.
  - Check: grep the site for "external" and confirm every use is accurate.

- [x] **F-02 Single source of truth for metrics.**

  - Status — DONE
  - Files changed — `src/content/agrinexus-metrics.ts`, `src/content/site.ts`, `src/content/site.js`, `src/content/projects/agrinexus.js`, `src/components/three-portfolio.tsx`.
  - Evaluation performed — Asserted exact values against `AgriNexus/colab_trained/epoch_log.csv` (accuracy epoch 18; macro-F1 epoch 16) and `AgriNexus/ml/disease/eval_report.json` (class count, PlantDoc metrics, and non-leaf rejection), pinned at `c17fa00bc6e477bae798087293b946d5e802639c`. Lint/build passed. Browser assertions and before/after Home, Projects and drawer captures at both sizes are in `review/ranked/F-02/`.
  - Result — The five display literals appear only in the metrics file under `src/`. Home, both terminal paths, the card, pump sign, and drawer pair the accuracy figures. The drawer distinguishes the two peak epochs.
  - Notes — `ml/disease/config.yaml` and `ml/disease/dataset.py` also use the sample folder as a training background source, so the displayed 9/9 is labelled a small check with that caveat in the drawer. Archived generated exports outside the live source retain their historical text.

  Create one data file (e.g.
  `lib/metrics.ts`) holding the AgriNexus metrics, each with its source path:
  validation accuracy (97.65%), validation macro-F1 (88.62%, 61 classes), field-image
  accuracy (42.86%), field-image macro-F1 (14.84%), non-leaf rejection (9/9, small
  test). Verify each number against the artifacts first. Make Home, the Projects card,
  the 3D sign, the AgriNexus drawer and the terminal `git stats` command all read from
  this file. Wherever validation accuracy is shown, show the field-image result
  next to it.
  - Check: grep the codebase for each number; it must appear only in the metrics file.

- [x] **F-03 README contradictions (AgriNexus repo).**

  - Status — DONE
  - Files changed — `FIX.md` replacement README. AgriNexus exists as a scratch reference checkout outside the portfolio workspace.
  - Evaluation performed — Checked AgriNexus `c17fa00`: `ml/disease/eval_report.json`, `apps/backend/app/core/gemini.py`, `apps/backend/app/api/weather.py`, `apps/backend/app/services/realdata/{agro_weather,soilgrids,sentinel2}.py`, `apps/backend/app/services/satellite_provider.py`, `INTEGRATION_REPORT.md`, and `docker-compose.yml`. Draft-only grep returned zero forbidden terms. Portfolio lint/build passed. Documentation-only, so no screenshot.
  - Result — Corrected README is below. The resolver prefers `gemini-2.5-flash-lite` and can choose another model based on the actual key and configuration.
  - Notes — The exact deployed resolver choice depends on the account. Google lists the secondary `gemini-2.5-flash` candidate as deprecated with rerouting scheduled for December 1, 2026. Review the candidate order and deployed configuration before then. [Official schedule](https://aistudio.google.com/docs/deprecations#gemini-2.5-flash-models).

  Update the README to match reality:
  ConvNeXt-Base (not "custom CNN"), the real class count (61), describe the weather/soil/
  NDVI integration accurately (state clearly what is live and what is simulated — verify
  in code), replace "production-grade" with "containerized prototype", and REMOVE all
  references to `gemini-1.5-flash`. Check the code for which Gemini model is actually
  called; if it is a retired model, note this in FIX.md as BLOCKED for me to update.
  If the AgriNexus repo is not in this workspace, write the full corrected README into
  `FIX.md` under F-03 for me to apply manually.
  - Check: grep the README for "custom CNN", "production-grade", "1.5-flash" → zero hits.


  **Replacement README to apply in AgriNexus**

  > # AgriNexus AI
  >
  > AgriNexus is a containerized prototype for crop image screening and field-aware agronomy. The Next.js dashboard calls a FastAPI backend, with PostgreSQL for stored data and PyTorch for inference.
  >
  > ## Crop image screening
  >
  > A MobileNetV3 foliage gate screens uploaded photos before ConvNeXt-Base classifies them. ConvNeXt-Base uses 61 classes, including an explicit background class that supports rejection. The evaluator records its results in `ml/disease/eval_report.json`, and the training runs are recorded in `colab_trained/epoch_log.csv`.
  >
  > The peak validation accuracy and macro-F1 occur in different epochs. PlantDoc field-image metrics come from the separately configured test directory; overlap with training images has not been verified, and classes that could not be mapped are excluded. The small non-leaf check uses a directory also configured as a training background source. Keep those caveats with the published results.
  >
  > ## Data sources
  >
  > | Feature | Source and limits |
  > | --- | --- |
  > | Weather | Open-Meteo forecasts and archive data. Field boundary centroid is preferred, with GPS or state centroid as fallbacks. The weather mock is labelled as demo. |
  > | Soil | SoilGrids estimates sampled at the relevant coordinates. Missing estimates may return unavailable. Farmer-entered soil measurements are kept separate. |
  > | Field vegetation | Sentinel-2 L2A imagery from Element84 Earth Search, with cloud and shadow masking. Real field statistics require a usable scene. The fallback is labelled demo. |
  > | Demo layers | Barren-land overlays, synthetic zone and moisture layers when real zone results are unavailable, and seeded Sentinel-1 SAR and forecasts are demonstration data. |
  >
  > ## Agronomy advisor
  >
  > The Gemini resolver in `apps/backend/app/core/gemini.py` normally tries `gemini-2.5-flash-lite` first and selects the first model available to the configured key. `GEMINI_MODEL` can set an explicit preferred model. Verify the available model against the deployment account and Google’s current model schedule.
  >
  > ## Run locally
  >
  > 1. Install Docker with Docker Compose.
  > 2. For live advisor access, set `GEMINI_API_KEY` in the backend’s local environment configuration. Keep credentials outside version control.
  > 3. From the repository root, run `docker compose up --build`.
  > 4. Open the dashboard at [localhost:3000](http://localhost:3000) and the API documentation at [localhost:8000/docs](http://localhost:8000/docs).
  >
  > Model training data and checkpoints must match the paths in `ml/disease/config.yaml`. The dataset contents are not included in the reference checkout. Use the documentation in `docs/` for training and evaluation.
  >
  > ## Scope
  >
  > This build is intended for local development and demonstration. Review the documented evaluation limits, credentials, data-source fallbacks, and operational assumptions before using the prototype outside local development.

### P1 — First impression
- [x] **F-04 Hero copy.**

  - Status — DONE
  - Files changed — `src/content/site.ts`, `src/components/three-portfolio.module.css`, `src/styles/tokens.css`.
  - Evaluation performed — Lint/build passed. Compared F-02 Home captures with `review/ranked/F-04/after-home-{1440x900,390x844}.png`. Browser verified name, eyebrow, exact scoped text, and no overflow.
  - Result — Mobile copy wraps to three readable lines. Header reads Sahebjot Singh, and the eyebrow uses the existing orange.
  - Notes — Field-test sentence omitted because F-01 cannot establish a held-out split.

  Replace the tentative hero text with:
  "I'm a final-year IT student building applied ML systems. I built a crop diagnosis
  tool that rejects non-leaf photos and tested it on real field images, not just its
  validation set."
  Only keep the "tested on real field images" part if F-01 confirmed the test set was
  held out; otherwise drop that clause. Also replace the "IT Fresher" eyebrow with
  "Final-year IT · Applied ML" in the existing orange or gray (remove the yellow-green),
  and replace the "Portfolio Website" header label with "Sahebjot Singh".
  - Check: screenshot at both sizes; the hero must not wrap awkwardly on mobile.

- [x] **F-05 AgriNexus drawer overlaps the navbar.**

  - Status — DONE
  - Files changed — `src/components/three-portfolio.module.css`.
  - Evaluation performed — Lint/build passed. Inspected drawer pairs in `review/ranked/F-05/` for AgriNexus, EcoSnap, and Kora at 1440×900 and 390×844. Browser asserted both dialog and backdrop start below the header and verified Tab, Shift+Tab, Enter, and Escape.
  - Result — The full header remains visible above every modal. The native dialog keeps keyboard focus inside the open drawer.
  - Notes — Used a shared responsive header height for the header, dialog, and backdrop.

  Start the drawer below the header, or
  give it a solid full-height background with a higher z-index, so nothing in the header
  shows through. Apply the same fix to the EcoSnap and Kora drawers.
  - Check: open each drawer at both sizes; the header must be fully visible or fully
  covered, never partly overlapped. The close button must work and be keyboard-
  reachable (Tab + Enter/Escape).

- [x] **F-06 Projects panel clips the P-01 3D sign.**

  - Status — DONE
  - Files changed — `src/components/three-portfolio.module.css`.
  - Evaluation performed — Lint/build passed. Playwright took before/after shots in `review/ranked/F-06/` at 1280×900, 1440×900, 1536×864, 1920×900, and 390×844. At desktop widths each sign was fully within the viewport, clear of the project list, and pointer-reachable.
  - Result — At 1536×864 the previous left panel hid P-01. It now sits to the right there. The three sign labels are larger.
  - Notes — On mobile the equivalent project links remain in the HTML list.

  Adjust the camera or sign positions on
  the Projects view so all three signs are fully visible beside the panel.
  - Check: screenshot at 1280, 1440 and 1920 widths; all sign text must be readable.

- [x] **F-07 Visible box behind hero text.**

  - Status — DONE
  - Files changed — `src/components/three-portfolio.module.css`.
  - Evaluation performed — Lint/build passed. Before: F-04 Home captures. After: `review/ranked/F-07/` at 1440×900 and 390×844. Sampled captured background pixels behind the hero copy with reduced motion and computed WCAG relative-luminance contrast.
  - Result — The rectangular edge is gone. The minimum sampled text contrast was 7.85:1 desktop and 7.82:1 mobile.
  - Notes — Soft radial scrim has no additional asset. Home overflow test passed.

  Remove the hard-edged dark rectangle, or replace
  it with a soft radial/linear gradient that keeps the text readable.
  - Check: screenshot; no visible edges, and text contrast stays ≥ 4.5:1.

### P2 — Visual bugs and accessibility
- [x] **F-08 Contact scene glitches.**

  - Status — DONE
  - Files changed — `src/components/three-portfolio.tsx`.
  - Evaluation performed — Lint/build passed after fixing a TypeScript tuple error. Inspected `review/ranked/F-08/` before/after at 1440×900 and 390×844.
  - Result — The wider, lower desktop camera frames the camper below the roof with the barrier, vending machine, and robot bases above the bottom edge. The separate mobile frame keeps the low car silhouette and leaves most props behind the content panel.
  - Notes — The desk camera now aims left so the ground objects appear to the right of the Contact panel. No GLB position or asset files changed.

  Fix the VW bus appearing on top of the canopy roof,
  the floating barrier, and the robot and vending machine cut off at the bottom. Adjust
  the camera position or target for the Contact view.
  - Check: screenshots at both sizes; every object sits on the ground and is either
  fully in frame or deliberately out of frame.

- [x] **F-09 Contact panel collides with the neon canopy.**

  - Status — DONE
  - Files changed — `src/components/three-portfolio.module.css`.
  - Evaluation performed — Lint/build passed. Compared `review/ranked/F-09/` before/after at 1280×900, 1440×900 and 390×844. Browser verified the panel fit and no overflow.
  - Result — At 1280×900 the glowing canopy ends beside the panel with a visible gap. At 1440×900 there is more clearance, and at 390×844 the compact contact framing keeps the line out of the panel edge.
  - Notes — Narrowed the Contact panel only.

  Reposition the panel or camera
  so the neon line doesn't run into the panel's edge.

- [x] **F-10 About page clips the VW bus.**

  - Status — DONE
  - Files changed — `src/components/three-portfolio.tsx`.
  - Evaluation performed — Lint/build passed. Compared `review/ranked/F-10/` before/after at 1440×900 and 390×844. Looked at the viewport left edge and the full car silhouette.
  - Result — The VW camper is fully out of the About framing at both sizes; the car stays on the right on desktop.
  - Notes — Only the About camera’s depth moved.

  Adjust the camera so the bus is either fully
  visible or fully out of frame.

- [x] **F-11 Low-contrast text.**

  - Status — DONE
  - Files changed — `src/styles/tokens.css`, `src/components/three-portfolio.module.css`.
  - Evaluation performed — Lint/build passed. Compared Home (F-07), Contact (F-09), and drawer (F-05) with F-11 screenshots at 1440×900 and 390×844. Ran axe-core color-contrast on each view at both sizes and checked each target’s computed color.
  - Result — Axe contrast rule passed 6/6 with zero violations. Target label colors now exceed 13:1 on their solid backgrounds.
  - Notes — F-07 separately measured the hero text over the rendered scene.

  Raise the contrast of small gray monospace text
  ("Simulated shell", "Reached the service exit?", field labels such as Role/Period/
  Status/Email) to at least WCAG AA (4.5:1).
  - Check: run axe or Lighthouse accessibility; zero contrast failures. Record the score.

- [x] **F-12 Mobile performance.**

  - Status — DONE
  - Files changed — `src/components/portfolio-scene.tsx`, `src/components/three-portfolio.tsx`, `src/components/lab-client.tsx`, `src/components/portfolio-terminal.tsx`, `src/components/three-portfolio.module.css`, `src/content/site.ts`, `scripts/static-server.mjs`, `public/images/forecourt-{compact,wide}.webp`.
  - Evaluation performed — Lint/build passed without warnings. Compared both sizes in `review/ranked/F-12/`; checked mobile has zero GLB/HDR requests, static image loads, all three mobile chips work without focusing the input, and standard desktop starts WebGL only after Start. Explicit reduced-motion and low-power scenarios also passed. Lighthouse 13.6.0 JSON reports in the same directory.
  - Result — Mobile Lighthouse Performance 96 → 100, LCP 754.9984 ms → 902.9536 ms, TBT 213 ms → 49 ms. Both runs exceeded the ≥70 target.
  - Notes — Lighthouse measures the initial landing navigation, before Start; post-Start scene and command behavior were tested separately. The WebP stills were captured from the portfolio’s own GLBs.

  Add a static image fallback for the 3D scene on small
  screens and low-power devices, respect `prefers-reduced-motion`, and lazy-load the 3D
  assets after first paint. Make the terminal usable on mobile with tappable command
  chips (stats, projects, whoami).
  - Check: Lighthouse mobile run before and after; record Performance, LCP and TBT in
  FIX.md. Target Performance ≥ 70.

- [x] **F-13 Unbalanced layouts.**

  - Status — DONE
  - Files changed — `src/components/portfolio-scene.tsx`, `src/components/three-portfolio.module.css`.
  - Evaluation performed — Lint/build passed. Compared both views at 1440×900 and 390×844 in `review/ranked/F-13/`, checked no overflow and asserted the Contact panel starts within the top 20% of the first viewport.
  - Result — Contact content starts noticeably higher with space between it and the canopy. About’s car fills more of the right half at desktop, while the camper remains out of frame.
  - Notes — Mobile uses the static frame introduced in F-12.

  On Contact, move the panel up to reduce the empty space
  above it. On About, balance the right half (adjust the camera so the scene fills it
  better).

### P3 — Copy polish
- [x] **F-14 Kora wording.**

  - Status — DONE
  - Files changed — `src/content/site.ts`, `src/components/three-portfolio.tsx`.
  - Evaluation performed — Lint/build passed. Browser checked the exact wording on both Projects and About at 1440×900 and 390×844. Before About screenshots in F-13 and remaining pairs in F-14.
  - Result — The Projects card, About achievement, and Kora drawer use the same source string.
  - Notes — Selection wording and counts are owner supplied (F-14).

  On both the Projects card and the About page, use:
  "One of 45 teams (of 84) selected in KJSIT's SIH 2026 internal round."

- [x] **F-15 Projects subtitle.**

  - Status — DONE
  - Files changed — `src/content/site.ts`.
  - Evaluation performed — Lint/build passed. Compared Projects in F-14 and F-15 at 1440×900 and 390×844. Browser checked the exact subtitle and no overflow.
  - Result — The requested sentence reads cleanly and the three cards remain visible.
  - Notes — Copy supplied in F-15.

  Replace it with:
  "Applied ML projects in crop disease detection, waste verification and life cycle
  assessment."

- [x] **F-16 AgriNexus period.**

  - Status — DONE
  - Files changed — `src/content/site.ts`, `FIX.md`
  - Evaluation performed — Checked the first and latest dated commits in the AgriNexus repository. Lint, build with TypeScript and static export, and diff check passed. Verified the project drawer at 1440×900 and 390×844.
  - Result — The Period row reads `Jul–Oct 2026` on both sizes.
  - Notes — The range describes recorded repository activity, from `bcce9830` (July 11) through `c17fa00b` (October 19). Screenshots in `review/ranked/F-16/`.

  Replace "2026" with a month range. Look for real dates in
  git history or project docs; if you can't verify them, mark BLOCKED and ask me.

- [x] **F-17 Mini-game label.**

  - Status — DONE
  - Files changed — `src/content/site.ts`, `FIX.md`
  - Evaluation performed — Lint, build with TypeScript and static export, and diff check passed. Captured before and after at 1440×900 and 390×844. Opened and closed the game on both sizes.
  - Result — The footer shows `Bonus: play a quick mini-game` and a `Play` button.
  - Notes — Screenshots in `review/ranked/F-17/`.

  Replace "Reached the service exit? / Play lane run" with
  "Bonus: play a quick mini-game" and a button labelled "Play".

- [x] **F-18 AWS item.**

  - Status — DONE
  - Files changed — `src/content/site.ts`, `src/components/three-portfolio.tsx`, `src/components/three-portfolio.module.css`, `FIX.md`
  - Evaluation performed — Lint, build with TypeScript and static export, and diff check passed. Captured the About section and scrolled to AWS on both viewports. Checked heading sizes and document order.
  - Result — AWS training is the final entry in About under a smaller Certifications heading.
  - Notes — The entry still distinguishes the earned badge from re/Start in progress. Screenshots in `review/ranked/F-18/`.

  Move the AWS training entry to the bottom of the About page under a
  smaller "Certifications" heading.

### P4 — Assets and concept
- [ ] **F-19 3D asset licenses.**

  - Status — BLOCKED
  - Files changed — `src/content/site.ts`, `src/components/three-portfolio.tsx`, `src/app/credits/`, `public/model-credits.md`, `FIX.md`
  - Evaluation performed — Inspected GLB headers, git history and Blender recipes. Queried Sketchfab's public model API for all five titles. Lint, build with TypeScript and static export, and diff check passed. Verified footer link, five source links, license link and return to Contact at 1440×900 and 390×844.
  - Result — The Contact footer opens a static 3D credits page for all five verified sources. Current car and station provenance is unresolved.
  - Notes — Inventory and replacement flags below. Before and after screenshots in `review/ranked/F-19/`.

  List every 3D model in the repo, find its source and
  license (check filenames, metadata and any attribution files), and add a "3D credits"
  link in the footer for any CC-BY models. Flag in FIX.md any model with an unknown
  license, any that resembles a real branded vehicle (the car), and the jet with
  military markings, so I can decide whether to replace them.

  #### GLB inventory

  The eight tracked GLBs ship in the static export. The four ignored source downloads are present locally in `extra_glbs/`. Build output mirrors the public files.

  | Model file | Source and creator | License and use |
  | --- | --- | --- |
  | `public/models/station.glb` | Source and creator of the current binary unverified. Replaced the procedural Blender export in `41182db`. | Unknown. The earlier `scripts/blender/build_assets.py` recipe cannot establish the current file's provenance. |
  | `public/models/car.glb` | Source and creator of the current binary unverified. Replaced the procedural Blender export in `41182db`. | Unknown. Porsche 911 GT3 RS resemblance. Mesh and material names include `TwiXeR_992` and `underbody_gt3rs`. Also used in the mini-game. |
  | `public/models/extra_glbs/free_sci-fi_vehicle_007_-_public_domain_cc0.glb` | [FREE Sci-Fi Vehicle 007](https://sketchfab.com/3d-models/free-sci-fi-vehicle-007-public-domain-cc0-5368ffca3bf84b19988c291fade4f3a2) by Unity Fan youtube channel | CC BY 4.0 in both embedded metadata and the Sketchfab API. The title says CC0. Credited under CC BY 4.0. |
  | `extra_glbs/mig-23_ub.glb` | [Mig-23 UB](https://sketchfab.com/3d-models/mig-23-ub-dd4e5995803b4ba28929323f20a18b3d) by Tim Samedov | CC BY 4.0. Local source. |
  | `public/models/forecourt/apron.glb` | Static Blender bake from `extra_glbs/mig-23_ub.glb` | CC BY 4.0 source. MiG-23 UB military aircraft with a red star on the tail, visible in the mobile Contact frame. |
  | `extra_glbs/bus_traveler.glb` | [Bus traveler](https://sketchfab.com/3d-models/bus-traveler-5fcf60ce47004065a0616de70962f52c) by ArND | CC BY 4.0. Local source. |
  | `public/models/forecourt/camper.glb` | Static Blender bake from `extra_glbs/bus_traveler.glb` | CC BY 4.0 source. Resembles a Volkswagen Type 2 camper. |
  | `extra_glbs/japanese_traffic_assets.glb` | [Japanese Traffic Assets](https://sketchfab.com/3d-models/japanese-traffic-assets-1a4833770ace4df6aecfdabb76e36d60) by Erik Kinč | CC BY 4.0. Local source. |
  | `public/models/forecourt/vend.glb` | Vending machine extracted from `extra_glbs/japanese_traffic_assets.glb` | CC BY 4.0 source. |
  | `public/models/forecourt/lane-barrier.glb` | Concrete barrier extracted from `extra_glbs/japanese_traffic_assets.glb` | CC BY 4.0 source. |
  | `extra_glbs/t200_dieselpunk_mech_-_freebie.glb` | [T200 Dieselpunk Mech - Freebie](https://sketchfab.com/3d-models/t200-dieselpunk-mech-freebie-a439a90d35274f94888f46a138f30615) by Valentin Winkelmann | CC BY 4.0. Local source. |
  | `public/models/forecourt/service-unit.glb` | Torso, legs and fittings extracted from `extra_glbs/t200_dieselpunk_mech_-_freebie.glb` | CC BY 4.0 source. |

  The derivative mapping comes from `scripts/blender/forecourt_props.py`. The original Sketchfab exports include `asset.extras` with author, source and license, corroborated by the public model API. The [CC BY 4.0 deed](https://creativecommons.org/licenses/by/4.0/) specifies credit, a license link and disclosure of changes.

- [x] **F-20 Scene and story (optional).**

  - Status — DONE
  - Files changed — `FIX.md`, `DECISIONS.md`
  - Evaluation performed — Checked each idea against an existing project and scene location. Final lint, build with TypeScript and static export, and diff check passed. Ran `npm run review` at 375, 768, 1280, 1366 and 1920 widths and compared the captures with the hero reference.
  - Result — Three documented concepts cover AgriNexus sample screening, EcoSnap duplicate verification and the Kora selection result.
  - Notes — Documentation-only item. Final scene captures and comparison notes are in `review/round-25/`.

  Do not change the scene. Instead, write 2–3
  concrete ideas in FIX.md for tying the 3D scene to my projects (e.g. signs that open
  project drawers, a small agriculture-related element). I'll pick one later.

  1. **AgriNexus sample tray.** Put two labeled images on the P-01 workbench, one leaf and one non-leaf. Selecting a sample opens the current project drawer at a short walkthrough of the leaf filter and disease classifier. Use documented sample outputs when available.
  2. **EcoSnap intake check.** Use the service counter as the drop point for two preset photos. Submitting a preset twice shows how duplicate-image verification affects the points decision. Label the example as a demo and link to the implementation in the EcoSnap drawer.
  3. **Kora selection notice.** Add a printed selection notice by the P-03 sign. Selecting it opens the existing Kora drawer at the campus round result and repository link. Use the organizer's selection notice if available.

## Blocked — needs Sahebjot

- **F-19** — Provide the original source link, author and redistribution license or ownership confirmation for the car and station GLBs from `41182db`. Decide whether to replace the Porsche-like car, VW-like camper and military-marked MiG.
- **F-01** — Provide the manifest or resolved symlink paths and hashes for the exact ConvNeXt training run, plus the matching PlantDoc evaluation image list or a new clean evaluation with documented disjoint splits.
