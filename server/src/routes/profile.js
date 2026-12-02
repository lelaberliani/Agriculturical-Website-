import { Router } from "express";
import { getProfile, upsertProfile } from "../controllers/profileController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
router.use(requireAuth); // semua endpoint profil butuh login

router.get("/", getProfile);
router.put("/", upsertProfile);

export default router;
