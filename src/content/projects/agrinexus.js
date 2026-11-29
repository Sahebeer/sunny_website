export const agrinexus = {
  id: 'agrinexus',
  number: '01',
  slug: 'agrinexus',
  title: 'AgriNexus',
  roleBadge: 'PRIMARY TEST VEHICLE',
  buildingName: 'Greenhouse Garage',
  teamNote: 'Group project of 2; Sahebjot built the majority.',
  status: 'CHECKED',
  oneLiner: 'ConvNeXt plant disease classifier with a reject-non-leaf gate.',
  evidenceLine:
    `${evaluation.validationAccuracy.display} peak validation accuracy, ${evaluation.fieldAccuracy.display} on PlantDoc field images, and ${evaluation.nonLeafRejection.display} non-leaf samples rejected. PlantDoc training overlap is unverified.`,
  problem:
    'Classifiers trained on lab photos fail on real field photos and confidently misclassify non-leaf images.',
  underTheHood: [
    '60-class plant disease classifier (ConvNeXt, PyTorch) plus an explicit background/non-leaf class (61 classes total); trained on PlantDoc + PlantVillage on a Colab A100.',
    'Switched architecture from EfficientNetB0 (which worked only on lab-style images) to ConvNeXt.',
    'Dual-gate inference pipeline: Stage 1 MobileNetV3 leaf/non-leaf filter rejects uploads if P(leaf) < 0.80; Stage 2 ConvNeXt classifier rejects anything predicted as the explicit background class.',
    'Training logs a free-energy out-of-distribution (OOD) AUROC as a secondary checkpoint gate (>= 0.95).',
    'Crop recommender: Random Forest across 22 crops and 7 features with Mahalanobis OOD gating.',
    'Agronomy & geospatial modules: weather/GDD/drought indices (Open-Meteo), SoilGrids soil data, Sentinel-2 NDVI/EVI/NDWI, KML/KMZ/GeoJSON field boundary import.',
    'Working mandi marketplace backed by PostgreSQL CRUD, plus an AI agronomy advisor powered by Gemini 2.5 Flash with a local RAG fallback.',
  ],
  stack: ['Next.js', 'FastAPI/Uvicorn', 'PostgreSQL', 'Docker Compose', 'PyTorch'],
  testRouteSteps: [
    {
      step: '01',
      name: 'Input Upload',
      detail: 'Field photo or arbitrary image enters the inspection lane.',
    },
    {
      step: '02',
      name: 'Gate 1: MobileNetV3 Leaf Filter',
      detail: 'Checks P(leaf) >= 0.80. Non-leaf objects are rejected before disease classification.',
    },
    {
      step: '03',
      name: 'Gate 2: ConvNeXt 61-Class + Background Gate',
      detail: 'Classifies across 60 disease classes + 1 explicit background class (OOD checkpoint gate AUROC >= 0.95).',
    },
    {
      step: '04',
      name: 'Agronomy & Advisory Output',
      detail: 'Returns diagnosis or rejection reason, paired with Gemini 2.5 Flash + local RAG fallback.',
    },
  ],
  resultsTable: [
    {
      metric: 'Disease Classifier Validation Accuracy',
      value: `${evaluation.validationAccuracy.display} / ${evaluation.fieldAccuracy.display} (PlantDoc field images)`,
      context: 'Peak validation accuracy (61-class, in-distribution, PlantDoc + PlantVillage)',
    },
    {
      metric: 'Disease Classifier Validation Macro-F1',
      value: evaluation.validationMacroF1.display,
      context: 'Best validation macro-F1 across 61 classes (in-distribution)',
    },
    {
      metric: 'Two-Stage Non-Leaf Rejection Test',
      value: `${evaluation.nonLeafRejection.display} rejected`,
      context: 'Small sample from the folder also configured as a training background source',
    },
    {
      metric: 'Crop Recommender Validation Accuracy',
      value: '99.09%',
      context: 'Random Forest (22 crops, 7 features, Mahalanobis OOD gating)',
    },
    {
      metric: 'Crop Recommender Held-Out Test',
      value: '100%',
      context: 'Evaluated on a 330-sample held-out test set',
    },
    {
      metric: 'PlantDoc Field-Image Evaluation',
      value: `${evaluation.fieldAccuracy.display} acc / ${evaluation.fieldMacroF1.display} macro-F1`,
      context: 'Unmapped categories were excluded. Training overlap is unverified.',
    },
  ],
  dynoVsRoad: {
    dynoLabel: 'Dyno Number (In-Distribution Validation)',
    dynoValue: Number.parseFloat(evaluation.validationAccuracy.display),
    roadLabel: 'PlantDoc Field-Image Evaluation',
    roadValue: Number.parseFloat(evaluation.fieldAccuracy.display),
    disclaimer:
      'The validation and PlantDoc field-image evaluations used different class coverage. Training overlap with the PlantDoc images is unverified.',
  },
  scrutineeringDemo: {
    notice: 'Illustration of the gate logic with preset examples. No model runs on this page.',
    presets: [
      {
        id: 'leaf',
        label: 'Diseased Tomato Leaf',
        gate1Prob: 'P(leaf) = 0.96 (>= 0.80)',
        gate1Passed: true,
        gate2Result: 'Class: Early Blight (Non-background)',
        gate2Passed: true,
        finalStamp: 'CLASSIFICATION RETURNED',
        inspectorStatus: 'PASSED',
      },
      {
        id: 'mug',
        label: 'Coffee Mug on Desk',
        gate1Prob: 'P(leaf) = 0.11 (< 0.80)',
        gate1Passed: false,
        gate2Result: 'Skipped (Stopped at Gate 1)',
        gate2Passed: false,
        finalStamp: 'REJECTED: NOT A LEAF',
        inspectorStatus: 'REJECTED',
      },
      {
        id: 'shoe',
        label: 'Muddy Field Boot',
        gate1Prob: 'P(leaf) = 0.24 (< 0.80)',
        gate1Passed: false,
        gate2Result: 'Skipped (Stopped at Gate 1)',
        gate2Passed: false,
        finalStamp: 'REJECTED: NOT A LEAF',
        inspectorStatus: 'REJECTED',
      },
    ],
  },
  knownLimits: [
    `${evaluation.fieldAccuracy.display} accuracy / ${evaluation.fieldMacroF1.display} macro-F1 on PlantDoc field images. Training overlap is unverified.`,
    'Mandi prices are a static seeded catalog rather than a live commodity feed.',
    'Sub-field zones, barren-land segmentation, and Sentinel-1 SAR forecasting are synthetic demo layers explicitly labelled "[demo layer]".',
    'Runs locally/containerized via Docker Compose; not deployed at production scale.',
  ],
  whatsNext:
    'Verify the PlantDoc split, map unaligned taxonomy classes, and test non-leaf rejection on a larger image set.',
};

import { agrinexusMetrics as evaluation } from '../agrinexus-metrics';

