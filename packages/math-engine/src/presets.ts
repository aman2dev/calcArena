import type { ExamPreset, ExamPresetId, MarkingScheme } from "./types";

export const MARKING_SCHEMES: MarkingScheme[] = [
  { correct: 1, wrong: 0.25, skip: 0, label: "+1 / −0.25 (SSC/IBPS)" },
  { correct: 1, wrong: 0.33, skip: 0, label: "+1 / −0.33 (RRB)" },
  { correct: 2, wrong: 0.5, skip: 0, label: "+2 / −0.50 (Tier-I)" },
  { correct: 1, wrong: 0, skip: 0, label: "+1 / 0 (No Negative)" },
];

export const EXAM_PRESETS: Record<ExamPresetId, ExamPreset> = {
  "ssc-cgl": {
    id: "ssc-cgl",
    name: "SSC CGL Quant",
    badge: "SSC",
    description: "Balanced mental math across all 5 ops with standard −0.25 penalty.",
    operations: ["add", "sub", "mul", "div", "sqrt"],
    difficulty: "exam",
    questionCount: 25,
    secondsPerQuestion: 12,
    marking: { correct: 2, wrong: 0.5, skip: 0, label: "+2 / −0.50 (Tier-I)" },
  },
  "ibps-speed": {
    id: "ibps-speed",
    name: "Banking Speed",
    badge: "IBPS",
    description: "High-pace simplification drills built for IBPS & SBI Prelims.",
    operations: ["add", "sub", "mul", "div", "sqrt"],
    difficulty: "exam",
    questionCount: 20,
    secondsPerQuestion: 10,
    marking: { correct: 1, wrong: 0.25, skip: 0, label: "+1 / −0.25 (SSC/IBPS)" },
  },
  "rrb-ntpc": {
    id: "rrb-ntpc",
    name: "RRB NTPC Rapid",
    badge: "RRB",
    description: "Crisp arithmetic with strict one-third (−0.33) negative marking.",
    operations: ["add", "sub", "mul", "div"],
    difficulty: "foundation",
    questionCount: 25,
    secondsPerQuestion: 12,
    marking: { correct: 1, wrong: 0.33, skip: 0, label: "+1 / −0.33 (RRB)" },
  },
  "aptitude-blitz": {
    id: "aptitude-blitz",
    name: "Aptitude Blitz",
    badge: "CAT",
    description: "Harder squares, 2-digit products, and multi-step mental division.",
    operations: ["mul", "div", "sqrt", "add", "sub"],
    difficulty: "expert",
    questionCount: 15,
    secondsPerQuestion: 15,
    marking: { correct: 3, wrong: 1, skip: 0, label: "+3 / −1.00 (CAT)" },
  },
  custom: {
    id: "custom",
    name: "Custom Arena",
    badge: "CUSTOM",
    description: "Tailor operations, pace, marking rules, and question count.",
    operations: ["add", "sub", "mul", "div", "sqrt"],
    difficulty: "exam",
    questionCount: 25,
    secondsPerQuestion: 12,
    marking: { correct: 1, wrong: 0.25, skip: 0, label: "+1 / −0.25 (SSC/IBPS)" },
  },
};

export const PRESET_LIST: ExamPreset[] = [
  EXAM_PRESETS["ssc-cgl"],
  EXAM_PRESETS["ibps-speed"],
  EXAM_PRESETS["rrb-ntpc"],
  EXAM_PRESETS["aptitude-blitz"],
];

