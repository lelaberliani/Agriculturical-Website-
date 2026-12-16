// Bentuk JSON yang "dipaksakan" ke Gemini lewat fitur structured output (responseSchema).
// Dengan ini Gemini hampir selalu menjawab sesuai kontrak di README bagian 10.
// Tetap divalidasi lagi di validators.js, karena output AI tidak boleh dipercaya begitu saja.
//
// Format mengikuti OpenAPI Schema versi Gemini: tipe ditulis huruf besar (OBJECT, STRING, ...).

import { DIFFICULTIES, PLANT_TYPES } from "../../utils/constants.js";

const ALTERNATIVE = {
  type: "OBJECT",
  properties: {
    name: { type: "STRING" },
    reason: { type: "STRING" },
  },
  required: ["name", "reason"],
};

// POST /api/ai/check-plant (Flow 4)
export const CHECK_PLANT_SCHEMA = {
  type: "OBJECT",
  properties: {
    recognized: { type: "BOOLEAN" },
    normalized_name: { type: "STRING" },
    plant_type: { type: "STRING", enum: PLANT_TYPES },
    suitable: { type: "BOOLEAN" },
    reason: { type: "STRING" },
    alternatives: { type: "ARRAY", items: ALTERNATIVE },
  },
  required: ["recognized", "normalized_name", "plant_type", "suitable", "reason", "alternatives"],
  propertyOrdering: ["recognized", "normalized_name", "plant_type", "suitable", "reason", "alternatives"],
};

// POST /api/ai/recommend (Flow 5)
export const RECOMMEND_SCHEMA = {
  type: "OBJECT",
  properties: {
    recommendations: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          plant_type: { type: "STRING", enum: PLANT_TYPES },
          reason: { type: "STRING" },
          difficulty: { type: "STRING", enum: DIFFICULTIES },
          harvest_time: { type: "STRING" },
          estimated_cost: { type: "STRING" },
        },
        required: ["name", "plant_type", "reason", "difficulty", "harvest_time", "estimated_cost"],
        propertyOrdering: ["name", "plant_type", "reason", "difficulty", "harvest_time", "estimated_cost"],
      },
    },
  },
  required: ["recommendations"],
};

// POST /api/ai/care-journey (Flow 6)
// start_day = hari ke berapa di dalam fase tugas itu pertama kali dilakukan
// (0 = hari pertama fase). Tanpa ini, semua tugas jatuh di hari pertama fase.
export const CARE_JOURNEY_SCHEMA = {
  type: "OBJECT",
  properties: {
    plant_name: { type: "STRING" },
    plant_type: { type: "STRING", enum: PLANT_TYPES },
    phases: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          duration_days: { type: "INTEGER" },
          tasks: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                title: { type: "STRING" },
                frequency_days: { type: "INTEGER" },
                start_day: { type: "INTEGER" },
                description: { type: "STRING" },
              },
              required: ["title", "frequency_days", "start_day", "description"],
              propertyOrdering: ["title", "frequency_days", "start_day", "description"],
            },
          },
          tips: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: ["name", "duration_days", "tasks", "tips"],
        propertyOrdering: ["name", "duration_days", "tasks", "tips"],
      },
    },
  },
  required: ["plant_name", "plant_type", "phases"],
  propertyOrdering: ["plant_name", "plant_type", "phases"],
};

// POST /api/ai/advice (Flow 7, fitur tambahan)
export const ADVICE_SCHEMA = {
  type: "OBJECT",
  properties: {
    possible_causes: { type: "ARRAY", items: { type: "STRING" } },
    advice: { type: "ARRAY", items: { type: "STRING" } },
    urgency: { type: "STRING", enum: ["rendah", "sedang", "tinggi"] },
  },
  required: ["possible_causes", "advice", "urgency"],
  propertyOrdering: ["possible_causes", "advice", "urgency"],
};

// POST /api/ai/evaluate/:plantId (Flow 8, fitur tambahan)
export const EVALUATE_SCHEMA = {
  type: "OBJECT",
  properties: {
    summary: { type: "STRING" },
    suggested_changes: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          task_title: { type: "STRING" },
          new_frequency_days: { type: "INTEGER" },
          reason: { type: "STRING" },
        },
        required: ["task_title", "new_frequency_days", "reason"],
        propertyOrdering: ["task_title", "new_frequency_days", "reason"],
      },
    },
  },
  required: ["summary", "suggested_changes"],
  propertyOrdering: ["summary", "suggested_changes"],
};

// Ringkasan pelajaran saat tanaman selesai/gagal (Flow 8, fitur tambahan)
export const LESSON_SCHEMA = {
  type: "OBJECT",
  properties: {
    summary: { type: "STRING" },
    went_well: { type: "ARRAY", items: { type: "STRING" } },
    to_improve: { type: "ARRAY", items: { type: "STRING" } },
    next_suggestion: { type: "STRING" },
  },
  required: ["summary", "went_well", "to_improve", "next_suggestion"],
  propertyOrdering: ["summary", "went_well", "to_improve", "next_suggestion"],
};