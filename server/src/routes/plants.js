import { Router } from "express";
import {
  listPlants,
  createPlant,
  getPlant,
  updatePlantStatus,
  regenerateLesson,
  decideEvaluation,
  deletePlant,
} from "../controllers/plantController.js";
import { listJournal, createJournal, deleteJournal } from "../controllers/journalController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { uploadPhoto } from "../middleware/upload.js";

const router = Router();
router.use(requireAuth);

router.get("/", listPlants);
router.post("/", createPlant);
router.get("/:id", getPlant);
router.delete("/:id", deletePlant);
router.patch("/:id/status", updatePlantStatus); // Flow 8: selesai / gagal
router.post("/:id/lesson", regenerateLesson); // Flow 8: buat ulang ringkasan pelajaran
router.post("/:id/evaluations/:evaluationId/decision", decideEvaluation); // Flow 8: terima/tolak usulan

// Jurnal (Flow 7)
router.get("/:id/journal", listJournal);
router.post("/:id/journal", uploadPhoto, createJournal);
router.delete("/:id/journal/:journalId", deleteJournal);

export default router;
