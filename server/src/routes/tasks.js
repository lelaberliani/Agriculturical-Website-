import { Router } from "express";
import { getTodayTasks, updateTask } from "../controllers/taskController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
router.use(requireAuth);

router.get("/today", getTodayTasks);
router.patch("/:id", updateTask);

export default router;
