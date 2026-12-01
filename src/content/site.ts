import { agrinexusMetrics as evaluation } from "./agrinexus-metrics";

export type Project = {
  slug: string;
  code: string;
  title: string;
  summary: string;
  year: string;
  role: string;
  status: string;
  stack: string[];
  metric: { label: string; value: string; signLines?: string[] };
  featured: boolean;
  cover: string;
  coverAlt: string;
  sceneThumbnail?: string;
  repository: string;
  problem?: string;
  contributions: string[];
  evidence: string;
  recognition?: string;
  limits?: string;
};

export type Direction = {
  id: "concours" | "telemetry" | "atelier";
  section: string;
  name: string;
  descriptor: string;
  studioNote: string;
  heroKicker: string;
  heroTitle: string;
  heroBody: string;
  signal: string;
  signature: string;
  uniqueNote: string;
  tokens: Array<{ label: string; value: string; swatch?: string }>;
};

export type DeveloperArtifact = {
  label: string;
  title: string;
  body: string;
  terminalLabel: string;
  terminalStatus: string;
  prompt: string;
  terminalLines: string[];
  wallLabel: string;
  wallNote: string;
};

export type EntryConsole = {
  eyebrow: string;
  title: string;
  body: string;
  prompt: string;
  stationLabel: string;
  stationStatus: string;
  displayLabel: string;
  displayValue: string;
  displayNote: string;
  sceneLabel: string;
  sceneNote: string;
  footnote: string;
};

export type WorldCopy = {
  staticScene: { compact: string; wide: string };
  bootTitle: string;
  bootBody: string;
  bootAction: string;
  sceneLabel: string;
  sceneStatus: string;
  nav: { home: string; projects: string; about: string; contact: string };
  projectsTitle: string;
  projectsNote: string;
  aboutTitle: string;
  contactTitle: string;
  contactNote: string;
  modelCreditsLabel: string;
  backLabel: string;
  closeLabel: string;
};

export type MiniGameCopy = {
  modelPath: string;
  prompt: string;
  openLabel: string;
  title: string;
  body: string;
  scoreLabel: string;
  bestLabel: string;
  laneLabel: string;
  speedLabel: string;
  passLabel: string;
  nearMissLabel: string;
  signalLabel: string;
  phaseLabels: [string, string, string];
  restartLabel: string;
  closeLabel: string;
  gameOverLabel: string;
  controlsLabel: string;
  leftLabel: string;
  rightLabel: string;
};

const koraRepository = "https://github.com/Sahebeer/Kora-Hackathon-KJSIT";
const koraSelection = "One of 45 teams (of 84) selected in KJSIT's SIH 2026 internal round.";

export const site = {
  metadata: {
    title: "Sahebjot Singh Bandeshah | Applied AI & ML",
    description: "Sahebjot Singh Bandeshah builds applied AI and machine learning systems. Explore AgriNexus, EcoSnap, and Kora.",
  },
  navigation: {
    mark: "Sahebjot",
    headerTitle: "Sahebjot Singh",
    labLabel: "Direction lab",
    labIntro: "Three studies for one portfolio",
    scrollHint: "Scroll to compare",
    footerNote: "Phase 01 · Direction lab",
  },
  entryConsole: {
    eyebrow: "Phase 01 / direction lab",
    title: "Start with the workbench.",
    body: "Choose a visual route, then inspect the same developer through three different design studios.",
    prompt: "Select a direction",
    stationLabel: "Route console / S-01",
    stationStatus: "Systems ready",
    displayLabel: "Available routes",
    displayValue: "03",
    displayNote: "Each route has its own language.",
    sceneLabel: "Scene study / nocturne bay",
    sceneNote: "A spatial interface for the workbench.",
    footnote: "The game layer is only the way in. The work stays visible.",
  } satisfies EntryConsole,
  world: {
    staticScene: { compact: "/images/forecourt-compact.webp", wide: "/images/forecourt-wide.webp" },
    bootTitle: "Sahebjot",
    bootBody: "Explore my work in computer vision and the systems that put models to use.",
    bootAction: "Start",
    sceneLabel: "Nocturne service bay / 001",
    sceneStatus: "Scene online",
    nav: { home: "Home", projects: "Projects", about: "About", contact: "Contact" },
    projectsTitle: "Project bay",
    projectsNote: "Applied ML projects in crop disease detection, waste verification and life cycle assessment.",
    aboutTitle: "Readme.md",
    contactTitle: "Open channel",
    contactNote: "I’m open to internships and full-time roles in applied AI and machine learning.",
    modelCreditsLabel: "3D credits",
    backLabel: "Back to the bay",
    closeLabel: "Close panel",
  } satisfies WorldCopy,
  miniGame: {
    modelPath: "/models/car.glb",
    prompt: "Bonus: play a quick mini-game",
    openLabel: "Play",
    title: "Night shift / lane run",
    body: "Keep the car moving through the service lanes. Use the keyboard or tap a side of the road.",
    scoreLabel: "Score",
    bestLabel: "Best",
    laneLabel: "Lane",
    speedLabel: "Rate",
    passLabel: "Pass",
    nearMissLabel: "Near pass",
    signalLabel: "Signal stays live while the run holds.",
    phaseLabels: ["ROLL OUT", "PRESSURE", "REDLINE"],
    restartLabel: "Restart run",
    closeLabel: "Close mini-game",
    gameOverLabel: "Run ended",
    controlsLabel: "Lane controls",
    leftLabel: "Move left",
    rightLabel: "Move right",
  } satisfies MiniGameCopy,
  profile: {
    name: "Sahebjot",
    heroLabel: "Final-year IT · Applied ML",
    fullName: "Sahebjot Singh Bandeshah",
    role: "Applied AI & machine learning",
    location: "Mumbai, India",
    statement: "I'm a final-year IT student building applied ML systems. I built a crop diagnosis tool that rejects non-leaf photos.",
    availability: "Open to internships and full-time roles",
    email: "sahebjot.b@gmail.com",
    github: "https://github.com/Sahebeer",
    linkedin: "https://www.linkedin.com/in/sahebjot-singh-bendeshah-310275291/",
    resumeUrl: "/sahebjot-resume.pdf",
  },
  about: {
    paragraphs: [
      "I’m a final-year IT student in Mumbai. I work across model training, evaluation, and the backend services that put models to use.",
      "I’m interested in what happens outside the training set: when a model should reject an input, what a validation score misses, and which checks can run locally.",
    ],
    workflow: {
      title: "Model workflow",
      steps: [
        { label: "Train", tool: "PyTorch" },
        { label: "Evaluate", tool: "scikit-learn" },
        { label: "Serve", tool: "FastAPI" },
      ],
    },
    education: {
      degree: "B.Tech in Information Technology",
      institution: "K. J. Somaiya Institute of Technology",
      dates: "2023–2027",
      details: "Honours in Cybersecurity · CGPA 8.4/10",
    },
    techStack: ["Python", "PyTorch", "scikit-learn", "FastAPI", "SQL", "Docker"],
    skills: [
      { label: "Machine learning", tools: "PyTorch, TensorFlow/Keras, scikit-learn, transfer learning" },
      { label: "Vision & GenAI", tools: "Image classification, YOLOv8, Hugging Face, RAG" },
      { label: "Backend & data", tools: "FastAPI, Node.js/Express, SQL, MongoDB, Docker Compose" },
    ],
    achievements: [
      {
        title: "EcoSnap · ACM KJSCE Hackathon",
        detail: "Placed 7th of 36 teams with an AI waste-verification and rewards platform.",
      },
      {
        title: "Kora · KJSIT Campus Hackathon 2026",
        detail: koraSelection,
        link: koraRepository,
        linkLabel: "Kora repository",
      },
    ],
    training: {
      title: "AWS training",
      detail: "AWS Introduction to Generative AI badge earned. AWS re/Start in progress.",
    },
  },
  projects: [
    {
      slug: "agrinexus",
      code: "P-01",
      title: "AgriNexus",
      summary: "An AI crop intelligence platform that screens out non-leaf images before returning a disease prediction.",
      year: "Jul–Oct 2026",
      role: "ML pipeline and backend · team of two",
      status: "Containerized prototype",
      stack: ["PyTorch", "FastAPI", "Next.js", "PostgreSQL", "Docker Compose"],
      metric: {
        label: "Validation / PlantDoc field accuracy",
        value: `${evaluation.validationAccuracy.display} / ${evaluation.fieldAccuracy.display}`,
        signLines: [`Val ${evaluation.validationAccuracy.display}`, `Field ${evaluation.fieldAccuracy.display}`],
      },
      featured: true,
      cover: "ledgerline",
      coverAlt: "Project plate for AgriNexus",
      sceneThumbnail: "/images/project-agrinexus.webp",
      repository: "https://github.com/Sahebeer/AgriNexus",
      problem: "A classifier trained on lab-style images struggled with field photos and could return a disease prediction for an image without a leaf.",
      contributions: [
        "Replaced an EfficientNetB0 baseline with ConvNeXt-Base trained on PlantVillage and PlantDoc.",
        "Designed a two-stage rejection pipeline using a MobileNetV3 leaf filter and an explicit background class.",
        "Built the FastAPI service for both PyTorch models and containerized it alongside Next.js and PostgreSQL.",
        "Integrated weather, soil, and Sentinel-2 NDVI data with a crop recommender and field-aware advisory.",
      ],
      evidence: `Peak validation accuracy was ${evaluation.validationAccuracy.display}; PlantDoc field-image accuracy was ${evaluation.fieldAccuracy.display}. Peak validation macro-F1 was ${evaluation.validationMacroF1.display} at a different epoch (${evaluation.classCount.value} model classes). PlantDoc field-image macro-F1 was ${evaluation.fieldMacroF1.display}. The small non-leaf check rejected ${evaluation.nonLeafRejection.display} supplied samples.`,
      limits: "The PlantDoc evaluation excluded classes that did not map to the model taxonomy. Overlap with training images is unverified. The non-leaf check uses the sample folder also configured as a source of training background images.",
    },
    {
      slug: "ecosnap",
      code: "P-02",
      title: "EcoSnap",
      summary: "A waste-verification and rewards app that checks submitted photos before issuing points.",
      year: "2025–present",
      role: "Verification pipeline and full stack · team of two",
      status: "Prototype",
      stack: ["Expo", "Node.js/Express", "MongoDB", "Flask", "YOLOv8", "Gemini"],
      metric: { label: "Hackathon placement", value: "7th / 36" },
      featured: true,
      cover: "fieldnote",
      coverAlt: "Project plate for EcoSnap",
      sceneThumbnail: "/images/project-ecosnap.webp",
      repository: "https://github.com/Sahebeer/EcoSnapp",
      problem: "A photo-based rewards system needs to handle duplicate, edited, generated, and irrelevant submissions before it issues points.",
      contributions: [
        "Designed the fraud checks for duplicates, generated images, image edits, visual similarity, and metadata.",
        "Put a local YOLOv8m screen before the Gemini call so irrelevant images could be rejected without a paid request.",
        "Built the Expo client, Express and MongoDB backend, and Flask AI service, including rewards and coupon redemption.",
      ],
      evidence: "Irrelevant submissions rejected by the local gate incurred no Gemini API cost. The project placed 7th of 36 teams at the ACM KJSCE Hackathon.",
      limits: "Verification was tested on example fraud submissions. The prototype has no formal accuracy benchmark or public-user evaluation.",
    },
    {
      slug: "kora",
      code: "P-03",
      title: "Kora",
      summary: "A life cycle assessment platform for mining and metallurgy.",
      year: "2026",
      role: "Hackathon team member",
      status: "Hackathon project",
      stack: [],
      metric: { label: "SIH institute round", value: "Selected" },
      featured: false,
      cover: "signal-api",
      coverAlt: "Project plate for Kora",
      sceneThumbnail: "/images/project-kora.webp",
      repository: koraRepository,
      contributions: [],
      evidence: koraSelection,
      recognition: koraSelection,
    },
  ] satisfies Project[],
  terminal: {
    title: "Portfolio terminal",
    status: "Simulated shell",
    outputLabel: "Terminal output",
    inputLabel: "Terminal command",
    placeholder: "Type help",
    runLabel: "Run",
    shortcuts: [
      { label: "Stats", command: "git stats" },
      { label: "Projects", command: "ls /projects" },
      { label: "Whoami", command: "whoami" },
    ],
    help: [
      "ls [path]  ·  List the virtual files",
      "cd [path]  ·  Change directory",
      "pwd  ·  Print your location",
      "cat README.md  ·  Read about a project",
      "git stats  ·  Show AgriNexus results",
      "git status  ·  Check the workbench",
      "whoami  ·  Identify the operator",
      "clear  ·  Clear the output",
    ],
    readme: "Sahebjot’s portfolio. Start with ls projects, then cd into a project and read its README.md.",
    moved: "Directory changed. Your tab stayed put.",
    missingDirectory: "That directory is off the map. Try ls.",
    missingFile: "That file is missing from the workbench. Try ls.",
    unknown: "No match. Type help to see what this terminal understands.",
    gitStatus: "No merge conflicts in this session. A minor miracle.",
    sudo: "Permission denied. Even the leaves have boundaries.",
  },
  developerArtifact: {
    label: "Developer workbench / process left visible",
    title: "Testing model limits",
    body: "AgriNexus reported lower scores on PlantDoc field images than in validation. Split overlap is unverified.",
    terminalLabel: "AgriNexus / PlantDoc split unverified",
    terminalStatus: "PlantDoc split unverified",
    prompt: "agrinexus>",
    terminalLines: [
      `validation: ${evaluation.classCount.value} classes`,
      `validation accuracy: ${evaluation.validationAccuracy.display}`,
      `PlantDoc field-image accuracy: ${evaluation.fieldAccuracy.display}`,
      `validation macro-F1: ${evaluation.validationMacroF1.display}`,
      `PlantDoc field-image macro-F1: ${evaluation.fieldMacroF1.display}`,
      `non-leaf rejection: ${evaluation.nonLeafRejection.display} (small check)`,
    ],
    wallLabel: "Project wall / small systems",
    wallNote: "Applied AI and hackathon projects.",
  } satisfies DeveloperArtifact,
  directions: [
    {
      id: "concours",
      section: "01",
      name: "Concours",
      descriptor: "Editorial luxury",
      studioNote: "A quiet, image-led study with the restraint of a printed brochure.",
      heroKicker: "Portfolio direction / A",
      heroTitle: "A considered start.",
      heroBody: "Warm paper, generous margins, and a serif voice let the person lead before the interface speaks.",
      signal: "Open to roles",
      signature: "Paper / ink / one line of clay",
      uniqueNote: "Concours is unique because it treats an early-career portfolio like a small-edition object. The contrast comes from scale and silence: a large editorial name, one precise project plate, and just enough annotation to imply engineering under the surface.",
      tokens: [
        { label: "Paper", value: "#f1eee7", swatch: "#f1eee7" },
        { label: "Ink", value: "#1d1b17", swatch: "#1d1b17" },
        { label: "Livery", value: "#b8523e", swatch: "#b8523e" },
        { label: "Display", value: "Fraunces / 88–132" },
        { label: "Text", value: "DM Sans / 16–18" },
        { label: "Spacing", value: "Wide / 8pt rhythm" },
      ],
    },
    {
      id: "telemetry",
      section: "02",
      name: "Telemetry",
      descriptor: "Motorsport data",
      studioNote: "A live-feeling study built from timing grids, readouts, and deliberate pressure.",
      heroKicker: "Portfolio direction / B",
      heroTitle: "Make the signal clear.",
      heroBody: "Near-black fields and a hot livery mark turn the portfolio into a calm timing screen: dense, exact, and always readable.",
      signal: "Available / 07·26",
      signature: "Grid / mono / signal orange",
      uniqueNote: "Telemetry is unique because density becomes the editorial voice. It uses tabular numbers, clipped labels, hard dividers, and a single orange signal to make an entry-level portfolio feel operational rather than ornamental.",
      tokens: [
        { label: "Field", value: "#0c1010", swatch: "#0c1010" },
        { label: "Readout", value: "#f0eee7", swatch: "#f0eee7" },
        { label: "Livery", value: "#ff6338", swatch: "#ff6338" },
        { label: "Display", value: "Space Grotesk / 92–136" },
        { label: "Data", value: "IBM Plex Mono / 12–15" },
        { label: "Spacing", value: "Dense / 4pt rhythm" },
      ],
    },
    {
      id: "atelier",
      section: "03",
      name: "Atelier",
      descriptor: "Technical drawing",
      studioNote: "A blueprint-like study where rules, dimensions, and construction stay visible.",
      heroKicker: "Portfolio direction / C",
      heroTitle: "Built with intent.",
      heroBody: "Cool grey stock, measured hairlines, and a neutral grotesk make the process visible without turning the page into a diagram.",
      signal: "Open / July 2026",
      signature: "Sheet / hairline / datum",
      uniqueNote: "Atelier is unique because it makes the underlying system part of the beauty. Coordinate marks and dimension lines are not decoration; they create a visible discipline around otherwise simple content.",
      tokens: [
        { label: "Stock", value: "#dfe5e8", swatch: "#dfe5e8" },
        { label: "Graphite", value: "#17323a", swatch: "#17323a" },
        { label: "Mark", value: "#b15d4d", swatch: "#b15d4d" },
        { label: "Display", value: "Manrope / 84–126" },
        { label: "Detail", value: "IBM Plex Mono / 12–15" },
        { label: "Spacing", value: "Measured / 6pt rhythm" },
      ],
    },
  ] satisfies Direction[],
  interactionLab: {
    eyebrow: "Signature interaction candidates",
    intro: "All three are shown here for comparison. The final site should choose one.",
    specReveal: {
      title: "01 / Spec sheet reveal",
      body: "Focus a row to plot its rule into place.",
      trigger: "Focus a row",
      rows: [
        { label: "Stack", value: "Next.js · TypeScript" },
        { label: "Role", value: "Product + full-stack" },
        { label: "Status", value: "Prototype" },
      ],
    },
    revLine: {
      title: "02 / Rev-line scroll indicator",
      body: "Scrub the line to test the section readout.",
      label: "Scroll progress",
      units: ["01", "02", "03", "04"],
    },
    garageDoor: {
      title: "03 / Garage door",
      body: "Select a model to bring it forward.",
      trigger: "Select a model",
      lineup: [
        { code: "P-01", title: "AgriNexus" },
        { code: "P-02", title: "EcoSnap" },
        { code: "P-03", title: "Kora" },
      ],
    },
  },
} as const;

export const featuredProject = site.projects.find((project) => project.featured) ?? site.projects[0];

export const modelCredits = [
  {
    title: "Mig-23 UB",
    author: "Tim Samedov",
    source: "https://sketchfab.com/3d-models/mig-23-ub-dd4e5995803b4ba28929323f20a18b3d",
    use: "Apron aircraft. Rescaled, simplified and exported as a static model.",
  },
  {
    title: "Bus traveler",
    author: "ArND",
    source: "https://sketchfab.com/3d-models/bus-traveler-5fcf60ce47004065a0616de70962f52c",
    use: "Camper and campsite. Rescaled, simplified and exported as a static model.",
  },
  {
    title: "Japanese Traffic Assets",
    author: "Erik Kinč",
    source: "https://sketchfab.com/3d-models/japanese-traffic-assets-1a4833770ace4df6aecfdabb76e36d60",
    use: "Vending machine and lane barrier. Extracted, rescaled and simplified.",
  },
  {
    title: "T200 Dieselpunk Mech - Freebie",
    author: "Valentin Winkelmann",
    source: "https://sketchfab.com/3d-models/t200-dieselpunk-mech-freebie-a439a90d35274f94888f46a138f30615",
    use: "Stationary service unit. Assembled from selected parts, rescaled and simplified.",
  },
  {
    title: "FREE Sci-Fi Vehicle 007 - public domain (CC0)",
    author: "Unity Fan youtube channel",
    source: "https://sketchfab.com/3d-models/free-sci-fi-vehicle-007-public-domain-cc0-5368ffca3bf84b19988c291fade4f3a2",
    use: "Parked prototype vehicle. Rescaled and positioned in the scene.",
  },
] as const;
