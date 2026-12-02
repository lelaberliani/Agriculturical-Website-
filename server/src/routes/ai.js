import { Router } from "express";
import {
  recommend,
  checkPlant,
  careJourney,
  advice,
  evaluate,
} from "../controllers/aiController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
router.use(requireAuth);

router.post("/check-plant", checkPlant); // Flow 4
router.post("/recommend", recommend); // Flow 5
router.post("/care-journey", careJourney); // Flow 6
router.post("/advice", advice); // Flow 7 (jurnal bermasalah)
router.post("/evaluate/:plantId", evaluate); // Flow 8 (evaluasi mingguan)

export default router;
