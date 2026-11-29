const epochLog = "AgriNexus/colab_trained/epoch_log.csv";
const evaluationReport = "AgriNexus/ml/disease/eval_report.json";

export const agrinexusMetrics = {
  revision: "c17fa00bc6e477bae798087293b946d5e802639c",
  validationAccuracy: { display: "97.65%", sourcePath: epochLog, field: "epoch 18 / val_acc" },
  validationMacroF1: { display: "88.62%", sourcePath: epochLog, field: "epoch 16 / val_macro_f1" },
  classCount: { value: 61, sourcePath: evaluationReport, field: "num_classes" },
  fieldAccuracy: { display: "42.86%", sourcePath: evaluationReport, field: "in_distribution.accuracy" },
  fieldMacroF1: { display: "14.84%", sourcePath: evaluationReport, field: "in_distribution.macro_f1" },
  nonLeafRejection: {
    display: "9/9",
    sourcePath: evaluationReport,
    field: "zero_false_alarm_gate_test.rejected / total_ood_images",
  },
} as const;
